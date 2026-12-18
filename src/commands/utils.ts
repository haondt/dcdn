import { writeFile, rm, mkdir, copyFile } from 'fs/promises';
import { dirname, join } from 'path';
import { access } from 'fs/promises';
import { existsSync, constants } from 'fs';
import { z } from 'zod';

import pacote from 'pacote';

export const pkgRegex =
    /^(?:(?:@(?<org>[^@\/]+)\/)?(?<pkg>[^@\/]+))(?:@(?<version>[^\/]+))?(?:\/(?<filePath>.+))?$/;

export async function parsePackageInputAsync(input: string) {
    const match = input.match(pkgRegex);
    if (!match?.groups) {
        console.error('Invalid format. Use: package[@version][/path/to/file]');
        process.exit(1);
    }

    let pkg = '';
    if (match.groups.org) pkg = `@${match.groups.org}/`;
    pkg = `${pkg}${match.groups.pkg}`;

    let pkgWithVer = `${pkg}`;
    if (match.groups.version)
        pkgWithVer = `${pkgWithVer}@${match.groups.version}`;

    let filePath = match.groups.filePath;
    if (!filePath) {
        const manifest = await pacote.manifest(pkgWithVer, {
            fullMetadata: true,
        });
        if (manifest.main) filePath = manifest.main;
        else {
            console.error(
                'File path was not provided and could not determine default file from manifest. Use: package[@version][/path/to/file]',
            );
            process.exit(1);
        }
    }

    return {
        pkg: pkg,
        version: match.groups.version ?? null,
        filePath: filePath,
        pkgWithVer: pkgWithVer,
    };
}

export function runBun(args: string[]) {
    console.log(`Running bun ${args.join(' ')}`);
    const result = Bun.spawnSync({
        cmd: ['bun', ...args],
        stdout: 'inherit',
        stderr: 'inherit',
    });
    if (result.exitCode !== 0) {
        console.error('bun add failed:');
        if (result.stderr) console.error(Buffer.from(result.stderr).toString());
        process.exit(1);
    }
    return result;
}

const DcdnConfigSchema = z.object({
    output: z.string(),
    npm: z.record(z.string(), z.array(z.string())),
});
export type DcdnConfig = z.infer<typeof DcdnConfigSchema>;

export async function readConfig(): Promise<DcdnConfig> {
    if (!existsSync('dcdn.json')) {
        console.error('dcdn.json not found. Run `dcdn init` first.');
        process.exit(1);
    }

    const config = JSON.parse(await Bun.file('dcdn.json').text());
    return DcdnConfigSchema.parse(config);
}

export async function tryReadConfig(): Promise<DcdnConfig | null> {
    if (!existsSync('dcdn.json')) return null;

    const config = JSON.parse(await Bun.file('dcdn.json').text());
    return DcdnConfigSchema.parse(config);
}

export function writeConfig(config: DcdnConfig): Promise<void> {
    return writeFile('dcdn.json', JSON.stringify(config, null, 2));
}

export function isGlob(filePath: string): boolean {
    return /[*?[\]{}]/.test(filePath);
}

/**
 * Expands a glob against an installed package, returning sorted package-relative
 * file paths. Non-glob paths are returned as-is.
 */
export async function expandPackageGlob(
    pkg: string,
    filePath: string,
    modulesDir = 'node_modules',
): Promise<string[]> {
    if (!isGlob(filePath)) return [filePath];

    const matches: string[] = [];
    const glob = new Bun.Glob(filePath);
    for await (const match of glob.scan({
        cwd: join(modulesDir, pkg),
        onlyFiles: true,
    })) {
        matches.push(match);
    }

    if (matches.length === 0) {
        console.error(`No files in ${pkg} match: ${filePath}`);
        process.exit(1);
    }
    return matches.sort();
}

/**
 * Returns the entries of `files` matched by `pattern`. A non-glob pattern is
 * an exact match. Used to resolve `remove` against files stored in dcdn.json.
 */
export function matchStoredFiles(files: string[], pattern: string): string[] {
    if (!isGlob(pattern)) return files.filter((f) => f === pattern);
    const glob = new Bun.Glob(pattern);
    return files.filter((f) => glob.match(f));
}

export async function copyFromPackageToOutput(
    config: DcdnConfig,
    pkg: string,
    filePath: string,
) {
    const src = join('node_modules', pkg, filePath);
    const destFile = join(config.output, pkg, filePath);

    if (!existsSync(src)) {
        console.error(`Missing file: ${src}`);
        process.exit(1);
    }
    await mkdir(dirname(destFile), { recursive: true });
    await copyFile(src, destFile);

    console.log(`Copied ${src} → ${destFile}`);
}

export async function ensureOutputDirExists(config: DcdnConfig) {
    await mkdir(config.output, { recursive: true });
}

export async function recreateOutputDir(config: DcdnConfig) {
    await rm(config.output, { recursive: true, force: true });
    await mkdir(config.output, { recursive: true });
}
