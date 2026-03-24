import { createApp } from './src/app.js';
import { env } from './src/config/env.js';
import { ensureAdminSeed } from './src/services/admin.service.js';

const app = createApp();

await ensureAdminSeed();

app.listen(env.port, () => {
  console.log(`API rodando na porta ${env.port}`);
});
