import { buildBaseContext, outputFormat } from './base.js';

export default function promptRetro(meta, rawNotes) {
  return `
You help process retro notes.

${buildBaseContext(meta)}

Focus:
- What worked well
- What didn't work
- What recurring issues or patterns have emerged
- What improvements the team wants to implement
- What next steps result from the retrospective

${outputFormat}

Additionally:
- In the summary section, separate the positive aspects from the issues, if this is evident from your notes
- In the insights section, pay attention to recurring team issues or process-related signals
- In the slack_message section, provide a brief, clear summary of the retrospective

Here are my rough notes:
${rawNotes}
`.trim();
}
