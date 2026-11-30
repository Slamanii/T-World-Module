import crypto from 'crypto';
import { StorageProvider } from './storageProvider';

export class MockStorageProvider implements StorageProvider {
    async upload(): Promise<{ url: string; publicId: string }> {
        const id = crypto.randomUUID();
        return { url: `https://mock-cloudinary.local/${id}`, publicId: id };
    }
}