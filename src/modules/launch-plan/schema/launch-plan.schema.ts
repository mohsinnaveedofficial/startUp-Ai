import { SchemaType } from '@google/generative-ai';

export const launchPlanSchema = {
  type: SchemaType.OBJECT,
  properties: {
    recommendedDate: { type: SchemaType.STRING },
    rationale: { type: SchemaType.STRING },
    daysUntilLaunch: { type: SchemaType.NUMBER },
    checklist: {
      type: SchemaType.ARRAY,
      items: {
        type: SchemaType.OBJECT,
        properties: {
          task: { type: SchemaType.STRING },
          category: { type: SchemaType.STRING },
        },
        required: ['task', 'category'],
      },
    },
    daySchedule: {
      type: SchemaType.ARRAY,
      items: {
        type: SchemaType.OBJECT,
        properties: {
          time: { type: SchemaType.STRING },
          task: { type: SchemaType.STRING },
          owner: { type: SchemaType.STRING },
        },
        required: ['time', 'task', 'owner'],
      },
    },
    roadmap: {
      type: SchemaType.ARRAY,
      items: {
        type: SchemaType.OBJECT,
        properties: {
          week: { type: SchemaType.NUMBER },
          title: { type: SchemaType.STRING },
          goals: { type: SchemaType.ARRAY, items: { type: SchemaType.STRING } },
          successMetrics: {
            type: SchemaType.ARRAY,
            items: { type: SchemaType.STRING },
          },
        },
        required: ['week', 'title', 'goals', 'successMetrics'],
      },
    },
  },
  required: [
    'recommendedDate',
    'rationale',
    'daysUntilLaunch',
    'checklist',
    'daySchedule',
    'roadmap',
  ],
};
