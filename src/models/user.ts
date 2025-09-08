import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

export interface UserAttributes {
    id: number;
    name: string;
    email: string;
    password: string;
    balance: string;
    created_at?: Date;
    updated_at?: Date;
}
type UserCreation = Optional<UserAttributes, 'id' | 'created_at' | 'updated_at'>;

export class User extends Model<UserAttributes, UserCreation> implements UserAttributes {
    public id!: number;
    public name!: string;
    public email!: string;
    public password!: string;
    public balance!: string;
    public readonly created_at!: Date;
    public readonly updated_at!: Date;
}

User.init(
    {
        id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
        name: { type: DataTypes.STRING(120), allowNull: false },
        email: { type: DataTypes.STRING(160), allowNull: false, unique: true },
        password: { type: DataTypes.STRING(200), allowNull: false },
        balance: { type: DataTypes.DECIMAL(12, 2), allowNull: false, defaultValue: '0.00' }
    },
    {
        sequelize,
        tableName: 'users',
        modelName: 'User',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at',
        underscored: true
    }
);
