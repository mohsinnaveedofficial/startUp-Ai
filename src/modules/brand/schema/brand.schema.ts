import { SchemaType } from '@google/generative-ai';

export const brandSchema = {
  type: SchemaType.OBJECT,
  properties: {
    nameOptions: {
      type: SchemaType.ARRAY,
      items: {
        type: SchemaType.OBJECT,
        properties: {
          name: { type: SchemaType.STRING },
          tagline: { type: SchemaType.STRING },
        },
        required: ['name', 'tagline'],
      },
    },
    colorPrimary: { type: SchemaType.STRING },
    colorSecondary: { type: SchemaType.STRING },
    colorAccent: { type: SchemaType.STRING },
    colorDark: { type: SchemaType.STRING },
    colorLight: { type: SchemaType.STRING },
    voiceTags: { type: SchemaType.ARRAY, items: { type: SchemaType.STRING } },
    fontFamily: { type: SchemaType.STRING },
    applications: {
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
  },
  required: [
    'nameOptions',
    'colorPrimary',
    'colorSecondary',
    'colorAccent',
    'colorDark',
    'colorLight',
    'voiceTags',
    'fontFamily',
    'applications',
  ],
};
