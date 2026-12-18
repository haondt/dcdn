import {
    runBun,
    parsePackageInputAsync,
    readConfig,
    copyFromPackageToOutput,
    expandPackageGlob,
    writeConfig,
} from './utils';

export async function add(args: string[]) {
    const config = await readConfig();

    if (args.length === 0) {
        console.error('Usage: dcdn add <package>@<version>/<path/to/file> [<package>@<version>/<path/to/file> ...]');
        process.exit(1);
    }

    const packagesToInstall = new Set<string>();
    const filesToAdd: Array<{ pkg: string; filePath: string; input: string }> = [];

    for (const input of args) {
        const { pkg, filePath, pkgWithVer } = await parsePackageInputAsync(input);
        
        if (!config.npm[pkg]) {
            packagesToInstall.add(pkgWithVer);
        }
        
        filesToAdd.push({ pkg, filePath, input });
    }

    if (packagesToInstall.size > 0) {
        runBun(['add', ...Array.from(packagesToInstall)]);
    }

    for (const { pkg, filePath: pattern } of filesToAdd) {
        // globs are expanded now (package is installed by this point) and the
        // concrete files are what get stored in dcdn.json
        for (const filePath of await expandPackageGlob(pkg, pattern)) {
            await copyFromPackageToOutput(config, pkg, filePath);

            if (!config.npm[pkg]) {
                config.npm[pkg] = [];
            }
            if (!config.npm[pkg].includes(filePath)) {
                config.npm[pkg].push(filePath);
            }
        }
    }

    await writeConfig(config);

    console.log(`Updated dcdn.json with ${args.length} file(s): ${args.join(', ')}`);
}
