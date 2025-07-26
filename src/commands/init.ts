#!/usr/bin/env bun

import { writeFile, mkdir } from 'fs/promises';
import { existsSync } from 'fs';
import {
    type DcdnConfig,
    ensureOutputDirExists,
    runBun,
    tryReadConfig,
    writeConfig,
} from './utils';
import { rm } from 'fs/promises';

export function promptForOutputDir() {
    return prompt('Output directory?', 'static/vendor') ?? 'static/vendor';
}

export async function init(args: string[]) {
    let config = await tryReadConfig();
    if (config) {
        console.log(`\ndcdn.json already exists with output: ${config.output}`);
        const update = prompt(
            'Update the output directory? (y/N)',
            'n',
        )?.toLowerCase();
        if (update !== 'y') {
            console.log('Aborted.\n');
            process.exit(0);
        }

        const outputDir = args[0] ?? promptForOutputDir();
        config.output = outputDir;
        await ensureOutputDirExists(config);
        await writeConfig(config);

        console.log(`Updated dcdn.json with output: ${outputDir}\n`);
        process.exit(0);
    }

    const outputDir = args[0] ?? promptForOutputDir();
    config = {
        output: outputDir,
        npm: {},
    };

    if (!existsSync('.gitignore')) {
        await writeFile(
            '.gitignore',
            `# dcdn defaults
node_modules
${outputDir}
`,
        );
    }

    const hadTsconfig = existsSync('tsconfig.json');
    runBun(['init', '-y', '-m']);
    if (!hadTsconfig) await rm('tsconfig.json');

    await ensureOutputDirExists(config);
    await writeConfig(config);

    console.log(`Initialized dcdn.json with output: ${outputDir}\n`);
}
