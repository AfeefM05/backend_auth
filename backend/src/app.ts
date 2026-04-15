import express from 'express';
import cors from 'cors';
import swaggerUi from 'swagger-ui-express';
import YAML from 'yamljs';
import path from 'path';
import authRoutes from './routes/authRoutes';
import taskRoutes from './routes/taskRoutes';
import { errorHandler } from './middleware/errorMiddleware';

export const createApp = () => {
    const app = express();

    app.use(cors());
    app.use(express.json());

    const swaggerDocument = YAML.load(path.join(__dirname, '../swagger.yaml'));
    app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

    app.use('/api/v1/auth', authRoutes);
    app.use('/api/v1/tasks', taskRoutes);

    app.get('/', (_req, res) => {
        res.json({ success: true, message: 'TaskFlow API is running' });
    });

    app.use(errorHandler);

    return app;
};
