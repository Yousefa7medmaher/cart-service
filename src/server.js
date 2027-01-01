import 'dotenv/config';
import { connectDB } from './config/database.js';
import app from './app.js';
import { setupGracefulShutdown } from './shutdown.js';

const PORT = process.env.PORT || 3003;

await connectDB();
const server = app.listen(PORT, '0.0.0.0', () => console.log(`Cart Service running on port ${PORT}`));
setupGracefulShutdown(server);
