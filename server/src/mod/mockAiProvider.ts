
export type SummarizeOptions = {
    tone?: string,
    length?: string,
};

export type SummarizeResult = {
 output: string,
 latencyMs: number,
}

export interface AiProvider {
    summarize(text: string, opts: SummarizeOptions): Promise<SummarizeResult>;
}

const MIN_MS = 500;
const MAX_MS = 2000;
const FAILURE_RATE = 0.05; //simulate failure instances for the service
const TIMEOUT_RATE = 0.05; //simulate timeouts

//randomizer for prompt reponse
function randomDelay(min: number, max: number) {
    return Math.floor(Math.random() * (max - min + 1)) + min
}

function sleep(ms: number) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

//For summarizing prompt, retreiving output & program latency
export class MockAiProvider implements AiProvider {
    async summarize(text: string, opts: SummarizeOptions): Promise<SummarizeResult> {

    const start = Date.now();
    const meter = Math.random();
    

    if(meter < FAILURE_RATE) {
        await sleep(randomDelay(MIN_MS, MAX_MS));
        throw new Error("Simulated provider failure");
    }

    if(meter < FAILURE_RATE + TIMEOUT_RATE) {
        await sleep(1000)
    } else {
        await sleep(randomDelay(MIN_MS, MAX_MS))
    }

    const targetLength = opts.length === "short" ? 80 : opts.length === "long" ? 500 : 200
    const tonePrefix = opts.tone ? `[${opts.tone}]` : ""
    const output = `${tonePrefix}${text.slice(0, targetLength)}${text.length > targetLength ? "..." : ""}`;

    return { output, latencyMs: Date.now() - start }
  } 
}