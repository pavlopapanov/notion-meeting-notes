![Node.js](https://img.shields.io/badge/node-%3E%3D18-green)
![License](https://img.shields.io/badge/license-MIT-blue)

# Notion Meeting Notes

CLI tool for processing Notion meeting notes with AI.

It reads structured meeting notes from a Notion database, analyzes them using AI, and writes back organized outputs such
as summaries, action items, Slack follow-ups, insights, and blockers.

---

```bash
npm install
npm run init
npm run generate:notion-database
npm start
```

---

# Table of Contents

- [Quick Start](#quick-start)
  - [Step 1 — Create Your API Keys](#step-1--create-your-api-keys)
  - [Step 2 — Prepare a Parent Page in Notion](#step-2--prepare-a-parent-page-in-notion)
  - [Step 3 — Install the Tool](#step-3--install-the-tool)
  - [Step 4 — Configure the Tool](#step-4--configure-the-tool)
  - [Step 5 — Generate Your Notion Database](#step-5--generate-your-notion-database)
  - [Step 6 — Start Using It](#step-6--start-using-it)
  - [Optional Upgrade — Use Notion AI Meeting Notes Block](#optional-upgrade--use-notion-ai-meeting-notes-block-business-plan-only)
- [Manual Notion Database Setup (Optional)](#manual-notion-database-setup-optional)
- [Features](#features)
- [Requirements](#requirements)
- [Environment Variables](#environment-variables)
- [How Processing Works](#how-processing-works)
- [Prompt Scenarios](#prompt-scenarios)
- [AI Providers](#ai-providers)
- [Project Structure](#project-structure)
- [Safety](#safety)
- [Troubleshooting](#troubleshooting)
- [License](#license)
- [Author](#author)

---

# Quick Start

## Step 1 — Create Your API Keys

### Notion API Key (Internal Integration / Connection)

1. Open Notion Integrations: `https://www.notion.so/profile/integrations/internal`
2. Click **New integration / Create new connection**
3. Give it a name (example: Notion Meeting Notes)
4. Copy your **Internal Integration Token**
5. Save it securely — this will be your `NOTION_API_KEY`

### OpenAI API Key

1. Go to OpenAI Platform
2. Open API Keys
3. Create a new secret key
4. Save it securely — this will be your `OPENAI_API_KEY`

---

## Step 2 — Prepare a Parent Page in Notion

1. Open Notion
2. Create a new page (example: `AI Workspace`)
3. Open the page
4. Click `Share` (top-right)
5. Under `Connections`, add the integration you created in Step 1

⚠️ Important:
Your integration must have access to this page, otherwise the tool will not be able to create the `Meeting Notes`
database automatically.

This page will act as the parent container for your generated database.

---

## Step 3 — Install the Tool

Install project dependencies:

```bash
npm install
```

---

## Step 4 — Configure the Tool

Initialize your local configuration:

```bash
npm run init
```

This command will:

- Ask which AI provider you want to use
- Ask for your AI model
- Ask for your Notion API token
- Generate your `.env` file automatically

---

## Step 5 — Generate Your Notion Database

Run:

```bash
npm run generate:notion-database
```

This command will also automatically update your `.env` file with the generated `NOTION_DATABASE_ID`.

You will be asked for the Parent Notion Page ID (use the page you created in Step 2).

If you see `object_not_found`, make sure your integration is connected to the parent page:

```text
Open parent page → Share → Connections → Add integration
```

Example page URL:

```text
https://www.notion.so/workspace/357017e2c7b980849a4ec40453b6932c
```

Page ID:

```text
357017e2c7b980849a4ec40453b6932c
```

## What gets created automatically:

### Database:

`Meeting Notes`

### Properties:

- Name
- Type
- Date
- People
- Status
- Raw ready
- Processed

### Starter page:

`Start Here`

---

# Manual Notion Database Setup (Optional)

Use this only if you prefer not to use `npm run generate:notion-database`.

## Required Properties

| Property  | Type     | Values                                       |
| --------- | -------- | -------------------------------------------- |
| Name      | Title    | —                                            |
| Type      | Select   | Other, Retro, Sync, Workshop, 1:1, Mentoring |
| Date      | Date     | —                                            |
| People    | Text     | —                                            |
| Status    | Select   | Raw notes, Processed, Follow-up sent         |
| Raw ready | Checkbox | —                                            |
| Processed | Checkbox | —                                            |

---

## Step 6 — Start Using It

Open your generated `Meeting Notes` database.

Use the `Start Here` page or duplicate it.

Fill in:

```md
## Raw Notes

Your meeting notes here...

## AI Output
```

Then set:

- `Status = Raw notes`
- `Raw ready = true`

Run:

```bash
npm start
```

## Optional Upgrade — Use Notion AI Meeting Notes Block (Business Plan Only)

If you use **Notion Business** with Notion AI features enabled, you can simplify note-taking even further by using the
built-in **AI Meeting Notes** block directly inside your `Raw Notes` section.

### How it works:

Instead of manually typing notes during a meeting, you can let Notion capture and structure the conversation
automatically.

### Suggested page structure:

```md
## Raw Notes

/AI Meeting Notes

## AI Output
```

### Benefits:

- Automatic meeting transcription
- Built-in conversation capture
- Faster note-taking during live meetings
- Better raw material for this CLI tool to process afterward

### Important:

- This feature is typically available only on **Notion Business / Enterprise plans** with AI enabled
- Availability may depend on your workspace subscription
- The generated AI notes should remain inside the `Raw Notes` section so this tool can process them correctly

### Recommended workflow:

1. Start meeting
2. Use Notion's `AI Meeting Notes` block inside `Raw Notes`
3. Let Notion capture the conversation
4. Review or lightly clean the notes if needed
5. Set:
   - `Status = Raw notes`
   - `Raw ready = true`
6. Run:

```bash
npm start
```

### Result:

Notion AI handles live capture.
This tool handles structured post-processing (summary, Slack follow-up, insights, blockers).

---

💡 In short:

**Notion AI = capture**  
**Notion Meeting Notes Tool = analysis + structured output**

---

# Features

- Reads meeting notes directly from a Notion database
- Extracts content from the `Raw Notes` section
- Generates:
  - Summary
  - Action items
  - Slack follow-up
  - Insights
  - Risks / Blockers
- Writes generated output into the `AI Output` section
- Automatically updates page processing status
- Supports multiple prompt scenarios by meeting type
- Includes automated Notion database generation
- Built with future multi-provider support in mind (Gemini / Claude)

---

# Requirements

- Node.js >= 18 (Node 22 recommended)
- Notion API integration token
- OpenAI API key (current version)

---

# Environment Variables

Example `.env`:

```env
# AI
AI_PROVIDER=openai
AI_MODEL=gpt-5.4

# Notion
NOTION_API_KEY=
NOTION_DATABASE_ID=

# Provider API keys
OPENAI_API_KEY=
GEMINI_API_KEY=
ANTHROPIC_API_KEY=
```

---

# How Processing Works

The script processes only pages where:

- `Status = Raw notes`
- `Raw ready = true`
- `Processed = false`

After successful processing:

- `Status → Processed`
- `Processed → true`

---

# Prompt Scenarios

Prompt files are stored in:

```text
src/prompts/
```

## Currently Supported Types

- `1:1`
- `Sync`
- `Workshop`
- `Retro`
- `Mentoring`
- `Other`

---

# AI Providers

## Currently Supported

- OpenAI

## Possible Future Support

- Gemini
- Claude / Anthropic

---

# Project Structure

```text
src/
├── commands/
│   ├── init.mjs
│   ├── run.mjs
│   └── generate-notion-database.mjs
├── notion/
├── prompts/
├── providers/
├── config.mjs
└── schema.mjs
```

---

# Safety

- Never commit your `.env` file
- Use `.env.example` as a template
- Keep API keys private
- Keep your Notion integration private
- Rotate compromised keys immediately

---

# Troubleshooting

## Common Issues

### `.env` already exists

Run `npm run init` and choose whether to overwrite.

### Notion `object_not_found`

Make sure:

- The parent page exists
- The page ID is correct
- Your Notion integration has access via `Share` → `Connections`

### OpenAI quota errors

Check billing and API usage limits.

### Node warnings (`punycode`)

Safe to ignore, or run:

```bash
node --no-deprecation src/commands/run.mjs
```

---

# License

MIT

---

# Author

Built for practical meeting intelligence, structured follow-ups, and scalable knowledge workflows.

Created as an extensible CLI for managers, team leads, mentors, and knowledge-heavy workflows.
