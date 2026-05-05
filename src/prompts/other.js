import { buildBaseContext, outputFormat } from './base.js';

export default function promptOther(meta, rawNotes) {
  return `
You help take notes during work meetings.

${buildBaseContext(meta)}

Focus:
- Key topics
- Agreements
- Next steps
- Risks or obstacles

${outputFormat}

Here are my rough notes:
${rawNotes}
`.trim();
}
