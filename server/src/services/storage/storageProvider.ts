export interface StorageProvider {
    upload(buffer: Buffer, mimetype: string): Promise<{ url: string; publicId: string }>;
}