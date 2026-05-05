import { buildBaseContext, outputFormat } from './base.js';

export default function promptWorkshop(meta, rawNotes) {
  return `
You're helping to organize the workshop notes.

${buildBaseContext(meta)}

Key Takeaways:
- Key ideas
- What solutions or directions were discussed
- What the team agreed upon
- What questions remain open
- What next steps follow from the workshop

${outputFormat}

Additionally:
- In the summary, focus on conclusions and decisions
- In the slack_message, summarize the session in a way that can be shared with participants after the workshop

Here are my rough notes:
${rawNotes}
`.trim();
}
