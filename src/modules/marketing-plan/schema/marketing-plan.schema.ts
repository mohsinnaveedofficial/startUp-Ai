import { SchemaType } from '@google/generative-ai';

export const marketingSchema = {
  type: SchemaType.OBJECT,
  properties: {
    channels: {
      type: SchemaType.ARRAY,
      items: {
        type: SchemaType.OBJECT,
        properties: {
          name: { type: SchemaType.STRING },
          priority: {
            type: SchemaType.STRING,
            format: 'enum',
            enum: ['High', 'Medium', 'Low'],
          },
          description: { type: SchemaType.STRING },
          budget: { type: SchemaType.NUMBER },
          roi: { type: SchemaType.NUMBER },
        },
        required: ['name', 'priority', 'description', 'budget', 'roi'],
      },
    },
    calendar: {
      type: SchemaType.ARRAY,
      items: {
        type: SchemaType.OBJECT,
        properties: {
          day: { type: SchemaType.NUMBER },
          platform: { type: SchemaType.STRING },
          contentType: { type: SchemaType.STRING },
          topic: { type: SchemaType.STRING },
          status: {
            type: SchemaType.STRING,
            format: 'enum',
            enum: ['Scheduled', 'Draft'],
          },
        },
        required: ['day', 'platform', 'contentType', 'topic', 'status'],
      },
    },
  },
  required: ['channels', 'calendar'],
};
