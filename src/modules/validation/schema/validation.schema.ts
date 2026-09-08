import { SchemaType } from '@google/generative-ai';

export const validationReportSchema = {
  type: SchemaType.OBJECT,
  properties: {
    score: { type: SchemaType.NUMBER },
    grade: { type: SchemaType.STRING },
    verdictLabel: { type: SchemaType.STRING },
    marketSize: { type: SchemaType.STRING },
    growthRate: { type: SchemaType.NUMBER },
    targetCustomers: { type: SchemaType.STRING },
    personas: {
      type: SchemaType.ARRAY,
      items: {
        type: SchemaType.OBJECT,
        properties: {
          name: { type: SchemaType.STRING },
          ageRange: { type: SchemaType.STRING },
          incomeRange: { type: SchemaType.STRING },
          traits: {
            type: SchemaType.ARRAY,
            items: { type: SchemaType.STRING },
          },
          painPoint: { type: SchemaType.STRING },
        },
        required: ['name', 'ageRange', 'incomeRange', 'traits', 'painPoint'],
      },
    },
    competitors: {
      type: SchemaType.ARRAY,
      items: {
        type: SchemaType.OBJECT,
        properties: {
          name: { type: SchemaType.STRING },
          marketShare: { type: SchemaType.NUMBER },
          strengths: { type: SchemaType.STRING },
          weaknesses: { type: SchemaType.STRING },
          threatLevel: {
            type: SchemaType.STRING,
            format: 'enum',
            enum: ['Low', 'Medium', 'High'],
          },
        },
        required: [
          'name',
          'marketShare',
          'strengths',
          'weaknesses',
          'threatLevel',
        ],
      },
    },
  },
  required: [
    'score',
    'grade',
    'verdictLabel',
    'marketSize',
    'growthRate',
    'targetCustomers',
    'personas',
    'competitors',
  ],
};
