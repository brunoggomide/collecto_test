import app from './app';
import { testConnection } from './config/database';
import { connectRedis } from './cache/redis';

const PORT = Number(process.env.PORT || 3000);

async function bootstrap() {
    await testConnection();
    await connectRedis();

    app.listen(PORT, () => {
        console.log(`🚀 Server running on http://localhost:${PORT}`);
    });
}

bootstrap();
