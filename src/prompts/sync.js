import { buildBaseContext, outputFormat } from './base.js';

export default function promptSync(meta, rawNotes) {
  return `
You help process sync notes.

${buildBaseContext(meta)}

Focus:
- Current status
- What's moving forward
- What's holding things up
- Who needs to do what next
- Are there any risks related to deadlines or dependencies

${outputFormat}

Additionally:
- The summary should be very practical and concise
- The slack_message should read like a clear follow-up after a work meeting

Here are my rough notes:
${rawNotes}
`.trim();
}
