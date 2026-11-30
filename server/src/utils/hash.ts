import bcrypt from 'bcrypt'
import { Keypair } from "@solana/web3.js";
import * as bip39 from "bip39"
import bs58 from "bs58"
import { derivePath } from "ed25519-hd-key";
import crypto from "crypto"

///SOLANA
const SOLANA_BIP44 = "m/44'/501'/0'/0'"

export const SALT_ROUNDS = 12

export function hashPassword(password: string): Promise<String> {
    const hash = bcrypt.hash(password, SALT_ROUNDS);

    if(!hash) {
        throw new Error("Failed to hash Password")
    } else {
        return hash
    }
}

export function comparePassword(password: string, hash: string): Promise<boolean> {
    const valid = bcrypt.compare(password, hash)

    if(!valid) {
        throw new Error("Password does not match")
    } else {
        return valid
    }
}

//Solana wallet generation and keypair derivation is used for this pass(GOAT CHAIN!!)

export function generateWalletAddress(): { publicKey: string; mnemonic: string } {
    const mnemonic = bip39.generateMnemonic(256);
    const seed = bip39.mnemonicToSeedSync(mnemonic)
    const { key } = derivePath(SOLANA_BIP44, seed.toString("hex"))
    const keypair = Keypair.fromSeed(key);

    return {
        publicKey: keypair.publicKey.toBase58(),
        mnemonic,
    };
}

export function keypairFromSecret(secret: string, format: "mnemonic" | "legacy_key"): Keypair {
    if(format === "mnemonic") {
        const seed = bip39.mnemonicToSeedSync(secret)
        const { key } = derivePath(SOLANA_BIP44, seed.toString("hex"))
        return Keypair.fromSeed(key)
    }
    return Keypair.fromSecretKey(bs58.decode(secret));
}


export function generateReferenceId(): string {
    return crypto.randomUUID();
}

export function generateMockTxHash(payload: string) {
    return crypto.createHash('sha256').update(payload).digest('hex');
}