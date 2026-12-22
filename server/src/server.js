import { env } from './config/env.js';
import { createApp } from './app.js';
import { getActiveRecognitionMode } from './services/recognition/recognitionService.js';

const HOST = process.env.HOST || '127.0.0.1';
const app = createApp();

app.listen(env.port, HOST, () => {
  console.log(
    `[EcoScan API] Listening on http://${HOST}:${env.port} | mode=${getActiveRecognitionMode()} | storage=in-memory`
  );
});
