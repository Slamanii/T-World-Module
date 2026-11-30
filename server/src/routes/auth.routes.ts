// auth.routes.ts
import { Router } from 'express';
import { z } from 'zod';
import { validateBody } from '../middlewares/validate';
import { loginOrSignup, refreshToken as refreshTokenFn } from '../mod/auth';
import { requireAuth } from '../middlewares/auth';
import { UserModel } from '../mod/schema';

const router = Router();
const credentialsSchema = z.object({ email: z.string().email(), password: z.string().min(8) });

router.post('/login', validateBody(credentialsSchema), async (req, res) => {
    try {
        res.json(await loginOrSignup(req.body.email, req.body.password));
    } catch (err: any) {
        res.status(401).json({ error: err.message });
    }
});

router.post('/refresh', validateBody(z.object({ refreshToken: z.string() })), async (req, res) => {
    try {
        res.json(await refreshTokenFn(req.body.refreshToken));
    } catch (err: any) {
        res.status(401).json({ error: err.message });
    }
});

router.get('/me', requireAuth, async (req, res) => {

    try {

    const user = await UserModel.findById(req.user!.userId as string);
    
    if (!user) { 
         res.status(404).json({ error: "User not found" }) 
            return;
    }
   
        res.json({ _id: user._id, email: user?.email, role: user.role, tokenBalance: user.tokenBalance, avatar: user.avatar })
    } 
    
    catch(err: any) {
        res.status(400).json({ error: err.message })
    }
});

export default router;