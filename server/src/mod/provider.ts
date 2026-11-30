import { MockAiProvider, AiProvider } from './mockAiProvider';

//call the provider, an updated version could then append an actual model allowing choiced provider outputs
export function getAIProvider(): AiProvider {
return new MockAiProvider();
}