import { buildBaseContext, outputFormat } from './base.js';

export default function promptMentoring(meta, rawNotes) {
  return `
You help review the notes from the mentoring session.

${buildBaseContext(meta)}

Key Takeaways:
- Key insights and conclusions
- Recommendations, tips, or approaches that were discussed
- What to try or change in practice
- Areas for improvement that were highlighted
- Questions that remain unanswered
- What to prepare, consider, or check before the next meeting

${outputFormat}

Additionally:
- In the summary, emphasize the key takeaways and the value of the conversation
- In the action_items, specify exactly what should be done, tried, or explored
- In the insights, highlight important signals regarding growth, barriers, blind spots, or areas for development
- In the slack_message, provide a brief follow-up in a more personal yet still professional tone
- Don’t turn the response into a formal report; it should be a helpful summary following the mentoring conversation

Here are my rough notes:
${rawNotes}
`.trim();
}
