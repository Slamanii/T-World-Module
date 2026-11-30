//consistent typescript name spacing
declare namespace NodeJS {
    interface ProcessEnv {
        JWT_SECRET: string;
        DATABASE_URL: string;
        PORT: string;
        JWT_REFRESH_SECRET: string;
        REFRESH_TOKEN_SECRET: string;
        WALLET_ENCRYPTION_KEY: string;
        WALLET_ENCRYPTION_KEY_VERSION: string;
    }
}