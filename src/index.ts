#!/usr/bin/env bun

import { init } from './commands/init';
import { add } from './commands/add';
import { install } from './commands/install';
import { remove } from './commands/remove';
import { update } from './commands/update';

const args = Bun.argv.slice(2);
const cmd = args[0];

switch (cmd) {
    case 'init':
        await init(args.slice(1));
        break;
    case 'add':
        await add(args.slice(1));
        break;
    case 'install':
    case 'i':
        await install();
        break;
    case 'remove':
        await remove(args.slice(1));
        break;
    case 'update':
        await update(args.slice(1));
        break;
    default:
        console.log('Usage: dcdn <init|add|install|remove|update>');
}
