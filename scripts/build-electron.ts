import * as esbuild from 'esbuild';
import path from 'path';
import fs from 'fs';

const isWatch = process.argv.includes('--watch');

const common: esbuild.BuildOptions = {
    bundle: true,
    platform: 'node',
    external: ['electron'],
    sourcemap: true,
    minify: false,
};

async function build() {
    const mainCtx = await esbuild.context({
        ...common,
        entryPoints: [path.join(__dirname, '../src/main/main.ts')],
        outfile: path.join(__dirname, '../dist/main/main.cjs'),
    });

    const preloadCtx = await esbuild.context({
        ...common,
        entryPoints: [path.join(__dirname, '../src/preload/preload.ts')],
        outfile: path.join(__dirname, '../dist/preload/preload.cjs'),
    });

    if (isWatch) {
        await mainCtx.watch();
        await preloadCtx.watch();
        console.log('Watching for changes...');
    } else {
        await mainCtx.rebuild();
        await preloadCtx.rebuild();
        await mainCtx.dispose();
        await preloadCtx.dispose();
        console.log('Build complete');
    }
}

build().catch(err => {
    console.error(err);
    process.exit(1);
});
