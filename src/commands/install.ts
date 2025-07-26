#!/usr/bin/env bun

import {
    copyFromPackageToOutput,
    readConfig,
    recreateOutputDir,
    runBun,
} from './utils';

export async function install() {
    const config = await readConfig();

    runBun(['install']);

    await recreateOutputDir(config);
    for (const [pkg, paths] of Object.entries(config.npm)) {
        for (const p of paths as string[]) {
            await copyFromPackageToOutput(config, pkg, p);
        }
    }

    console.log(`Install complete`);
}
