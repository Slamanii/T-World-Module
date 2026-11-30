import { config } from "../config/config";
import { Request, Response, NextFunction } from 'express'
import { verifyAccessToken } from '../utils/jwt'

//ensuring all api calls from the client hold, access tokens in its header
export function requireAuth(req: Request, res: Response, next: NextFunction) {
    const authHeader = req.headers.authorization

    if(!authHeader || !authHeader.startsWith('Bearer ')) {
        console.error('[requireAuth]', req.method, req.originalUrl, 'no Authroization header')
         res.status(401).json({ error: 'unauthorized' })
         return;
    }

    const token = authHeader.split(' ')[1]

    try {
        const decode = verifyAccessToken(token, config.JWT_SECRET)
        
        req.user = decode as any
        next()
    } catch(err: any) {
        console.error('[requireAuth', req.method, req.originalUrl, 'token verify failed:', err.message)
         res.status(401).json({ error: 'Invalid token' })
         return
    }
}

//validating request against the users assigned role
export function requireRole(roles: string[]) {
    return (req: Request, res: Response, next: NextFunction) => {
        const userRole = req.user?.role as string | undefined;
        const hasRole = userRole ? roles.includes(userRole) : false
        if(!hasRole) {
             res.status(403).json({ error: 'This user is unknown' })
             return;
        }
            next();
   };
}
