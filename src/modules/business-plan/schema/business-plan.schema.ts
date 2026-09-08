import { SchemaType } from '@google/generative-ai';

export const businessPlanSchema = {
  type: SchemaType.OBJECT,
  properties: {
    executiveSummary: { type: SchemaType.STRING },
    problems: {
      type: SchemaType.ARRAY,
      items: {
        type: SchemaType.OBJECT,
        properties: {
          title: { type: SchemaType.STRING },
          description: { type: SchemaType.STRING },
        },
        required: ['title', 'description'],
      },
    },
    solutions: {
      type: SchemaType.ARRAY,
      items: {
        type: SchemaType.OBJECT,
        properties: {
          title: { type: SchemaType.STRING },
          description: { type: SchemaType.STRING },
        },
        required: ['title', 'description'],
      },
    },
    tam: { type: SchemaType.STRING },
    tamDescription: { type: SchemaType.STRING },
    sam: { type: SchemaType.STRING },
    samDescription: { type: SchemaType.STRING },
    revenueModel: {
      type: SchemaType.ARRAY,
      items: {
        type: SchemaType.OBJECT,
        properties: {
          name: { type: SchemaType.STRING },
          percent: { type: SchemaType.NUMBER },
          note: { type: SchemaType.STRING },
        },
        required: ['name', 'percent', 'note'],
      },
    },
    costStructure: {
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
  },
  required: [
    'executiveSummary',
    'problems',
    'solutions',
    'tam',
    'tamDescription',
    'sam',
    'samDescription',
    'revenueModel',
    'costStructure',
  ],
};
