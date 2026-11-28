import { cpSync } from 'node:fs';
import { resolve, relative } from 'node:path';
import type { Plugin } from 'vite';
import {isRuntimePublicAsset} from './audio-packaging.ts';
import type {AudioPackaging} from './audio-packaging.ts';
/** Copy only supported runtime assets; generated manifests must never be overwritten. */
export function runtimePublicAssets(packaging:AudioPackaging): Plugin {
  let root = '',
    outDir = '';
  return {
    name: 'runtime-public-assets',
    apply: 'build',
    configResolved(config) {
      root = config.publicDir;
      outDir = resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      cpSync(root, outDir, {
        recursive: true,
        filter(source) {
          return isRuntimePublicAsset(relative(root,source),packaging.mode);
        },
      });
    },
  };
}
