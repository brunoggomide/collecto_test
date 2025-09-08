import { Request, Response } from 'express';
import { sequelize } from '../models';
import { Product } from '../models/product';
import { ProductShare } from '../models/productShare';
import { Transaction as PurchaseTx } from '../models/transaction';
import { User } from '../models/user';
import { redisDel, userCollectionKey } from '../cache/redis';

type PurchaseResponse = { status: number; body: any };

export async function purchase(req: Request, res: Response) {
    if (!req.user?.id) {
        return res.status(401).json({ error: 'Unauthorized' });
    }

    const { productId, quantity } = req.body || {};
    const userId = req.user.id;

    if (!productId || !Number.isFinite(Number(productId))) {
        return res.status(400).json({ error: 'productId is required and must be a number' });
    }
    if (!quantity || !Number.isInteger(Number(quantity)) || Number(quantity) <= 0) {
        return res.status(400).json({ error: 'quantity must be a positive integer' });
    }

    const reqQty = Number(quantity);
    const pid = Number(productId);

    try {
        const result = await sequelize.transaction<PurchaseResponse>(async (t) => {
            const product = await Product.findByPk(pid, {
                transaction: t,
                lock: t.LOCK.UPDATE
            });
            if (!product) {
                return { status: 404, body: { error: 'Product not found' } };
            }

            const [rows] = await sequelize.query(
                `
          SELECT id, price
          FROM product_shares
          WHERE product_id = ? AND is_available = 1
          ORDER BY id ASC
          LIMIT ?
          FOR UPDATE
        `,
                { replacements: [pid, reqQty], transaction: t }
            );

            const selected = rows as Array<{ id: number; price: string }>;
            const gotQty = selected.length;

            if (gotQty === 0) {
                return { status: 409, body: { error: 'No shares available' } };
            }

            const totalPriceNum = selected.reduce((acc, r) => acc + Number(r.price), 0);
            const totalPriceStr = totalPriceNum.toFixed(2);
            const isPartial = gotQty < reqQty;

            const user = await User.findByPk(userId, { transaction: t, lock: t.LOCK.UPDATE });
            if (!user) {
                return { status: 401, body: { error: 'Unauthorized' } };
            }

            const currentBalance = Number(user.balance);
            if (currentBalance < totalPriceNum) {
                return { status: 400, body: { error: 'Insufficient balance' } };
            }

            const ids = selected.map((r) => r.id);
            await ProductShare.update(
                { is_available: false, user_id: userId },
                { where: { id: ids }, transaction: t }
            );

            const newBalance = (currentBalance - totalPriceNum).toFixed(2);
            user.balance = newBalance as any;
            await user.save({ transaction: t });

            await PurchaseTx.create(
                {
                    user_id: userId,
                    product_id: pid,
                    quantity: gotQty,
                    price_per_share: product.share_price,
                    total_price: totalPriceStr
                },
                { transaction: t }
            );

            return {
                status: isPartial ? 206 : 201,
                body: {
                    productId: pid,
                    requested: reqQty,
                    purchased: gotQty,
                    partial: isPartial,
                    totalPaid: totalPriceStr,
                    balance: newBalance,
                    shareIds: ids
                }
            };
        });

        if (result.status === 201 || result.status === 206) {
            await redisDel(userCollectionKey(req.user!.id));
        }

        return res.status(result.status).json(result.body);
    } catch {
        return res.status(500).json({ error: 'Internal error' });
    }
}
