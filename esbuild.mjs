import * as esbuild from 'esbuild';
import { readFileSync } from 'fs';

const production = process.argv.includes('--production');
const watch = process.argv.includes('--watch');

const sharedConfig = {
  bundle: true,
  minify: production,
  sourcemap: !production,
  logLevel: 'info',
};

// Build Extension Host (Node.js / CJS)
const extensionConfig = {
  ...sharedConfig,
  entryPoints: ['src/extension.ts'],
  format: 'cjs',
  platform: 'node',
  outfile: 'dist/extension.js',
  external: ['vscode'],
  target: ['node18'],
};

// Build Webview (Browser / IIFE)
const webviewConfig = {
  ...sharedConfig,
  entryPoints: ['src/webview/main.ts'],
  format: 'iife',
  platform: 'browser',
  outfile: 'dist/webview.js',
  target: ['es2021'],
  loader: {
    '.css': 'text',
  },
  define: {
    'process.env.NODE_ENV': production ? '"production"' : '"development"',
  },
};

async function build() {
  try {
    if (watch) {
      const ctxExtension = await esbuild.context(extensionConfig);
      const ctxWebview = await esbuild.context(webviewConfig);
      await Promise.all([ctxExtension.watch(), ctxWebview.watch()]);
      console.log('👀 Watching for changes...');
    } else {
      await Promise.all([
        esbuild.build(extensionConfig),
        esbuild.build(webviewConfig),
      ]);
      console.log('✅ Build complete');
    }
  } catch (error) {
    console.error('❌ Build failed:', error);
    process.exit(1);
  }
}

build();
