// Copies the site's shared css/ and images/ (project root) into frontend/public so the Angular app
// serves exactly the same look as the original static site. The root folders stay the single source;
// the copies in public/ are generated and git-ignored. Runs automatically before `npm start` / `npm run build`.
import { cpSync, existsSync, rmSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const frontend = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const root = resolve(frontend, '..');

for (const dir of ['css', 'images']) {
  const from = join(root, dir);
  const to = join(frontend, 'public', dir);
  if (!existsSync(from)) {
    console.error(`sync-site-assets: missing ${from}`);
    process.exit(1);
  }
  rmSync(to, { recursive: true, force: true });
  cpSync(from, to, { recursive: true });
  console.log(`sync-site-assets: ${dir}/ -> public/${dir}/`);
}
