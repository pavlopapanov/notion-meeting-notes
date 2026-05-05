import fs from 'node:fs/promises';
import path from 'node:path';
import prompts from 'prompts';

const ENV_PATH = path.resolve(process.cwd(), '.env');

async function fileExists(filePath) {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

function buildEnv(values) {
  const lines = [
    '# AI',
    `AI_PROVIDER=${values.aiProvider}`,
    `AI_MODEL=${values.aiModel}`,
    '',
    '# Notion',
    `NOTION_API_KEY=${values.notionApiKey}`,
    `NOTION_DATABASE_ID=`,
    '',
    '# Provider API keys',
    `OPENAI_API_KEY=${values.openaiApiKey || ''}`,
    `GEMINI_API_KEY=${values.geminiApiKey || ''}`,
    `ANTHROPIC_API_KEY=${values.anthropicApiKey || ''}`,
    '',
  ];

  return lines.join('\n');
}

async function main() {
  console.log('\nNotion Meeting Notes — setup\n');

  const envExists = await fileExists(ENV_PATH);

  if (envExists) {
    const { overwrite } = await prompts({
      type: 'confirm',
      name: 'overwrite',
      message: '.env already exists. Overwrite it?',
      initial: false,
    });

    if (!overwrite) {
      console.log('Setup cancelled. Existing .env was not changed.');
      return;
    }
  }

  const answers = await prompts([
    {
      type: 'select',
      name: 'aiProvider',
      message: 'Which AI provider do you want to use?',
      choices: [
        {
          title: 'OpenAI',
          value: 'openai',
        },
        {
          title: 'Gemini',
          value: 'gemini',
          disabled: true,
        },
        {
          title: 'Claude / Anthropic',
          value: 'anthropic',
          disabled: true,
        },
      ],
      initial: 0,
    },
    {
      type: 'text',
      name: 'aiModel',
      message: 'AI model',
      initial: (prev, values) => {
        if (values.aiProvider === 'openai') return 'gpt-5.4';
        if (values.aiProvider === 'gemini') return 'gemini-2.5-pro';
        if (values.aiProvider === 'anthropic') return 'claude-3-5-sonnet-latest';
        return '';
      },
    },
    {
      type: 'password',
      name: 'notionApiKey',
      message: 'Notion API key',
      validate: (value) => (value ? true : 'Notion API key is required'),
    },
    {
      type: (_, values) => (values.aiProvider === 'openai' ? 'password' : null),
      name: 'openaiApiKey',
      message: 'OpenAI API key',
      validate: (value) => (value ? true : 'OpenAI API key is required'),
    },
    {
      type: (_, values) => (values.aiProvider === 'gemini' ? 'password' : null),
      name: 'geminiApiKey',
      message: 'Gemini API key',
      validate: (value) => (value ? true : 'Gemini API key is required'),
    },
    {
      type: (_, values) => (values.aiProvider === 'anthropic' ? 'password' : null),
      name: 'anthropicApiKey',
      message: 'Anthropic API key',
      validate: (value) => (value ? true : 'Anthropic API key is required'),
    },
  ]);

  if (!answers.aiProvider) {
    console.log('Setup cancelled.');
    return;
  }

  const envContent = buildEnv(answers);

  await fs.writeFile(ENV_PATH, envContent, 'utf8');

  console.log('\n.env file created successfully.');
  console.log('Next step:');
  console.log('Run npm run generate:notion-database to create your Notion database.');
}

main().catch((error) => {
  console.error('Setup failed:', error.message);
  process.exit(1);
});
