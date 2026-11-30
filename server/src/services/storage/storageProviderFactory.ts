import { StorageProvider } from './storageProvider';
import { MockStorageProvider } from './mockStorageProvider';
import { CloudinaryStorageProvider } from './cloudinaryStorageProvider';
import { config } from '../../config/config';

//get the provider credentials from secret store
export function getStorageProvider(): StorageProvider {
    return config.CLOUDINARY_CLOUD_NAME ? new CloudinaryStorageProvider() : new MockStorageProvider();
}