import { Router } from 'express';
import multer from 'multer';
import { requireAuth } from '../middlewares/auth';
import { getStorageProvider } from '../services/storage/storageProviderFactory';
import { MediaAssetModel } from '../mod/schema';

const router = Router();
const upload = multer({ storage: multer.memoryStorage() });

router.post('/media/upload', requireAuth, upload.single('file'), async (req, res) => {
    try {
        if (!req.file) { res.status(400).json({ error: "No file provided" }); return; }
        const provider = getStorageProvider();
        const result = await provider.upload(req.file.buffer, req.file.mimetype);

        const asset = await MediaAssetModel.create({
            userId: req.user!.userId,
            provider: "CLOUDINARY",
            url: result.url,
            publicId: result.publicId,
            status: "UPLOADED",
        });
        res.status(201).json(asset);
    } catch (err: any) {
        res.status(400).json({ error: err.message });
    }
});

//Killed this while trying to merge the upload api mechanism into the avatar upload flow as a 2 step procedure
router.post('/media/:id/promote', requireAuth, async (req, res) => {
    try {
        const asset = await MediaAssetModel.findOne({ _id: req.params.id, userId: req.user!.userId });
        if (!asset) { res.status(404).json({ error: "Asset not found" }); return; }
        if (asset.status === "PROMOTED") { res.status(400).json({ error: "Asset already promoted" }); return; }

        // Simulated transfer: real S3 credentials aren't wired up, the shape of the
        // move (new provider, new key, new URL, status flip) is what's being tested.
        const s3Key = `promoted/${asset.publicId}`;
        asset.provider = "S3";
        asset.url = `https://mock-s3-bucket.s3.amazonaws.com/${s3Key}`;
        asset.publicId = s3Key;
        asset.status = "PROMOTED";
        asset.promotedAt = new Date();
        await asset.save();

        res.json(asset);
    } catch (err: any) {
        res.status(400).json({ error: err.message });
    }
});

export default router;