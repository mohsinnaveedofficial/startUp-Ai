import { Logger } from '@nestjs/common';
import {
  WebSocketGateway,
  SubscribeMessage,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  WebSocketServer,
  ConnectedSocket,
} from '@nestjs/websockets';

import { Server, Socket } from 'socket.io';
import { Public } from '../auth/decorators/public.decorator';
@WebSocketGateway({ cors: { origin: '*' } })
export class GenerateAllGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer() server: Server;

  private readonly logger = new Logger(GenerateAllGateway.name);

  handleConnection(client: Socket) {
    this.logger.log(`Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected: ${client.id}`);
  }

  @Public()
  @SubscribeMessage('subscribe-startup')
  handleSubscribe(
    @ConnectedSocket() client: Socket,
    @MessageBody() startupId: string,
  ) {
    client.join(`startup:${startupId}`);
    this.logger.log(`Client ${client.id} subscribed to startup:${startupId}`);
  }

  emitModuleUpdate(
    startUpId: string,
    payload: { module: string; status: 'completed' | 'failed' },
  ) {
    this.server.to(`startup:${startUpId}`).emit('module-update', payload);
  }

  emitJobDone(startUpId: string, job: any) {
    this.server.to(`startup:${startUpId}`).emit('generation-done', job);
  }

  emitJobFailed(startupId: string, error: string) {
    this.server.to(`startup:${startupId}`).emit('generation-failed', { error });
  }
}
