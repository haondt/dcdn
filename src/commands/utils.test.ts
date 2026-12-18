import { describe, it, expect } from 'bun:test';
import { mkdtempSync, mkdirSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { parsePackageInputAsync, expandPackageGlob, isGlob, matchStoredFiles } from './utils';

describe('parsePackageInput', () => {
    it('parses scoped package with version', async () => {
        const input = '@org/pkg@1.2.3/dist/main.js';
        const result = await parsePackageInputAsync(input);
        expect(result).toEqual({
            pkg: '@org/pkg',
            version: '1.2.3',
            filePath: 'dist/main.js',
            pkgWithVer: '@org/pkg@1.2.3',
        });
    });

    it('parses package without version', async () => {
        const input = 'lodash/lodash.min.js';
        const result = await parsePackageInputAsync(input);
        expect(result).toEqual({
            pkg: 'lodash',
            version: null,
            filePath: 'lodash.min.js',
            pkgWithVer: 'lodash',
        });
    });

    it('parses package without version 2', async () => {
        const input = 'bulma/css/bulma.css';
        const result = await parsePackageInputAsync(input);
        expect(result).toEqual({
            pkg: 'bulma',
            version: null,
            filePath: 'css/bulma.css',
            pkgWithVer: 'bulma',
        });
    });

    it('parses package without version but with org', async () => {
        const input = '@org/bulma/css/bulma.css';
        const result = await parsePackageInputAsync(input);
        expect(result).toEqual({
            pkg: '@org/bulma',
            version: null,
            filePath: 'css/bulma.css',
            pkgWithVer: '@org/bulma',
        });
    });

    it('idk another test', async () => {
        const input = 'bulma@latest/css/bulma.css';
        const result = await parsePackageInputAsync(input);
        expect(result).toEqual({
            pkg: 'bulma',
            version: 'latest',
            filePath: 'css/bulma.css',
            pkgWithVer: 'bulma@latest',
        });
    });

    it('another test again', async () => {
        const input = '@org/bulma@latest/css/bulma.css';
        const result = await parsePackageInputAsync(input);
        expect(result).toEqual({
            pkg: '@org/bulma',
            version: 'latest',
            filePath: 'css/bulma.css',
            pkgWithVer: '@org/bulma@latest',
        });
    });

    it('returns null for invalid input', async () => {
        expect(await parsePackageInputAsync('@@@@@yes@@@@')).toBeNull();
    });
});

describe('expandPackageGlob', () => {
    const modules = mkdtempSync(join(tmpdir(), 'dcdn-'));
    mkdirSync(join(modules, 'pkg', 'css', 'sub'), { recursive: true });
    for (const f of ['css/b.css', 'css/a.css', 'css/a.js', 'css/sub/c.css'])
        writeFileSync(join(modules, 'pkg', f), '');

    it('detects globs', () => {
        expect(isGlob('css/*.css')).toBe(true);
        expect(isGlob('css/a.css')).toBe(false);
    });

    it('returns literal paths untouched', async () => {
        expect(await expandPackageGlob('pkg', 'css/a.css', modules)).toEqual([
            'css/a.css',
        ]);
    });

    it('expands a single-level glob, sorted', async () => {
        expect(await expandPackageGlob('pkg', 'css/*.css', modules)).toEqual([
            'css/a.css',
            'css/b.css',
        ]);
    });

    it('expands recursive globs', async () => {
        expect(await expandPackageGlob('pkg', 'css/**/*.css', modules)).toEqual(
            ['css/a.css', 'css/b.css', 'css/sub/c.css'],
        );
    });
});

describe('matchStoredFiles', () => {
    const files = ['css/a.css', 'css/b.css', 'css/sub/c.css', 'js/a.js'];

    it('matches exact paths', () => {
        expect(matchStoredFiles(files, 'js/a.js')).toEqual(['js/a.js']);
    });

    it('matches globs against stored files', () => {
        expect(matchStoredFiles(files, 'css/*.css')).toEqual([
            'css/a.css',
            'css/b.css',
        ]);
        expect(matchStoredFiles(files, 'css/**/*.css')).toEqual([
            'css/a.css',
            'css/b.css',
            'css/sub/c.css',
        ]);
    });

    it('returns nothing when there is no match', () => {
        expect(matchStoredFiles(files, 'css/*.map')).toEqual([]);
    });
});
