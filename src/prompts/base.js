export function buildBaseContext(meta) {
  return `
Context:
- Name: ${meta.name}
- Type: ${meta.type}
- People: ${meta.people || 'Not specified'}
- Date: ${meta.date || 'Not specified'}

Rules:
- If something is missing, don't make it up.
- Write only based on your notes.
- Keep it concise.
`.trim();
}

export const outputFormat = `
Please include:
1. summary
   - a list of short bullet points
   - 3–6 points
   - just the essentials

2. action_items
   - a list of specific next steps
   - short and clear
   - no made-up facts

3. slack_message
   - as a natural follow-up on Slack
   - friendly but clear
   - briefly: what was discussed and what’s next

4. insights
   - key takeaways for the Team Lead
   - risks, nuances, organizational insights

5. risks_blockers
   - short list of blockers or risks
   - if there are none, return an empty list
`.trim();
