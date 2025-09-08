import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

export interface TransactionAttributes {
    id: number;
    user_id: number;
    product_id: number;
    quantity: number;
    price_per_share: string;
    total_price: string;
    created_at?: Date;
    updated_at?: Date;
}
type TransactionCreation = Optional<TransactionAttributes, 'id' | 'created_at' | 'updated_at'>;

export class Transaction extends Model<TransactionAttributes, TransactionCreation> implements TransactionAttributes {
    public id!: number;
    public user_id!: number;
    public product_id!: number;
    public quantity!: number;
    public price_per_share!: string;
    public total_price!: string;
    public readonly created_at!: Date;
    public readonly updated_at!: Date;
}

Transaction.init(
    {
        id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
        user_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
        product_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
        quantity: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
        price_per_share: { type: DataTypes.DECIMAL(12, 2), allowNull: false },
        total_price: { type: DataTypes.DECIMAL(14, 2), allowNull: false }
    },
    {
        sequelize,
        tableName: 'transactions',
        modelName: 'Transaction',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at',
        underscored: true
    }
);
