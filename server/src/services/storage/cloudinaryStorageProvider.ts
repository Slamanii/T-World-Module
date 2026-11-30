import { v2 as cloudinary } from 'cloudinary';
import { StorageProvider } from './storageProvider';
import { config } from '../../config/config';

cloudinary.config({
    cloud_name: config.CLOUDINARY_CLOUD_NAME,
    api_key: config.CLOUDINARY_API_KEY,
    api_secret: config.CLOUDINARY_API_SECRET,
});

//cloud storage provider, copied from their sdk
export class CloudinaryStorageProvider implements StorageProvider {
    upload(buffer: Buffer, mimetype: string): Promise<{ url: string; publicId: string }> {
        return new Promise((resolve, reject) => {
            const stream = cloudinary.uploader.upload_stream({ resource_type: "auto" }, (err, result) => {
                if (err || !result) return reject(err);
                resolve({ url: result.secure_url, publicId: result.public_id });
            });
            stream.end(buffer);
        });
    }
}