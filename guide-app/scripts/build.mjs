// ガイドサイトを組み立てて、リポジトリ直下の index.html と static/ に書き出す。
// 直下には notebook/ など別のものもあるので、消すのは static/ だけにする。
import {rm} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {build} from 'vite';

const root = fileURLToPath(new URL('..', import.meta.url));
await rm(new URL('../../static', import.meta.url), {recursive: true, force: true});
await build({root, configFile: fileURLToPath(new URL('../vite.config.ts', import.meta.url))});
