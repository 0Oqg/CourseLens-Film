// Build an isolated entry to the unmodified CourseLens React application.
// Run from any directory. The CourseLens repo and dependencies remain read-only.
import { resolve, dirname, join } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { mkdir, copyFile, writeFile } from 'node:fs/promises';
const here = dirname(fileURLToPath(import.meta.url));
const repo = process.env.FILM_COURSELENS_REPO || 'E:/大三上/系统设计/CourseLens';
const ui = resolve(repo, 'frontend');
const root = resolve(here,'../tmp/tutor/entry');
const {build} = await import(pathToFileURL(join(ui,'node_modules/vite/dist/node/index.js')));
await mkdir(root,{recursive:true});
await copyFile(join(here,'tutor-fixture.ts'),join(root,'fixture.ts'));
await writeFile(join(root,'index.html'), '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><div id="root"></div><script type="module" src="/fixture.ts"></script></html>');
await build({root,configFile:false,envFile:false,publicDir:false,logLevel:'error',
  resolve:{alias:{'@ui':resolve(ui,'src')}}, esbuild:{jsx:'automatic'},
  build:{outDir:resolve(here,'../tmp/tutor/site'),emptyOutDir:false,target:'esnext',minify:false}});
