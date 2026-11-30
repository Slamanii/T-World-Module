export type ID = string;

export type ContentItem = {
    _id: ID;
    title: string;
    body: string;
    tags: string[];
    createdBy: string;
    createdAt: string;
    updatedAt: string;
};

export const AiRunStatus = {
    PENDING: "PENDING",
    SUCCESS: "SUCCESS",
    FAILED: "FAILED",
    TIMEOUT: "TIMEOUT",
} as const;
export type AiRunStatus = (typeof AiRunStatus)[keyof typeof AiRunStatus];

export type AiRun = {
    _id: ID;
    contentId: string;
    userId: string;
    promptVersion: string;
    status: AiRunStatus;
    output: string;
    latencyMs: number;
    tokensAwarded: number;
    createdAt: string;
    updatedAt: string;
};

export const UserRole = {
    ADMIN: "ADMIN",
    USER: "USER",
} as const;
export type UserRole = (typeof UserRole)[keyof typeof UserRole];

export type User = {
    _id: ID;
    email: string;
    role: UserRole;
    tokenBalance: string;
    avatar?: string | null;
    createdAt: string;
    updatedAt: string;
};


export const TransactionType = {
    EARN: "EARN",
    CONVERT: "CONVERT",
    WITHDRAW: "WITHDRAW",
} as const;
export type TransactionType = (typeof TransactionType)[keyof typeof TransactionType];

export const TransactionSource = {
    AI_USAGE: "AI_USAGE",
    MANUAL: "MANUAL",
    SYSTEM: "SYSTEM",
} as const;
export type TransactionSource = (typeof TransactionSource)[keyof typeof TransactionSource];

export type TokenTransaction = {
    _id: ID;
    userId: string;
    type: TransactionType;
    source: TransactionSource;
    amount: string;
    balanceAfter: string;
    referenceId: string;
    createdAt: string;
    updatedAt: string;
};

export const MockToken = {
    MOCK_USDT: "MOCK_USDT",
    MOCK_ETH: "MOCK_ETH",
} as const;
export type MockToken = (typeof MockToken)[keyof typeof MockToken];

export const ConversionStatus = {
    PENDING: "PENDING",
    COMPLETED: "COMPLETED",
    FAILED: "FAILED",
} as const;
export type ConversionStatus = (typeof ConversionStatus)[keyof typeof ConversionStatus];

export type ContractConversion = {
    _id: ID;
    userId: string;
    fromToken: string;
    toAsset: MockToken;
    amount: number;
    exchangeRate: number;
    txHashMock: string;
    status: ConversionStatus;
    withdrawn: boolean;
    withdrawnAt?: string;
    withdrawalTxHashMock?: string;
    createdAt: string;
    updatedAt: string;
};

export type ExchangeRate = {
    asset: MockToken;
    tokensPerUnit: number;
};

export type Wallet = {
    id: ID;
    address: string;
    userId: string;
};

export type Web3Token = {
    id: string;
    name: string;
    symbol: string;
    balance: number;
    decimals: number;
    logoURI?: string;
    tokenAccount?: string;
};

export type WalletTokens = { tokens: Web3Token[] };

export type WalletControlPanelType = {
    onEarn: () => void;
    onConvert: () => void;
    onWithdraw: () => void;
};

export type TokenDetailsType = {
    token: Web3Token;
    onPress: () => void;
    currency?: MockToken;
    rate?: number;
};

export type AuthResponse = {
    accessToken: string;
    refreshToken: string;
    user: Pick<User, "_id" | "email" | "role" | "tokenBalance">;
};