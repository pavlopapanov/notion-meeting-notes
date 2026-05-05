import { buildBaseContext, outputFormat } from './base.js';

export default function prompt1on1(meta, rawNotes) {
  return `
You help review notes on a one-on-one basis.

${buildBaseContext(meta)}

Focus:
- Key topics of discussion
- Personal or work-related challenges
- Agreements
- Specific action items based on the agreements
- What needs to be done before the next 1:1 meeting, and what topics will be discussed next time
- Signs of motivation, frustration, uncertainty, or growth 

${outputFormat}

Additionally:
- In slack_message, write as naturally as possible, as if it were a brief follow-up to a face-to-face conversation
- In insights, pay special attention to the signals that are important to the manager

Here are my rough notes:
${rawNotes}
`.trim();
}
