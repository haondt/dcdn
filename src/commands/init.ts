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
index.ts
README.md
tsconfig.json
${outputDir}
`,
        );
    }

    runBun(['init', '-y']);

    await ensureOutputDirExists(config);
    await writeConfig(config);

    console.log(`Initialized dcdn.json with output: ${outputDir}\n`);
}
