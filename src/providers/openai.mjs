import OpenAI from 'openai';
import { zodTextFormat } from 'openai/helpers/zod';

import { config } from '../config.mjs';
import { AiResultSchema } from '../schema.mjs';

const openai = new OpenAI({
  apiKey: config.openaiApiKey,
});

export const openaiProvider = {
  name: 'openai',

  async generate(prompt) {
    const response = await openai.responses.parse({
      model: config.aiModel,
      input: [
        {
          role: 'system',
          content: 'You carefully organize meeting notes and draft brief follow-up messages.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      text: {
        format: zodTextFormat(AiResultSchema, 'meeting_ai_output'),
      },
    });

    return response.output_parsed;
  },
};
