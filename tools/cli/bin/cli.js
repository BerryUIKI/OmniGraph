#!/usr/bin/env node
import { spawnSync } from 'node:child_process';

spawnSync('pnpm', ['r', 'affine.ts', ...process.argv.slice(2)], {
  stdio: 'inherit',
});
