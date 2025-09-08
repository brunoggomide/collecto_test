import { Sequelize } from 'sequelize';
import dotenv from 'dotenv';

dotenv.config();

const {
    DB_HOST = '127.0.0.1',
    DB_PORT = '3306',
    DB_NAME = 'collecto_db',
    DB_USER = 'root',
    DB_PASS = '130523',
    DB_DIALECT = 'mysql'
} = process.env;

export const sequelize = new Sequelize(DB_NAME, DB_USER, DB_PASS, {
    host: DB_HOST,
    port: Number(DB_PORT),
    dialect: DB_DIALECT as any,
    logging: false
});

export async function testConnection(): Promise<void> {
    try {
        await sequelize.authenticate();
        console.log('✅ Database connection established');
    } catch (err) {
        console.error('❌ Unable to connect to the database:', err);
        process.exit(1);
    }
}
