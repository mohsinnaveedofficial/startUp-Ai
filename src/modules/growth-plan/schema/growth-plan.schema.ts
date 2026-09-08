import { SchemaType } from '@google/generative-ai';

export const growthPlanSchema = {
  type: SchemaType.OBJECT,
  properties: {
    trajectory: {
      type: SchemaType.ARRAY,
      items: {
        type: SchemaType.OBJECT,
        properties: {
          year: { type: SchemaType.NUMBER },
          revenue: { type: SchemaType.NUMBER },
          customers: { type: SchemaType.NUMBER },
          cities: { type: SchemaType.NUMBER },
        },
        required: ['year', 'revenue', 'customers', 'cities'],
      },
    },
    levers: {
      type: SchemaType.ARRAY,
      items: {
        type: SchemaType.OBJECT,
        properties: {
          title: { type: SchemaType.STRING },
          impact: {
            type: SchemaType.STRING,
            format: 'enum',
            enum: ['High', 'Medium', 'Low'],
          },
          description: { type: SchemaType.STRING },
          actionItems: {
            type: SchemaType.ARRAY,
            items: { type: SchemaType.STRING },
          },
        },
        required: ['title', 'impact', 'description', 'actionItems'],
      },
    },
    kpis: {
      type: SchemaType.ARRAY,
      items: {
        type: SchemaType.OBJECT,
        properties: {
          category: { type: SchemaType.STRING },
          metrics: {
            type: SchemaType.ARRAY,
            items: {
              type: SchemaType.OBJECT,
              properties: {
                name: { type: SchemaType.STRING },
                current: { type: SchemaType.STRING },
                target: { type: SchemaType.STRING },
              },
              required: ['name', 'current', 'target'],
            },
          },
        },
        required: ['category', 'metrics'],
      },
    },
    phases: {
      type: SchemaType.ARRAY,
      items: {
        type: SchemaType.OBJECT,
        properties: {
          name: { type: SchemaType.STRING },
          months: { type: SchemaType.STRING },
          objective: { type: SchemaType.STRING },
          investment: { type: SchemaType.NUMBER },
          keyObjectives: {
            type: SchemaType.ARRAY,
            items: { type: SchemaType.STRING },
          },
        },
        required: [
          'name',
          'months',
          'objective',
          'investment',
          'keyObjectives',
        ],
      },
    },
    risks: {
      type: SchemaType.ARRAY,
      items: {
        type: SchemaType.OBJECT,
        properties: {
          description: { type: SchemaType.STRING },
          severity: {
            type: SchemaType.STRING,
            format: 'enum',
            enum: ['High', 'Medium', 'Low'],
          },
          mitigation: { type: SchemaType.STRING },
        },
        required: ['description', 'severity', 'mitigation'],
      },
    },
  },
  required: ['trajectory', 'levers', 'kpis', 'phases', 'risks'],
};
