import {
    runBun,
    parsePackageInputAsync,
    readConfig,
    copyFromPackageToOutput,
    writeConfig,
} from './utils';


export async function add(args: string[]) {
    const config = await readConfig();

    const input = args[0];
    if (!input) {
        console.error('Usage: dcdn add <package>@<version>/<path/to/file>');
        process.exit(1);
    }
    const { pkg, filePath, pkgWithVer } = await parsePackageInputAsync(input);


    if (!config.npm[pkg]) {
        runBun(['add', pkgWithVer]);
    }

    await copyFromPackageToOutput(config, pkg, filePath);

    if (!config.npm[pkg]) {
        config.npm[pkg] = [];
    }
    if (!config.npm[pkg].includes(filePath)) {
        config.npm[pkg].push(filePath);
    }

    await writeConfig(config);

    console.log(`Updated dcdn.json with ${input}`);
}
