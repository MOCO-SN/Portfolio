import { spawn } from 'node:child_process';
import http from 'node:http';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const electronBin = require('electron');

const DEV_URL = 'http://127.0.0.1:5174';

function waitForServer(url, timeoutMs = 20000) {
  const started = Date.now();
  return new Promise((resolve, reject) => {
    const attempt = () => {
      const req = http.get(url, (res) => {
        res.resume();
        resolve();
      });
      req.on('error', () => {
        if (Date.now() - started > timeoutMs) {
          reject(new Error('Timed out waiting for Vite dev server'));
        } else {
          setTimeout(attempt, 300);
        }
      });
    };
    attempt();
  });
}

const viteProc = spawn(
  process.platform === 'win32' ? 'npx.cmd' : 'npx',
  ['vite', '--port', '5174', '--host', '127.0.0.1'],
  { stdio: 'inherit', shell: process.platform === 'win32' }
);

try {
  await waitForServer(DEV_URL);
  const electronProc = spawn(electronBin, ['.'], {
    stdio: 'inherit',
    env: { ...process.env, VITE_DEV_SERVER_URL: DEV_URL },
  });
  electronProc.on('exit', (code) => {
    viteProc.kill();
    process.exit(code ?? 0);
  });
} catch (err) {
  console.error(err);
  viteProc.kill();
  process.exit(1);
}
