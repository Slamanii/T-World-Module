import { Router } from 'express';
import { z } from 'zod';
import { validateBody } from '../middlewares/validate';
import { requireAuth } from '../middlewares/auth';
import { prompt, summariseContent } from '../mod/content';

const router = Router();

const promptSchema = z.object({ content: z.string().min(1).max(500) });
const summarizeSchema = z.object({
    tone: z.string().optional(),
    length: z.enum(["short", "medium", "lsong"]).optional(),
});

router.post('/content', requireAuth, validateBody(promptSchema), async (req, res) => {
    try {
        res.status(201).json(await prompt(req.user!.userId as string, req.body.content));
    } catch (err: any) {
        res.status(400).json({ error: err.message });
    }
});

router.post('/content/:id/ai/summarize', requireAuth, validateBody(summarizeSchema), async (req, res) => {
    try {
        res.json(await summariseContent(req.params.id, req.user!.userId as string, req.body));
    } catch (err: any) {
        res.status(400).json({ error: err.message });
    }
});

export default router;