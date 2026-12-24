import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdirSync, writeFileSync } from 'node:fs';
import { setTimeout as wait } from 'node:timers/promises';

const PORT = 8821;
const CONFIG = '.config/wrangler.json';
const CASES = [
  { compatibility_date: '2026-12-01', compatibility_flags: [] },
  { compatibility_date: '2025-09-02', compatibility_flags: ['nodejs_compat'] },
  { compatibility_date: '2025-03-01', compatibility_flags: ['nodejs_compat'] },
];

const readWorker = async () => {
  for (let attempt = 0; attempt < 100; attempt += 1) {
    const response = await fetch(`http://127.0.0.1:${PORT}/`).catch(() => {});
    if (response?.ok) return response.json();
    await wait(300);
  }
  throw new Error('wrangler dev did not start');
};

mkdirSync('.config', { recursive: true });
const rows = [];
for (const options of CASES) {
  writeFileSync(CONFIG, JSON.stringify({ name: 'env-repro', main: '../src/index.js', vars: { GREETING: 'hello' }, ...options }));
  const wrangler = spawn('./node_modules/.bin/wrangler', ['dev', '--config', CONFIG, '--port', String(PORT), '--inspector-port', String(PORT + 100)], {
    detached: true,
    env: { ...process.env, CI: '1', WRANGLER_SEND_METRICS: 'false' },
    stdio: 'ignore',
  });
  const exited = once(wrangler, 'exit');
  const values = await readWorker();
  process.kill(-wrangler.pid, 'SIGTERM');
  await exited;
  rows.push({ ...options, compatibility_flags: options.compatibility_flags.join(', '), ...values });
}

console.table(rows);
