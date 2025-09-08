import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export function ensureAuth(req: Request, res: Response, next: NextFunction) {
    const {
        JWT_SECRET,
        JWT_ISSUER,
        JWT_AUDIENCE
    } = process.env;

    if (!JWT_SECRET || !JWT_ISSUER || !JWT_AUDIENCE) {
        console.error('JWT envs missing. Required: JWT_SECRET, JWT_ISSUER, JWT_AUDIENCE');
        return res.status(500).json({ error: 'Server misconfigured' });
    }

    try {
        const header = req.headers.authorization;
        if (!header || !header.startsWith('Bearer ')) {
            return res.status(401).json({ error: 'Missing or invalid Authorization header' });
        }

        const token = header.slice('Bearer '.length);

        const decoded = jwt.verify(token, JWT_SECRET, {
            issuer: JWT_ISSUER,
            audience: JWT_AUDIENCE
        }) as jwt.JwtPayload;

        const sub = decoded.sub;
        const email = decoded.email as string | undefined;

        if (!sub || typeof sub !== 'string') {
            return res.status(401).json({ error: 'Invalid token payload' });
        }

        req.user = { id: Number(sub), email: email ?? '' };
        return next();
    } catch (err: any) {
        if (err.name === 'TokenExpiredError') {
            return res.status(401).json({ error: 'Token expired' });
        }
        return res.status(401).json({ error: 'Unauthorized' });
    }
}

export function requireSelfParam(paramName: string) {
    return (req: Request, res: Response, next: NextFunction) => {
        const paramVal = Number(req.params[paramName]);
        if (!req.user || !Number.isFinite(paramVal) || req.user.id !== paramVal) {
            return res.status(403).json({ error: 'Forbidden' });
        }
        return next();
    };
}
