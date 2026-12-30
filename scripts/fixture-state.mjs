import { readFileSync, rmSync, writeFileSync } from 'node:fs'

const mode = process.argv[2]
const packageJsonPath = new URL('../fixtures/package.json', import.meta.url)
const pkg = JSON.parse(readFileSync(packageJsonPath, 'utf8'))

// Nub writes these fields when it installs; they must not leak into the fixture.
delete pkg.devEngines
delete pkg.packageManager

if (mode === 'base' || mode === 'berry') {
  pkg.dependencies = { 'is-number': '7.0.0' }
} else if (mode === 'dirty') {
  pkg.dependencies = { 'is-number': '7.0.0', isarray: '2.0.5' }
} else {
  console.error(`Unknown mode: ${mode}. Expected "base", "berry", or "dirty".`)
  process.exit(1)
}

writeFileSync(packageJsonPath, `${JSON.stringify(pkg, null, 2)}\n`)
rmSync(new URL('../fixtures/node_modules', import.meta.url), { recursive: true, force: true })

if (mode === 'base' || mode === 'berry') {
  for (const file of [
    'package-lock.json',
    'pnpm-lock.yaml',
    'yarn.lock',
    'bun.lock',
    'bun.lockb',
    'aube-lock.yaml',
    'nub.lock',
    '.pnp.cjs',
    '.pnp.loader.mjs',
  ]) {
    rmSync(new URL(`../fixtures/${file}`, import.meta.url), { force: true })
  }
  rmSync(new URL('../fixtures/.yarn', import.meta.url), { recursive: true, force: true })
}

// Yarn Berry needs a lockfile to stop walking up to the repository root.
if (mode === 'berry') {
  writeFileSync(new URL('../fixtures/yarn.lock', import.meta.url), '')
}
