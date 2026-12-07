import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import Stripe from 'stripe';
import { Repository } from 'typeorm';
import { User } from '../user/entities/user.entity';
import { PlanType } from '../user/enums/plan.enum';
import { CreateCheckoutDto, CreatePortalDto } from './dto/create-checkout.dto';

@Injectable()
export class BillingService {
  constructor(
    private readonly config: ConfigService,
    @InjectRepository(User) private readonly users: Repository<User>,
  ) {}

  getPlans() {
    return [
      {
        plan: PlanType.FREE,
        projectLimit: 1,
        features: { website: false, logoGeneration: false },
      },
      {
        plan: PlanType.PLUS,
        projectLimit: 5,
        features: { website: true, logoGeneration: true },
      },
      {
        plan: PlanType.PRO,
        projectLimit: 20,
        features: { website: true, logoGeneration: true },
      },
    ];
  }

  async createCheckout(userId: string, dto: CreateCheckoutDto) {
    if (dto.plan !== PlanType.PLUS && dto.plan !== PlanType.PRO) {
      throw new BadRequestException('Choose the PLUS or PRO plan');
    }
    const user = await this.getUser(userId);
    const price = this.getPriceId(dto.plan);
    const planRank: Record<string, number> = {
      [PlanType.FREE]: 0,
      [PlanType.PLUS]: 1,
      [PlanType.STARTER]: 1,
      [PlanType.PRO]: 2,
    };
    if ((planRank[dto.plan] ?? 0) < (planRank[user.plan] ?? 0)) {
      throw new BadRequestException(
        'You can only upgrade to the same or a higher plan',
      );
    }
    const baseUrl = this.config.get<string>('FRONTEND_URL');
    if (!baseUrl && (!dto.successUrl || !dto.cancelUrl)) {
      throw new BadRequestException(
        'Configure FRONTEND_URL or provide successUrl and cancelUrl',
      );
    }
    const successUrl =
      dto.successUrl ??
      `${baseUrl}/billing/success?session_id={CHECKOUT_SESSION_ID}`;
    const cancelUrl = dto.cancelUrl ?? `${baseUrl}/billing/cancel`;
    const stripe = this.stripeClient();

    if (
      user.stripeSubscriptionId &&
      ['active', 'trialing', 'past_due'].includes(
        user.stripeSubscriptionStatus ?? '',
      )
    ) {
      try {
        const subscription = await stripe.subscriptions.retrieve(
          user.stripeSubscriptionId,
        );
        const item = subscription.items.data[0];
        if (!item)
          throw new BadRequestException('Subscription has no price item');
        const updated = await stripe.subscriptions.update(subscription.id, {
          items: [{ id: item.id, price }],
          collection_method: 'charge_automatically',
          billing_cycle_anchor: { type: 'now' },
          proration_behavior: 'always_invoice',
          payment_behavior: 'error_if_incomplete',
          metadata: { userId, plan: dto.plan },
        });
        await this.syncSubscription(updated);
        return {
          subscriptionId: updated.id,
          plan: dto.plan,
          updated: true,
          confirmed: true,
          subscriptionStatus: updated.status,
        };
      } catch (error) {
        if (!this.isMissingStripeResource(error)) throw error;
        // Stored Stripe IDs can become stale when switching between test/live keys
        // or Stripe accounts. Clear them and start a new Checkout flow below.
        user.stripeSubscriptionId = null;
        user.stripeSubscriptionStatus = null;
        user.plan = PlanType.FREE;
      }
    }

    let customerId = user.stripeCustomerId;
    if (customerId) {
      try {
        await stripe.customers.retrieve(customerId);
      } catch (error) {
        if (!this.isMissingStripeResource(error)) throw error;
        customerId = null;
      }
    }
    if (!customerId) {
      const customer = await stripe.customers.create({
        email: user.email,
        name: user.name,
        metadata: { userId },
      });
      customerId = customer.id;
      user.stripeCustomerId = customerId;
    }
    await this.users.save(user);
    const session = await stripe.checkout.sessions.create({
      mode: 'subscription',
      customer: customerId,
      line_items: [{ price, quantity: 1 }],
      success_url: successUrl,
      cancel_url: cancelUrl,
      client_reference_id: userId,
      metadata: { userId, plan: dto.plan },
      subscription_data: { metadata: { userId, plan: dto.plan } },
    });
    return { sessionId: session.id, checkoutUrl: session.url };
  }

  async createPortal(userId: string, dto: CreatePortalDto) {
    const user = await this.getUser(userId);
    if (!user.stripeCustomerId)
      throw new BadRequestException('No Stripe customer exists for this user');
    const returnUrl = dto.returnUrl ?? this.config.get<string>('FRONTEND_URL');
    if (!returnUrl)
      throw new BadRequestException(
        'Configure FRONTEND_URL or provide returnUrl',
      );
    const session = await this.stripeClient().billingPortal.sessions.create({
      customer: user.stripeCustomerId,
      return_url: returnUrl,
    });
    return { url: session.url };
  }

