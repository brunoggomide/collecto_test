import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

export interface ProductAttributes {
    id: number;
    name: string;
    description?: string | null;
    total_value: string;
    total_shares: number;
    share_price: string;
    created_at?: Date;
    updated_at?: Date;
}
type ProductCreation = Optional<ProductAttributes, 'id' | 'description' | 'created_at' | 'updated_at'>;

export class Product extends Model<ProductAttributes, ProductCreation> implements ProductAttributes {
    public id!: number;
    public name!: string;
    public description!: string | null;
    public total_value!: string;
    public total_shares!: number;
    public share_price!: string;
    public readonly created_at!: Date;
    public readonly updated_at!: Date;
}

Product.init(
    {
        id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
        name: { type: DataTypes.STRING(160), allowNull: false },
        description: { type: DataTypes.TEXT, allowNull: true },
        total_value: { type: DataTypes.DECIMAL(14, 2), allowNull: false, defaultValue: '0.00' },
        total_shares: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
        share_price: { type: DataTypes.DECIMAL(12, 2), allowNull: false }
    },
    {
        sequelize,
        tableName: 'products',
        modelName: 'Product',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at',
        underscored: true
    }
);
