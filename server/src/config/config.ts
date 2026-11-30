import { z } from "zod";
import "dotenv/config"

//Ensuring alignment for res and req sent to and from the client

const schema = z.object({
    JWT_SECRET: z.string(),
    DATABASE_URL: z.string(),
    PORT: z.string().default("3000"),
    REFRESH_TOKEN_SECRET: z.string(),
    WALLET_ENCRYPTION_KEY: z.string(),
    WALLET_ENCRYPTION_KEY_VERSION: z.string().default("v1"),
    CLOUDINARY_CLOUD_NAME: z.string(),
    CLOUDINARY_API_KEY: z.string(),
    CLOUDINARY_API_SECRET: z.string(),
    ADMIN_EMAILS: z.string().optional().default(""),
})

const parsed = schema.safeParse(process.env);

if(!parsed.success) {
    console.error("Invalid environement varaibles", parsed.error.format())
    process.exit(1)
}

export const config = parsed.data