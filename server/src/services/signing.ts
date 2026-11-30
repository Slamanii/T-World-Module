import nacl from 'tweetnacl' 
import bs58 from 'bs58'
import { Keypair } from '@solana/web3.js';

//encode message to bytes, sign bytes
export function signMessage(message: string, keypair: Keypair): string {
    const messageBytes = new TextEncoder().encode(message);
    const signatureBytes = nacl.sign.detached(messageBytes, keypair.secretKey);

    return bs58.encode(signatureBytes)
}