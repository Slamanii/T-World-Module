import { UserModel, WalletModel, TokenTransactionModel, ContractConversionModel } from "./schema"
import { decryptPrivateKey } from "./auth"
import { signMessage } from "../services/signing"
import { verifySignatureEndpoint } from '../services/verify-signature'
import { generateReferenceId, generateMockTxHash } from '../utils/hash'
import  { keypairFromSecret } from '../utils/hash'
import { calculate_exchange } from '../utils/exchange_rate'
import { mintTokens } from "./ledger"


export async function getWalletInfo(userId: string) {
    const wallet = await WalletModel.findOne({ userId });
    if (!wallet) throw new Error("Wallet not found");
    return { id: wallet._id.toString(), address: wallet.address, userId };
}


//ordinarily token credit should require a signature but we assume here that the program is responsible for credit so we skip that step
export async function creditTokens(userId: string, tokens_due: number, source: "AI_USAGE" | "SYSTEM" | "MANUAL" = "AI_USAGE") {

    const user = await UserModel.findById(userId)

     if(!user) {
        throw new Error("Unauthorized")
    }

    const wallet = await WalletModel.findOne({ userId: userId })

    const token_amount = mintTokens(tokens_due)

    const referenceId = generateReferenceId();

    const balanceAfter = Number(user.tokenBalance) + token_amount

    const txHashMock = generateMockTxHash(`${wallet?.address ?? userId}:${token_amount}:${referenceId}:${Date.now()}`);


    const transaction = await TokenTransactionModel.create({
        userId,
        type: "EARN",
        source,
        amount: token_amount.toString(),
        balanceAfter: balanceAfter.toString(),
        referenceId,
    })

        await UserModel.updateOne({ _id: userId }, { tokenBalance: balanceAfter.toString() });


    return { transaction, txHashMock }
}


//in order to process both these transactions we want to verify the signature in custody, we need to simulated a programmatic verifier to demonstate this
export async function convertTokens(userId: string, fromToken: string, toAsset: string, token_amount: number) {

    let user = await UserModel.findById(userId)

     if(!user) {
        throw new Error("Unauthorized")
    }

    if(token_amount <= 0 ) throw new Error("Invalid conversion amount");
    if(token_amount > Number(user.tokenBalance)) throw new Error("Insufficent balance");

    if (toAsset !== "MOCK_USDT" && toAsset !== "MOCK_ETH") {
        throw new Error("Invalid asset");
    }

const wallet = await WalletModel.findOne({ userId });
if (!wallet) throw new Error("Wallet not found");

    const referenceId = generateReferenceId();

    // Simulated SigVerify stage, same pattern as withdrawal: backend signs since custodial,
    // then runs it through the verifier before the conversion is allowed to proceed at all.
    //failure halts wallet action
    const message = `convert:${userId}:${token_amount}:${toAsset}:${referenceId}`;
    const decryptedSecret = decryptPrivateKey(wallet.encryptedPrivateKey);
    const keypair = keypairFromSecret(decryptedSecret, wallet.secretFormat);
    const signature = signMessage(message, keypair);

    const { valid: isValid } = await verifySignatureEndpoint(userId, message, signature);    
    if (!isValid) throw new Error("Signature verification failed");

    const { assetAmount, rate } = calculate_exchange(token_amount, toAsset);
    const balanceAfter = Number(user.tokenBalance) - token_amount;
   const conversion =  await ContractConversionModel.create({
        userId,
        fromToken,
        toAsset,
        assetAmount: assetAmount.toString(),
        exchangeRate: rate,
        txHashMock: "",
        status: "PENDING",
    }) ///confirm transaction before updating status


    try {
        const txHashMock = generateMockTxHash(`${userId}:${token_amount}:${referenceId}:${Date.now()}`);

        await TokenTransactionModel.create({
        userId,
        type: "CONVERT",
        source: "AI_USAGE",
        amount: token_amount.toString(),
        balanceAfter: balanceAfter.toString(),
        referenceId, 
    })

        await UserModel.updateOne({ _id: userId }, { tokenBalance: balanceAfter.toString() });

        conversion.txHashMock = txHashMock;
        conversion.status = "COMPLETED";
        await conversion.save();

            return conversion

    
    } catch(err) {
        conversion.status = "FAILED";
        await conversion.save();
        throw new Error("Conversion failed, please try again later");
    }
       

}


const NETWORK_MAP: Record<string, string> = {
    MOCK_USDT: "USDT",
    MOCK_ETH: "Ethereum",
}

//Similar to convert but for actual mock chain token withdrawals not system assigned tokens 
export async function withdrawTokens(userId: string, conversionId: string) {
    const user = await UserModel.findById(userId);
    if(!user) throw new Error("Unauthorized")

    const wallet = await WalletModel.findOne({ userId });
    if(!wallet) throw new Error("Wallet not found");

    const conversion = await ContractConversionModel.findOne({ _id: conversionId, userId });
    if(!conversion) throw new Error("conversion not found")
    if(conversion.status !== "COMPLETED") throw new Error("not eligble for withdrawal")
        if(conversion.withdrawn) throw new Error("Already withdrawn");

    const message = `withdraw:${conversion._id}:${conversion.assetAmount}:${conversion.toAsset}`;
    const decryptedSecret = decryptPrivateKey(wallet.encryptedPrivateKey);
    const keypair = keypairFromSecret(decryptedSecret, wallet.secretFormat);
    const signature = signMessage(message, keypair);

     const { valid: isValid } = await verifySignatureEndpoint(userId, message, signature);    
    if (!isValid) throw new Error("Signature verification failed");

    const referenceId = generateReferenceId();
    const withdrawalTxHashMock = generateMockTxHash(`${wallet.address}:${conversion._id}:${Date.now()}`);

    conversion.withdrawn = true;
    conversion.withdrawnAt = new Date();
    conversion.withdrawalTxHashMock = withdrawalTxHashMock;

    await conversion.save();

    await TokenTransactionModel.create({
        userId,
        type: "WITHDRAW",
        source: "SYSTEM",
        amount: conversion.assetAmount.toString(),
        balanceAfter: user.tokenBalance,
        referenceId,
    })

    return {
        status: "SUCCESS",
        network: NETWORK_MAP[conversion.toAsset] ?? "Ethereum",
        txHashMock: withdrawalTxHashMock,
    };
}

///

