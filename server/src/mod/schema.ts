import mongoose, { Schema, InferSchemaType } from 'mongoose';

//Mongoose's type structure for ensuring deterministic writes for the db
const contentItemSchema = new Schema({
    title: { type: String, required: true },
    body: { type: String, required: true },
    tags: { type: [String], default: [] },
    createdBy: { type: String, required: true },
}, { timestamps: true });

export type ContentItem = InferSchemaType<typeof contentItemSchema>;
export const ContentItemModel = mongoose.model('ContentItem', contentItemSchema);

const aiRunSchema = new Schema({
    contentId: { type: String, required: true },
    userId: { type: String, required: true },
    promptVersion: { type: String, required: true },
    status: { type: String, enum: ['PENDING', 'SUCCESS', 'FAILED', 'TIMEOUT'], default: 'PENDING' },
    output: { type: String },
    latencyMs: { type: Number },
    tokensAwarded: { type: Number },
}, { timestamps: true });

export type AiRun = InferSchemaType<typeof aiRunSchema>;
export const AiRunModel = mongoose.model('AiRun', aiRunSchema);

const userSchema = new Schema({
    email: { type: String, required: true, unique: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['ADMIN', 'USER'], default: 'USER' },
    tokenBalance: { type: String, default: "0" },
    refreshToken: { type: String, default: null },
    avatar: { type: String, default: null },
}, { timestamps: true });
export type User = InferSchemaType<typeof userSchema>;
export const UserModel = mongoose.model('User', userSchema);


const tokenTransactionSchema = new Schema({
    userId: { type: String, required: true },
    type: { type: String, enum: ['EARN', 'CONVERT', 'WITHDRAW'], required: true },
    source: { type: String, enum: ['AI_USAGE', 'SYSTEM', 'MANUAL'], required: true },
    amount: { type: String, required: true },
    balanceAfter: { type: String, required: true },
    referenceId: { type: String },
}, { timestamps: true });

export type TokenTransaction = InferSchemaType<typeof tokenTransactionSchema>
export const TokenTransactionModel = mongoose.model('TokenTransaction', tokenTransactionSchema);


const contractConversionSchema = new Schema({
    userId: { type: String, required: true },
    fromToken: { type: String, required: true },
    toAsset: { type: String, enum: ['MOCK_USDT', 'MOCK_ETH'], required: true },
    assetAmount: { type: String, required: true },
    exchangeRate: { type: Number, required: true },
    txHashMock: { type: String },
    status: { type: String, enum: ['PENDING', 'COMPLETED', 'FAILED'], default: 'PENDING' },
    withdrawn: { type: Boolean, default: false },
    withdrawnAt: { type: Date },
    withdrawalTxHashMock: { type: String },
}, { timestamps: true });

export type ContractConversion = InferSchemaType<typeof contractConversionSchema>;
export const ContractConversionModel = mongoose.model('ContractConversion', contractConversionSchema);

const walletSchema = new Schema({
    address: { type: String, required: true, unique: true },
    userId: { type: String, required: true },
    encryptedPrivateKey: { type: String, required: true },
    encryptionKeyVersion: { type: String, required: true },
    secretFormat: { type: String, enum: ['mnemonic', 'legacy_key'], required: true },
}, { timestamps: true });

export type Wallet = InferSchemaType<typeof walletSchema>;
export const WalletModel = mongoose.model('Wallet', walletSchema);


const mediaAssetSchema = new Schema({
    userId: { type: String, required: true },
    provider: { type: String, enum: ["CLOUDINARY", "S3"], required: true },
    url: { type: String, required: true },
    publicId: { type: String, required: true },
    status: { type: String, enum: ["UPLOADED", "PROMOTED"], default: "UPLOADED" },
    promotedAt: { type: Date },
}, { timestamps: true });

export type MediaAsset = InferSchemaType<typeof mediaAssetSchema>;
export const MediaAssetModel = mongoose.model('MediaAsset', mediaAssetSchema);