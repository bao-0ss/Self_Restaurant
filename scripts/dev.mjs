import { spawn } from 'node:child_process';
import { createConnection } from 'node:net';
import { request } from 'node:http';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const frontendDir = resolve(root, 'frontend');
const backendProject = resolve(root, 'backend', 'backend', 'backend.csproj');
const apiUrl = 'http://localhost:5119';
const healthUrl = `${apiUrl}/health`;
const children = new Set();
let shuttingDown = false;

function command(name, args, options = {}) {
  const child = spawn(name, args, {
    cwd: options.cwd ?? root,
    stdio: 'inherit',
    shell: options.shell ?? false,
    env: { ...process.env, ...options.env }
  });
  children.add(child);
  child.once('exit', (code, signal) => {
    children.delete(child);
    if (!shuttingDown && code && code !== 0) {
      console.error(`[dev] Process exited with code ${code}${signal ? ` (${signal})` : ''}.`);
      shutdown(code);
    }
  });
  return child;
}

function shutdown(code = 0) {
  if (shuttingDown) return;
  shuttingDown = true;
  for (const child of children) child.kill('SIGTERM');
  setTimeout(() => process.exit(code), 300);
}

function waitForTcp(host, port, timeoutMs = 10000) {
  const started = Date.now();
  return new Promise((resolvePromise, reject) => {
    const check = () => {
      const socket = createConnection({ host, port });
      const retry = () => {
        socket.destroy();
        if (Date.now() - started >= timeoutMs) reject(new Error(`Timeout waiting for ${host}:${port}`));
        else setTimeout(check, 2000);
      };
      socket.once('connect', () => socket.end(() => resolvePromise()));
      socket.once('error', retry);
      socket.setTimeout(3000, retry);
    };
    check();
  });
}

function waitForHealth(timeoutMs = 120000) {
  const started = Date.now();
  return new Promise((resolvePromise, reject) => {
    const check = () => {
      const req = request(healthUrl, { timeout: 3000 }, (response) => {
        response.resume();
        if (response.statusCode >= 200 && response.statusCode < 300) return resolvePromise();
        retry();
      });
      req.on('error', retry);
      req.on('timeout', () => req.destroy());
      req.end();
    };
    const retry = () => {
      if (Date.now() - started >= timeoutMs) reject(new Error(`Timeout waiting for ${healthUrl}`));
      else setTimeout(check, 2000);
    };
    check();
  });
}

async function main() {
  if (!existsSync(backendProject)) throw new Error('Project files are missing.');

  // Đọc .env ở gốc dự án (nếu có) để lấy mật khẩu, không hard-code trong mã nguồn.
  const envPath = resolve(root, '.env');
  if (existsSync(envPath)) {
    for (const line of readFileSync(envPath, 'utf8').split(/\r?\n/)) {
      const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
      if (match && process.env[match[1]] === undefined) process.env[match[1]] = match[2].replace(/^['"]|['"]$/g, '');
    }
  }
  const saPassword = process.env.MSSQL_SA_PASSWORD;
  const jwtKey = process.env.JWT_KEY;
  if (!saPassword) throw new Error('MSSQL_SA_PASSWORD is not set. Copy .env.example to .env and set MSSQL_SA_PASSWORD and JWT_KEY.');
  if (!jwtKey) throw new Error('JWT_KEY is not set. Copy .env.example to .env and set MSSQL_SA_PASSWORD and JWT_KEY.');

  console.log('[dev] Docker is not used for demo mode.');
  console.log('[dev] Checking SQL Server at localhost:1433...');
  await waitForTcp('127.0.0.1', 1433).catch(() => {
    throw new Error('SQL Server is not available at localhost:1433. Start SQL Server locally, then run npm run dev again.');
  });

  console.log('[dev] Starting backend watch...');
  command(process.platform === 'win32' ? 'dotnet.exe' : 'dotnet', [
    'watch', '--project', backendProject, '--urls', apiUrl
  ], {
    env: {
      ASPNETCORE_ENVIRONMENT: 'Development',
      ASPNETCORE_URLS: apiUrl,
      ConnectionStrings__DefaultConnection: `Server=localhost,1433;Database=SelfRestaurant;User Id=sa;Password=${saPassword};TrustServerCertificate=True;MultipleActiveResultSets=True;`,
      Jwt__Key: jwtKey
    }
  });

  console.log('[dev] Waiting for backend health...');
  await waitForHealth();

  console.log('[dev] Starting frontend dev server...');
  command(process.platform === 'win32' ? 'npm.cmd' : 'npm', ['run', 'dev', '--', '--host', '127.0.0.1'], {
    cwd: frontendDir,
    shell: process.platform === 'win32',
    env: { PUBLIC_API_BASE_URL: apiUrl }
  });

  console.log('[dev] Frontend: http://127.0.0.1:5173/index');
  console.log('[dev] Press Ctrl+C to stop the development processes.');
}

process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));

main().catch((error) => {
  console.error(`[dev] ${error.message}`);
  shutdown(1);
});
