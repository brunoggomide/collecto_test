import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

export interface ProductShareAttributes {
    id: number;
    product_id: number;
    price: string;
    is_available: boolean;
    user_id?: number | null;
    created_at?: Date;
    updated_at?: Date;
}
type ProductShareCreation = Optional<ProductShareAttributes, 'id' | 'user_id' | 'created_at' | 'updated_at'>;

export class ProductShare extends Model<ProductShareAttributes, ProductShareCreation> implements ProductShareAttributes {
    public id!: number;
    public product_id!: number;
    public price!: string;
    public is_available!: boolean;
    public user_id!: number | null;
    public readonly created_at!: Date;
    public readonly updated_at!: Date;
}

ProductShare.init(
    {
        id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
        product_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
        price: { type: DataTypes.DECIMAL(12, 2), allowNull: false },
        is_available: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
        user_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true }
    },
    {
        sequelize,
        tableName: 'product_shares',
        modelName: 'ProductShare',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at',
        underscored: true
    }
);