  async confirmCheckout(userId: string, sessionId: string) {
    const stripe = this.stripeClient();
    const session = await stripe.checkout.sessions.retrieve(sessionId, {
      expand: ['subscription'],
    });
    const sessionUserId =
      session.client_reference_id ?? session.metadata?.userId;
    if (sessionUserId !== userId || session.mode !== 'subscription') {
      throw new UnauthorizedException(
        'Checkout session does not belong to this user',
      );
    }
    if (
      session.payment_status !== 'paid' &&
      session.payment_status !== 'no_payment_required'
    ) {
      return { confirmed: false, paymentStatus: session.payment_status };
    }

    const subscriptionId =
      typeof session.subscription === 'string'
        ? session.subscription
        : session.subscription?.id;
    if (!subscriptionId)
      return { confirmed: false, paymentStatus: session.payment_status };

    const subscription =
      typeof session.subscription === 'object' && session.subscription
        ? session.subscription
        : await stripe.subscriptions.retrieve(subscriptionId);
    if (
      subscription.status !== 'active' &&
      subscription.status !== 'trialing'
    ) {
      return {
        confirmed: false,
        paymentStatus: session.payment_status,
        subscriptionStatus: subscription.status,
      };
    }

    await this.syncSubscription(subscription, userId);
    const user = await this.getUser(userId);
    return {
      confirmed: user.plan === PlanType.PLUS || user.plan === PlanType.PRO,
      plan: user.plan,
      subscriptionStatus: user.stripeSubscriptionStatus,
    };
  }

  async handleWebhook(
    rawBody: Buffer | undefined,
    signature: string | undefined,
  ) {
    const secret = this.config.get<string>('STRIPE_WEBHOOK_SECRET');
    if (!rawBody || !signature || !secret)
      throw new UnauthorizedException('Invalid Stripe webhook request');
    let event: Stripe.Event;
    try {
      event = this.stripeClient().webhooks.constructEvent(
        rawBody,
        signature,
        secret,
      );
    } catch {
      throw new UnauthorizedException('Invalid Stripe webhook signature');
    }

    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        if (
          session.mode === 'subscription' &&
          typeof session.subscription === 'string'
        ) {
          const sub = await this.stripeClient().subscriptions.retrieve(
            session.subscription,
          );
          await this.syncSubscription(
            sub,
            session.metadata?.userId ??
              session.client_reference_id ??
              undefined,
          );
        }
        break;
      }
      case 'customer.subscription.created':
      case 'customer.subscription.updated':
      case 'customer.subscription.deleted':
        await this.syncSubscription(event.data.object as Stripe.Subscription);
        break;
      case 'invoice.payment_failed':
      case 'invoice.payment_succeeded': {
        const invoice = event.data.object as Stripe.Invoice;
        const invoiceSubscription =
          invoice.parent?.subscription_details?.subscription;
        if (invoiceSubscription) {
          const subscription =
            typeof invoiceSubscription === 'string'
              ? await this.stripeClient().subscriptions.retrieve(
                  invoiceSubscription,
                )
              : invoiceSubscription;
          await this.syncSubscription(subscription);
        }
        break;
      }
    }
    return { received: true };
  }

  private async syncSubscription(
    subscription: Stripe.Subscription,
    fallbackUserId?: string,
  ) {
    const userId = subscription.metadata.userId ?? fallbackUserId;
    const user = userId
      ? await this.users.findOne({ where: { id: userId } })
      : await this.users.findOne({
          where: { stripeCustomerId: String(subscription.customer) },
        });
    if (!user) return;
    const status = subscription.status;
    const plan = subscription.metadata.plan as PlanType | undefined;
    user.stripeCustomerId = String(subscription.customer);
    user.stripeSubscriptionId = subscription.id;
    user.stripeSubscriptionStatus = status;
    const periodEnd = Math.max(
      0,
      ...subscription.items.data.map((item) => item.current_period_end),
    );
    user.subscriptionCurrentPeriodEnd = periodEnd
      ? new Date(periodEnd * 1000)
      : null;
    if (status === 'active' || status === 'trialing' || status === 'past_due') {
      if (plan === PlanType.PLUS || plan === PlanType.PRO) user.plan = plan;
    } else if (
      status === 'canceled' ||
      status === 'unpaid' ||
      status === 'incomplete_expired'
    ) {
      user.plan = PlanType.FREE;
    }
    await this.users.save(user);
  }

  private async getUser(id: string) {
    const user = await this.users.findOne({ where: { id } });
    if (!user) throw new BadRequestException('User not found');
    return user;
  }

  private getPriceId(plan: PlanType.PLUS | PlanType.PRO) {
    const key =
      plan === PlanType.PLUS ? 'STRIPE_PLUS_PRICE_ID' : 'STRIPE_PRO_PRICE_ID';
    const priceId = this.config.get<string>(key);
    if (!priceId)
      throw new InternalServerErrorException(`${key} is not configured`);
    return priceId;
  }

  private stripeClient() {
    const key = this.config.get<string>('STRIPE_SECRET_KEY');
    if (!key)
      throw new InternalServerErrorException(
        'STRIPE_SECRET_KEY is not configured',
      );
    return new Stripe(key);
  }

  private isMissingStripeResource(error: unknown): boolean {
    return (
      error instanceof Stripe.errors.StripeInvalidRequestError &&
      error.code === 'resource_missing'
    );
  }
}
