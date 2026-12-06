import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { stripTypeScriptTypes } from 'node:module';

const source = new URL('../src/', import.meta.url);
const output = new URL('../app/', import.meta.url);
await mkdir(output, { recursive: true });
for (const name of await readdir(source)) {
  if (!/\.(ts|html|css)$/.test(name)) continue;
  const text = await readFile(new URL(name, source), 'utf8');
  const isTypeScript = name.endsWith('.ts');
  const target = new URL(isTypeScript ? name.replace(/\.ts$/, '.js') : name, output);
  await writeFile(target, isTypeScript ? stripTypeScriptTypes(text) : text);
}
console.log('SmartPool web app built in app/.');
