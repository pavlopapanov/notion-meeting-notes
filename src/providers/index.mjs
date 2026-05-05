import { openaiProvider } from './openai.mjs';

const providers = {
  openai: openaiProvider,
};

export function getProvider(providerName) {
  const provider = providers[providerName];

  if (!provider) {
    const availableProviders = Object.keys(providers).join(', ');

    throw new Error(
      `Unknown AI provider: "${providerName}". Available providers: ${availableProviders}`
    );
  }

  return provider;
}
