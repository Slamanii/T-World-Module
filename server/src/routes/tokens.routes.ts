import { Router } from 'express';
import { z } from 'zod';
import { validateBody } from '../middlewares/validate';
import { requireAuth, requireRole } from '../middlewares/auth';
import { getBalance, getHistory } from '../mod/ledger';
import { withdrawTokens, convertTokens } from '../mod/wallet'
import { verifySignatureEndpoint } from '../services/verify-signature';
import { getWalletInfo, creditTokens } from "../mod/wallet"
import { listExchangeRates } from "../mod/exchange"


const router = Router();

const convertSchema = z.object({
    fromToken: z.string(),
    toAsset: z.enum(["MOCK_USDT", "MOCK_ETH"]),
    amount: z.number().positive(),
});
const withdrawSchema = z.object({ conversionId: z.string() });
const verifySchema = z.object({ message: z.string(), signature: z.string() });

router.get('/tokens/balance', requireAuth, async (req, res) => {
    const balance = await getBalance(req.user!.userId as string);
    res.json({ tokenBalance: balance });
});

router.get('/tokens/history', requireAuth, async (req, res) => {
    res.json(await getHistory(req.user!.userId as string));
});

router.post('/tokens/convert', requireAuth, validateBody(convertSchema), async (req, res) => {
    try {
        const { fromToken, toAsset, amount } = req.body;
        res.json(await convertTokens(req.user!.userId as string, fromToken, toAsset, amount));
    } catch (err: any) {
        res.status(400).json({ error: err.message });
    }
});

router.post('/tokens/withdraw', requireAuth, validateBody(withdrawSchema), async (req, res) => {
    try {
        res.json(await withdrawTokens(req.user!.userId as string, req.body.conversionId));
    } catch (err: any) {
        res.status(400).json({ error: err.message });
    }
});

router.post('/web3/verify-signature', requireAuth, validateBody(verifySchema), async (req, res) => {
    try {
        res.json(await verifySignatureEndpoint(req.user!.userId as string, req.body.message, req.body.signature));
    } catch (err: any) {
        res.status(400).json({ error: err.message });
    }
});

router.get('/tokens/wallet', requireAuth, async (req, res) => {
    res.json(await getWalletInfo(req.user!.userId as string));
});

router.get('/tokens/rates', requireAuth, async (req, res) => {
    res.json(listExchangeRates());
});

router.post('/tokens/admin-credit', requireAuth, requireRole(["ADMIN"]),
    validateBody(z.object({ amount: z.number().positive() })),
    async (req, res) => {
        try {
            res.json(await creditTokens(req.user!.userId as string, req.body.amount, "SYSTEM"));
        } catch (err: any) {
            res.status(400).json({ error: err.message });
        }
    }
);

export default router;