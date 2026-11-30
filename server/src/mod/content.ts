import { UserModel, ContentItemModel, AiRunModel } from './schema'
import { promptVersion, tag_array } from './prompt'
import { creditTokens } from './wallet'
import { getAIProvider } from './provider'

export const TokenRate = 4

//Simulating timeouts to test error handling for the prompt machine
async function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
    let timer: NodeJS.Timeout;
    const timeout = new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error("SYSTEM TIMED OUT")), ms);
    });
    try {
        return await Promise.race([promise, timeout]);
    } finally {
        clearTimeout(timer!);
    }
}


//take the prompt, handle whitespaces, create content
export async function prompt(userId: string, content: String) {


    let cleaned_content = content.trim();
    
    if(cleaned_content.length > 500 || cleaned_content.length === 0) {
        throw new Error("Prompt length is either too long or too short, must be between 1 and 500 characters");
    } 

    const title = cleaned_content.slice(0, 7);

    const user = await UserModel.findById(userId);

    if(!user) {
        throw new Error("Unauthorized")
    }

    const tagkey = (Math.floor(Math.random() * 3) + 1) as keyof typeof tag_array;

    let content_item = await ContentItemModel.create({
        title,
        body: cleaned_content,
        tags: tag_array[tagkey],
        createdBy: user.id,
    })

    return content_item
}

//an Indexer, important for mongoose querying
async function getContentById(userId: string, contentId: string) {
    return ContentItemModel.findOne({ _id: contentId, createdBy: userId })      
    
}

//Save, run & summarize, call token generator, return output
export async function summariseContent(contentId: string, userId: string, opts: { tone?: string; length?: string } = {}) {

     const user = await UserModel.findById(userId)

     if(!user) {
        throw new Error("Unauthorized")
    }

    
    const content_item  = await getContentById(userId, contentId)
    if(!content_item) throw new Error('content not found');

    const provider = getAIProvider();
    const start = Date.now();
    let status: "PENDING" | "SUCCESS" | "FAILED" | "TIMEOUT";
    let output: string


    try {
        const result = await withTimeout(provider.summarize(content_item.body, opts), 5000);
        output = result.output
        status = "SUCCESS";
    } catch(err) {
        status = err instanceof Error && err.message === "AI_TIMEOUT" ? "TIMEOUT" : "FAILED";
        output = "Summary unavailable at the moment, please try again later.";
    }

    //check default or last set
   let sessionPromptVersion = promptVersion[0];

   let latencyMs = Date.now() - start;

   let tokens_earned = status === "SUCCESS" ? 5 : 0;

     await AiRunModel.create({
    contentId,
    userId: user.id,
    promptVersion:  sessionPromptVersion,
    status,
    output,
    latencyMs,
    tokensAwarded: tokens_earned,
    })

    if(status === "SUCCESS" && tokens_earned > 0) {
        await creditTokens(user.id, tokens_earned)
    }

    let tokenBalance = await UserModel.findById(user._id).select('tokenBalance: true');

return {
    output,
    latencyMs,
    tokensAwarded: tokens_earned,
    totalTokenBalance: tokenBalance?.tokenBalance ?? user.tokenBalance,
};
}


