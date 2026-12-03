// Run checkout-local lint tools from the repository root, independent of the caller's cwd.
import { spawnSync } from 'node:child_process';
import { delimiter, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const tools = fileURLToPath(new URL('.', import.meta.url));
const root = resolve(tools, '../..');
const args = process.argv.slice(2);
const compiler = args[0] === '--compiler';
if (compiler) {
  args.shift();
}
const result = spawnSync(process.execPath, [
  resolve(tools, compiler ? 'node_modules/tsrs/bin/tsrs' : 'node_modules/oxlint/bin/oxlint'),
  ...(compiler ? ['--project', resolve(root, 'tsconfig.json')] : ['--config', resolve(tools, 'oxlint.config.ts'), '--ignore-pattern', 'orchestrator/vendor/smol-toml/**']),
  ...(args.length ? args : compiler ? [] : ['.']),
], {
  cwd: root,
  env: { ...process.env, PATH: `${resolve(tools, 'node_modules/.bin')}${delimiter}${process.env.PATH ?? ''}` },
  stdio: 'inherit',
});
if (result.error) {
  throw result.error;
}
process.exit(result.status ?? 1);
