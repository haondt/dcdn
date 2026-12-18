#!/usr/bin/env bun

import { existsSync } from 'fs';
import { mkdir, rm } from 'fs/promises';
import { join, dirname } from 'path';
import {
    copyFromPackageToOutput,
    ensureOutputDirExists,
    matchStoredFiles,
    parsePackageInputAsync,
    readConfig,
    recreateOutputDir,
    runBun,
    writeConfig,
} from './utils';

export async function remove(args: string[]) {
    const config = await readConfig();

    const input = args[0];
    if (!input) {
        console.error('Usage: dcdn remove <package>@<version>/<path/to/file>');
        process.exit(1);
    }
    const { pkg, version, filePath, pkgWithVer } =
        await parsePackageInputAsync(input);

    const matched = matchStoredFiles(config.npm[pkg] ?? [], filePath);
    if (matched.length === 0) {
        console.error(`${pkg}/${filePath} not found in dcdn.json`);
        process.exit(1);
    }

    config.npm[pkg] = config.npm[pkg]!.filter((f: string) => !matched.includes(f));

    if (config.npm[pkg].length === 0) {
        delete config.npm[pkg];

        runBun(['remove', pkg]);
    }

    await recreateOutputDir(config);
    for (const [pkg, paths] of Object.entries(config.npm)) {
        for (const p of paths as string[]) {
            await copyFromPackageToOutput(config, pkg, p);
        }
    }

    await writeConfig(config);

    console.log(`Removed ${matched.length} file(s): ${matched.join(', ')}`);
}
