import { WalletModel } from '../mod/schema'
import { verifySignature } from './verifier'

//handler for signature verification
export async function verifySignatureEndpoint(userId: string, message: string, signature: string) {
    const wallet = await WalletModel.findOne({ userId })
    if(!wallet) throw new Error("Wallet not found");

    const valid = verifySignature(message, signature, wallet.address);
    return { valid };
}