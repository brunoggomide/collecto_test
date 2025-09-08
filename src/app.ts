import express from 'express';
import dotenv from 'dotenv';
import authRoutes from './routes/auth';
import productRoutes from './routes/products';
import purchaseRoutes from './routes/purchase';
import userRoutes from './routes/user';

dotenv.config();

const app = express();
app.use(express.json());

// Public
app.use(authRoutes);

// Private
app.use(productRoutes);
app.use(purchaseRoutes);
app.use(userRoutes);

export default app;
