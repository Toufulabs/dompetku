import { readFileSync } from 'node:fs';
import { spawn } from 'node:child_process';

const [envFile, command, ...args] = process.argv.slice(2);
if (!envFile || !command) {
  console.error('Pemakaian: node scripts/with-env.mjs <file-env> <perintah> [arg...]');
  process.exit(1);
}

let content;
try {
  content = readFileSync(envFile, 'utf8');
} catch {
  console.error(`File env tidak ditemukan: ${envFile}`);
  process.exit(1);
}

const parsed = {};
for (const rawLine of content.split(/\r?\n/)) {
  const line = rawLine.trim();
  if (!line || line.startsWith('#')) continue;
  const cleaned = line.startsWith('export ') ? line.slice(7).trim() : line;
  const separator = cleaned.indexOf('=');
  if (separator === -1) continue;
  const key = cleaned.slice(0, separator).trim();
  let value = cleaned.slice(separator + 1).trim();
  if (
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"))
  ) {
    value = value.slice(1, -1);
  }
  parsed[key] = value;
}

const child = spawn(command, args, {
  stdio: 'inherit',
  env: { ...process.env, ...parsed },
});
child.on('exit', (code, signal) => {
  if (signal) process.kill(process.pid, signal);
  else process.exit(code ?? 1);
});
