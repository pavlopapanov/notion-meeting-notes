import { z } from 'zod';

export const AiResultSchema = z.object({
  summary: z.array(z.string()),
  action_items: z.array(z.string()),
  slack_message: z.string(),
  insights: z.array(z.string()),
  risks_blockers: z.array(z.string()),
});
