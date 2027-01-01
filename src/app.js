import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import cartRoutes from './routes/cart.routes.js';
import { metricsHandler, metricsMiddleware } from './metrics.js';

const app = express();
app.disable('x-powered-by');

app.use(metricsMiddleware);
app.use(cors());
app.use(express.json({ limit: '100kb' }));

// Liveness: is the process alive?
app.get('/health', (_req, res) => res.json({ status: 'OK', service: 'Cart Service' }));

// Readiness: can this pod take traffic right now?
app.get('/ready', (_req, res) => {
  const ready = mongoose.connection.readyState === 1;
  res.status(ready ? 200 : 503).json({ status: ready ? 'READY' : 'NOT_READY', service: 'Cart Service' });
});

app.get('/metrics', metricsHandler);

app.use('/api/cart', cartRoutes);

app.use((_req, res) => res.status(404).json({ success: false, message: 'Route not found' }));

// Express recognises an error handler by its four arguments. With three,
// it was treated as a normal middleware and broke every unknown URL.
app.use((err, _req, res, _next) => {
  const status = err.status || 500;
  if (status >= 500) console.error(err);
  res.status(status).json({ success: false, message: status >= 500 ? 'Something went wrong' : err.message });
});

export default app;
