#!/usr/bin/env bun

import { existsSync } from 'fs';
import { mkdir, rm, copyFile } from 'fs/promises';
import { dirname, join } from 'path';
import {
    copyFromPackageToOutput,
    parsePackageInputAsync,
    readConfig,
    recreateOutputDir,
    runBun,
} from './utils';

export async function update(args: string[]) {
    const config = await readConfig();

    if (args.length > 0 && args[0]) {
        const { pkgWithVer } = await parsePackageInputAsync(args[0]);
        runBun(['update', pkgWithVer]);
    } else {
        runBun(['update']);
    }

    await recreateOutputDir(config);
    for (const [pkg, paths] of Object.entries(config.npm)) {
        for (const p of paths as string[]) {
            await copyFromPackageToOutput(config, pkg, p);
        }
    }
    console.log('Update complete.');
}
