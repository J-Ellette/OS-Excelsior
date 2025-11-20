const esbuild = require('esbuild');
const path = require('path');

async function build() {
  try {
    // Build renderer process
    await esbuild.build({
      entryPoints: ['src/renderer/renderer.ts'],
      bundle: true,
      outfile: 'dist/renderer/renderer.js',
      platform: 'browser',
      target: 'es2020',
      format: 'iife',
      external: ['electron'],
      sourcemap: true,
      logLevel: 'info'
    });

    // Build preload script
    await esbuild.build({
      entryPoints: ['src/renderer/preload.ts'],
      bundle: true,
      outfile: 'dist/renderer/preload.js',
      platform: 'node',
      target: 'node18',
      format: 'cjs',
      external: ['electron'],
      sourcemap: true,
      logLevel: 'info'
    });

    console.log('✅ Renderer build complete');
  } catch (error) {
    console.error('❌ Build failed:', error);
    process.exit(1);
  }
}

build();
