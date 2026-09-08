import { SchemaType } from '@google/generative-ai';

export const financialsSchema = {
  type: SchemaType.OBJECT,
  properties: {
    breakEvenMonths: { type: SchemaType.NUMBER },
    year1Revenue: { type: SchemaType.NUMBER },
    year3Revenue: { type: SchemaType.NUMBER },
    revenueStreams: {
      type: SchemaType.ARRAY,
      items: {
        type: SchemaType.OBJECT,
        properties: {
          name: { type: SchemaType.STRING },
          percent: { type: SchemaType.NUMBER },
          amount: { type: SchemaType.NUMBER },
          note: { type: SchemaType.STRING },
        },
        required: ['name', 'percent', 'amount', 'note'],
      },
    },
    pricingGroups: {
      type: SchemaType.ARRAY,
      items: {
        type: SchemaType.OBJECT,
        properties: {
          label: { type: SchemaType.STRING },
          items: {
            type: SchemaType.ARRAY,
            items: {
              type: SchemaType.OBJECT,
              properties: {
                name: { type: SchemaType.STRING },
                value: { type: SchemaType.STRING },
              },
              required: ['name', 'value'],
            },
          },
        },
        required: ['label', 'items'],
      },
    },
    projection: {
      type: SchemaType.ARRAY,
      items: {
        type: SchemaType.OBJECT,
        properties: {
          month: { type: SchemaType.NUMBER },
          value: { type: SchemaType.NUMBER },
        },
        required: ['month', 'value'],
      },
    },
    fixedCosts: {
      type: SchemaType.ARRAY,
      items: {
        type: SchemaType.OBJECT,
        properties: {
          category: { type: SchemaType.STRING },
          amount: { type: SchemaType.NUMBER },
        },
        required: ['category', 'amount'],
      },
    },
    variableCosts: {
      type: SchemaType.ARRAY,
      items: {
        type: SchemaType.OBJECT,
        properties: {
          category: { type: SchemaType.STRING },
          amount: { type: SchemaType.NUMBER },
        },
        required: ['category', 'amount'],
      },
    },
    breakEvenOrders: { type: SchemaType.NUMBER },
  },
  required: [
    'breakEvenMonths',
    'year1Revenue',
    'year3Revenue',
    'revenueStreams',
    'pricingGroups',
    'projection',
    'fixedCosts',
    'variableCosts',
    'breakEvenOrders',
  ],
};
