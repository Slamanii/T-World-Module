import { config } from '../config/config'
import { generateAccessToken, generateRefreshToken, verifyAccessToken } from '../utils/jwt'
import crypto from "crypto"
import { comparePassword, generateWalletAddress, hashPassword } from "../utils/hash"
import jwt, { JwtPayload } from "jsonwebtoken"
import { UserModel, WalletModel } from './schema'

export const defaultTokenBalance = 0

//regularize admin email string
export const adminEmails = (config.ADMIN_EMAILS || "")
    .split(",")
    .map(e => e.trim().toLowerCase())
    .filter(Boolean);
console.log("ADMIN_EMAILS loaded as:", adminEmails);

//Joined login & signup fn, with wallet generator bundled in on signup
export async function loginOrSignup(email: string, password: string) {
    let user = await UserModel.findOne({ email });

    if (!user) {
        const password_hash = await hashPassword(password);
        const wallet = generateWalletAddress();

        const encrypted_private_key = encryptPrivateKey(wallet.mnemonic);

        const newUser = await UserModel.create({
            email,
            passwordHash: password_hash.toString(),
            role: "USER",
            tokenBalance: defaultTokenBalance.toString(),
            refreshToken: null,
            avatar: null,
        });

        await WalletModel.create({
            userId: newUser._id.toString(),
            address: wallet.publicKey,
            encryptedPrivateKey: encrypted_private_key,
            encryptionKeyVersion: config.WALLET_ENCRYPTION_KEY_VERSION || "v1",
            secretFormat: "mnemonic",
        });

        user = newUser;
    } else {
        const valid = await comparePassword(password, user.passwordHash);
        if (!valid) throw new Error("invalid email or password");
    }

    console.log("Admin check:", JSON.stringify(email.toLowerCase()), adminEmails, adminEmails.includes(email.toLowerCase()));

      if (adminEmails.includes(email.toLowerCase()) && user.role !== "ADMIN") {
        await UserModel.updateOne({ _id: user._id }, { $set: { role: "ADMIN" } });
        user.role = "ADMIN";
    }


 const { accessToken, refreshToken } = signTokens(user._id.toString(), user.role);

    await UserModel.updateOne({ _id: user._id }, { $set: { refreshToken } });

    return {
        user: { _id: user._id, email: user.email, role: user.role, tokenBalance: user.tokenBalance },
        accessToken,
        refreshToken,
    };
}

//making sure request Stale request are rejected
export async function refreshToken(token: string) {
    let payload: JwtPayload
    try {
        payload = jwt.verify(token, config.REFRESH_TOKEN_SECRET) as JwtPayload
    } catch {
        throw new Error('Invalid or expired refresh token')
    }

    const user = await UserModel.findById(payload.userId).select("role refreshToken");
 

    if(!user || user.refreshToken !== token) throw new Error('refrsh token revoked')

        const tokens = signTokens(user.id, user.role)

            await UserModel.updateOne(
            { _id: user.id },
            { $set: { refreshToken: tokens.refreshToken } }
            )

            return tokens
        
}


//Token generator
function signTokens(userId: string, role: String) {
    const payload = { userId, role }

    const accessToken = generateAccessToken(
        payload,
        config.JWT_SECRET,
        '15m'
    )

    const refreshToken = generateRefreshToken(
        payload,
        config.REFRESH_TOKEN_SECRET,
        '30d'
    )

    return { accessToken, refreshToken}
}  

//Encrypt & decrypt mnemonic key & passwords for custodial wallet signing by the service
const CURRENT_KEY_VERSION = process.env.WALLET_ENCRYPTION_KEY_VERSION || "v1";

//if key missing flag
function resolveEncryptionKey(version: string): Buffer {
    const envVar = version === "v1" ? "WALLET_ENCRYPTION_KEY" : `WALLET_ENCRYPTION_KEY_${version.toUpperCase()}`;
    const hex = process.env[envVar];
    if (!hex) throw new Error(`Missing encryption key for version "${version}" (expected env var ${envVar})`);
    return Buffer.from(hex, "hex");
}

//encypt private key using a cryptographic cipher 
export function encryptPrivateKey(secretKey: string) {
    const version = CURRENT_KEY_VERSION;
    const key = resolveEncryptionKey(version);
    const iv = crypto.randomBytes(12); // GCM's recommended IV size
    const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
    const encrypted = Buffer.concat([cipher.update(secretKey, "utf8"), cipher.final()]);
    const authTag = cipher.getAuthTag();
    return `${version}:${iv.toString("hex")}:${encrypted.toString("hex")}:${authTag.toString("hex")}`;
}

//decrypt key before signing or export, two encryption patterns may exist ensuring the handler 
// can decipher across patterns using cbc gcm if necessary
export function decryptPrivateKey(encryptedKey: string) {
    const parts = encryptedKey.split(":");


    // Legacy unversioned aes-256-cbc format: `iv:ciphertext` (no auth tag).
    if (parts.length === 2) {
        const [ivHex, encrypted] = parts;
        const decipher = crypto.createDecipheriv(
            "aes-256-cbc",
            resolveEncryptionKey("v1"),
            Buffer.from(ivHex, "hex"),
        );
        let decrypted = decipher.update(encrypted, "hex", "utf8");
        decrypted += decipher.final("utf8");
        return decrypted;
    }

     if (parts.length === 4) {
        const [version, ivHex, encrypted, authTagHex] = parts;
        const decipher = crypto.createDecipheriv(
            "aes-256-gcm",
            resolveEncryptionKey(version),
            Buffer.from(ivHex, "hex"),
        );
        decipher.setAuthTag(Buffer.from(authTagHex, "hex"));
        let decrypted = decipher.update(encrypted, "hex", "utf8");
        decrypted += decipher.final("utf8");
        return decrypted;
    }

    throw new Error("Unrecognized encrypted key format");
}

//Provides mnemonic secrets for user exports, not really relevant in this environment since I chose a custodial setup
export async function exportWalletSecret(userId: string): Promise<{ secret: string; format: "mnemonic" | "legacy_key" }> {
    const wallet = await WalletModel
        .findOne({
            userId: userId
        })
        .select("encryptedPrivateKey");
    
        if(!wallet) throw new Error("Wallet not found");

    if (!wallet.encryptedPrivateKey) throw new Error("No custodial wallet on this account");

    const secret = decryptPrivateKey(wallet.encryptedPrivateKey);
    // BIP39 mnemonics contain spaces; base64 secret keys do not
    const format = secret.includes(" ") ? "mnemonic" : "legacy_key";
    return { secret, format };
}