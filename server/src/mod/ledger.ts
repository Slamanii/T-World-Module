import { UserModel, ContentItemModel, AiRunModel, TokenTransactionModel, WalletModel, ContractConversionModel } from './schema'


//build tokens
export function mintTokens(tokens_due: number): number {

    if(tokens_due <= 0) {
        throw new Error("Invalid mint amount")
    }
    return tokens_due
}


export async function getHistory(userId: string) {
    return await TokenTransactionModel.find({ userId }).sort({ createdAt: -1 });
}

export async function getBalance(userId: string) {
  const user = await UserModel.findById(userId);
    if(!user) {
        throw new Error("Unauthorized")
    }
    return user.tokenBalance;
}

