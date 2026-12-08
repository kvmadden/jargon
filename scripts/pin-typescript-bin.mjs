// The typescript-parser alias is TypeScript 5, for the auth-gate parser only.
// That package also ships a tsc bin. npm links bins in path order, so
// typescript-parser overwrites node_modules/.bin/tsc and the build would
// typecheck with TypeScript 5. Point tsc back at TypeScript 7.
import { rmSync, symlinkSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const bin = join(root, 'node_modules/.bin/tsc');
rmSync(bin, { force: true });
symlinkSync('../typescript/bin/tsc', bin);
