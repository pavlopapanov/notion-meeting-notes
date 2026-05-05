import 'dotenv/config';

export const config = {
  aiProvider: process.env.AI_PROVIDER || 'openai',
  aiModel: process.env.AI_MODEL || 'gpt-5.4',

  notionApiKey: process.env.NOTION_API_KEY,
  notionDatabaseId: process.env.NOTION_DATABASE_ID,

  openaiApiKey: process.env.OPENAI_API_KEY,
  geminiApiKey: process.env.GEMINI_API_KEY,
  anthropicApiKey: process.env.ANTHROPIC_API_KEY,
};

if (!config.notionApiKey) {
  throw new Error('NOTION_API_KEY is missing in .env');
}

if (config.aiProvider === 'openai' && !config.openaiApiKey) {
  throw new Error('OPENAI_API_KEY is missing in .env');
}

if (config.aiProvider === 'gemini' && !config.geminiApiKey) {
  throw new Error('GEMINI_API_KEY is missing in .env');
}

if (config.aiProvider === 'anthropic' && !config.anthropicApiKey) {
  throw new Error('ANTHROPIC_API_KEY is missing in .env');
}
