import { Router } from 'express';
import multer from 'multer';
import { requireAuth } from '../middlewares/auth';
import { getStorageProvider } from '../services/storage/storageProviderFactory';
import { MediaAssetModel, UserModel } from '../mod/schema';

const router = Router();
const upload = multer({ storage: multer.memoryStorage() });

router.post('/users/avatar', requireAuth, upload.single('file'), async (req, res) => {
    try {
        if (!req.file) { res.status(400).json({ error: "No file provided" }); return; }

        const provider = getStorageProvider();
        const result = await provider.upload(req.file.buffer, req.file.mimetype);

        await MediaAssetModel.create({
            userId: req.user!.userId,
            provider: "CLOUDINARY",
            url: result.url,
            publicId: result.publicId,
            status: "UPLOADED",
        });

        const user = await UserModel.findByIdAndUpdate(
            req.user!.userId,
            { avatar: result.url },
            { new: true }
        );

        res.json({ avatar: user?.avatar });
    } catch (err: any) {
        res.status(400).json({ error: err.message });
    }
});

export default router;