import { describe, it, expect } from 'bun:test';
import { parsePackageInputAsync } from './utils';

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
