import { Request, Response } from 'express';
import { QueryTypes } from 'sequelize';
import { sequelize } from '../models';
import { redisGet, redisSetEx, userCollectionKey } from '../cache/redis';

const COLLECTION_TTL_SECONDS = 60; // cache de 1 minuto

export async function getUserCollection(req: Request, res: Response) {
    if (!req.user?.id) {
        return res.status(401).json({ error: 'Unauthorized' });
    }
    const userId = req.user.id;
    const key = userCollectionKey(userId);

    try {
        // 1) Tenta cache
        const cached = await redisGet(key);
        if (cached) {
            return res.json(JSON.parse(cached));
        }

        // 2) Busca do DB (agregado por produto)
        const sql = `
      SELECT
        p.id,
        p.name,
        p.description,
        p.share_price,
        COUNT(ps.id) as owned_shares
      FROM product_shares ps
      INNER JOIN products p ON p.id = ps.product_id
      WHERE ps.user_id = ? AND ps.is_available = 0
      GROUP BY p.id, p.name, p.description, p.share_price
      ORDER BY p.id ASC
    `;

        const rows = await sequelize.query(sql, {
            replacements: [userId],
            type: QueryTypes.SELECT
        }) as Array<{
            id: number;
            name: string;
            description: string | null;
            share_price: string;
            owned_shares: string | number;
        }>;

        const items = rows.map(r => ({
            productId: r.id,
            name: r.name,
            description: r.description,
            sharePrice: r.share_price,
            ownedShares: Number(r.owned_shares),
            ownedValue: (Number(r.owned_shares) * Number(r.share_price)).toFixed(2)
        }));

        const totalShares = items.reduce((acc, it) => acc + it.ownedShares, 0);
        const totalValue = items.reduce((acc, it) => acc + Number(it.ownedValue), 0);

        const payload = {
            userId,
            items,
            totals: {
                shares: totalShares,
                value: totalValue.toFixed(2)
            }
        };

        // 3) Grava no cache
        await redisSetEx(key, COLLECTION_TTL_SECONDS, JSON.stringify(payload));

        return res.json(payload);
    } catch {
        return res.status(500).json({ error: 'Internal error' });
    }
}
