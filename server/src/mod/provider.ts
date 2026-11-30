import { MockAiProvider, AiProvider } from './mockAiProvider';
import { config } from '../config/config';

export function getAIProvider(): AiProvider {
return new MockAiProvider();
}