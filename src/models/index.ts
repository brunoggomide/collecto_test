import { sequelize } from '../config/database';
import { User } from './user';
import { Product } from './product';
import { ProductShare } from './productShare';
import { Transaction } from './transaction';

// Associations
User.hasMany(ProductShare, { foreignKey: 'user_id', as: 'shares' });
ProductShare.belongsTo(User, { foreignKey: 'user_id', as: 'owner' });

Product.hasMany(ProductShare, { foreignKey: 'product_id', as: 'shares' });
ProductShare.belongsTo(Product, { foreignKey: 'product_id', as: 'product' });

User.hasMany(Transaction, { foreignKey: 'user_id', as: 'transactions' });
Transaction.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

Product.hasMany(Transaction, { foreignKey: 'product_id', as: 'transactions' });
Transaction.belongsTo(Product, { foreignKey: 'product_id', as: 'product' });

export {
    sequelize,
    User,
    Product,
    ProductShare,
    Transaction
};
