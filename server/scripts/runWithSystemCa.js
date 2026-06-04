const { spawn } = require('child_process');
const path = require('path');

const nodeArgs = ['--use-system-ca', ...process.argv.slice(2)];
const child = spawn(process.execPath, nodeArgs, {
  stdio: 'inherit',
  env: process.env,
  cwd: path.join(__dirname, '..'),
});

child.on('exit', (code) => process.exit(code ?? 1));
