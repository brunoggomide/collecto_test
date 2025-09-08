import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

function getJwtEnvOrFail(res: Response) {
    const { JWT_SECRET, JWT_EXPIRES_IN, JWT_ISSUER, JWT_AUDIENCE } = process.env;
    if (!JWT_SECRET || !JWT_EXPIRES_IN || !JWT_ISSUER || !JWT_AUDIENCE) {
        console.error('JWT envs missing. Required: JWT_SECRET, JWT_EXPIRES_IN, JWT_ISSUER, JWT_AUDIENCE');
        res.status(500).json({ error: 'Server misconfigured' });
        return null as any;
    }
    return { JWT_SECRET, JWT_EXPIRES_IN, JWT_ISSUER, JWT_AUDIENCE };
}

function parseExpires(JWT_EXPIRES_IN: string): NonNullable<jwt.SignOptions['expiresIn']> {
    return /^\d+$/.test(String(JWT_EXPIRES_IN))
        ? Number(JWT_EXPIRES_IN)
        : (JWT_EXPIRES_IN as any);
}

export async function login(req: Request, res: Response) {
    try {
        const jwtEnv = getJwtEnvOrFail(res);
        if (!jwtEnv) return;

        const { email, password } = req.body || {};
        if (!email || !password) {
            return res.status(400).json({ error: 'email and password are required' });
        }

        const { User } = await import('../models/user');
        const user = await User.findOne({ where: { email } });
        if (!user) return res.status(401).json({ error: 'Invalid credentials' });

        const ok = await bcrypt.compare(password, user.password);
        if (!ok) return res.status(401).json({ error: 'Invalid credentials' });

        const payload: jwt.JwtPayload = { sub: String(user.id), email: user.email };
        const token = jwt.sign(payload, jwtEnv.JWT_SECRET, {
            algorithm: 'HS256',
            expiresIn: parseExpires(jwtEnv.JWT_EXPIRES_IN),
            issuer: jwtEnv.JWT_ISSUER,
            audience: jwtEnv.JWT_AUDIENCE
        });

        return res.json({
            token,
            expiresIn: jwtEnv.JWT_EXPIRES_IN,
            user: { id: user.id, name: user.name, email: user.email }
        });
    } catch {
        return res.status(500).json({ error: 'Internal error' });
    }
}

export async function register(req: Request, res: Response) {
    try {
        const jwtEnv = getJwtEnvOrFail(res);
        if (!jwtEnv) return;

        const { name, email, password } = req.body || {};
        if (!name || !email || !password) {
            return res.status(400).json({ error: 'name, email and password are required' });
        }

        const { User } = await import('../models/user');

        const exists = await User.findOne({ where: { email } });
        if (exists) return res.status(409).json({ error: 'email already in use' });

        const hash = await bcrypt.hash(password, 10);

        const user = await User.create({
            name,
            email,
            password: hash,
            balance: '0.00'
        });

        const payload: jwt.JwtPayload = { sub: String(user.id), email: user.email };
        const token = jwt.sign(payload, jwtEnv.JWT_SECRET, {
            algorithm: 'HS256',
            expiresIn: parseExpires(jwtEnv.JWT_EXPIRES_IN),
            issuer: jwtEnv.JWT_ISSUER,
            audience: jwtEnv.JWT_AUDIENCE
        });

        return res.status(201).json({
            token,
            expiresIn: jwtEnv.JWT_EXPIRES_IN,
            user: { id: user.id, name: user.name, email: user.email }
        });
    } catch {
        return res.status(500).json({ error: 'Internal error' });
    }
}
