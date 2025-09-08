import { Request, Response } from 'express';
import { QueryTypes } from 'sequelize';
import { sequelize } from '../models';

export async function listProducts(_req: Request, res: Response) {
    try {
        const sql = `
      SELECT
        p.id,
        p.name,
        p.description,
        p.total_value,
        p.total_shares,
        p.share_price,
        COALESCE(SUM(CASE WHEN ps.is_available = 1 THEN 1 ELSE 0 END), 0) AS available_shares,
        COALESCE(SUM(CASE WHEN ps.is_available = 0 THEN 1 ELSE 0 END), 0) AS sold_shares
      FROM products p
      LEFT JOIN product_shares ps ON ps.product_id = p.id
      GROUP BY
        p.id, p.name, p.description, p.total_value, p.total_shares, p.share_price
      ORDER BY p.id ASC
    `;
        const rows = await sequelize.query(sql, { type: QueryTypes.SELECT });
        return res.json(rows);
    } catch {
        return res.status(500).json({ error: 'Internal error' });
    }
}
