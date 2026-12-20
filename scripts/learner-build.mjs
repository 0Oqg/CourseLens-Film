// Build only the released CourseLens frontend. No network, server credentials or .env files.
import {fileURLToPath, pathToFileURL} from 'node:url';
import {resolve, dirname} from 'node:path';
import {mkdir, copyFile, writeFile} from 'node:fs/promises';
const scripts = dirname(fileURLToPath(import.meta.url));
const repository = process.env.COURSELENS_SOURCE || 'E:/大三上/系统设计/CourseLens';
const frontend = resolve(repository, 'frontend');
const root = resolve(scripts, '../tmp/learner');
const {build} = await import(pathToFileURL(resolve(frontend, 'node_modules/vite/dist/node/index.js')).href);
await mkdir(root,{recursive:true});
await copyFile(resolve(scripts, 'learner-fixture.ts'), resolve(root, 'learner.ts'));
await writeFile(resolve(root,'index.html'), '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><div id="root"></div><script type="module" src="/learner.ts"></script></html>');
await build({root, configFile:false, envFile:false, publicDir:false, logLevel:'error',
  cacheDir:resolve(root, 'cache'), resolve:{alias:{'@ui':resolve(frontend,'src')}},
  esbuild:{jsx:'automatic'}, build:{outDir:'site', emptyOutDir:false, target:'esnext', minify:false}});

