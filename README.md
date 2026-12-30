# Install Deps Before Run

[![License][license-src]][license-href]

A zero-dependency script that installs dependencies before running a script, for NPM, Yarn Classic, Yarn Berry, PNPM, Aube, Nub, and Bun.

It detects the active package manager from the npm lifecycle environment and runs that manager's install command with dependency scripts disabled. For pnpm and aube, it skips its own install when the effective `verifyDepsBeforeRun` is `install` (explicit or the default).

> [!Caution]
>
> Due to the increasing number of NPM supply chain attacks, please exercise caution when using this script in production environments!

## Background

As we all know, using the same package manager across a team is important to ensure
everyone has the same development environment.

However, sometimes we have to tolerate other members who have different opinions
on package managers. In such cases, the only thing we can do is work hard
to keep the development environment consistent.

PNPM has a nice feature called "install deps before run" (`verify-deps-before-run=install`), which installs
missing dependencies before running a script.

This project takes a simpler approach: before running a script, it runs the active
package manager's `install` command. The install is idempotent and fast once the
dependency tree is warm. For pnpm and aube, the script skips that step when the
effective `verifyDepsBeforeRun` is `install` (explicit or the default); any other
value is handled by the script.

## Supported Package Managers

| Package manager | Install command                                     | Note                                                                                                                                                                        |
| --------------- | --------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| npm             | `npm install --ignore-scripts --no-audit --no-fund` | Only skips the post-install audit report and funding message; lockfile integrity checks and `--ignore-scripts` still apply. Run `npm audit` / `npm audit signatures` in CI. |
| Yarn Classic    | `yarn install --ignore-scripts`                     | —                                                                                                                                                                           |
| Yarn Berry (4+) | `yarn install --mode=skip-build`                    | `--mode=skip-build` replaces the removed `--ignore-scripts`.                                                                                                                |
| pnpm            | `pnpm install --ignore-scripts`                     | Uses native install when `verifyDepsBeforeRun` is `install` (explicit or default).                                                                                          |
| aube            | `aube install --ignore-scripts`                     | Uses native install when `verifyDepsBeforeRun` is `install` (explicit or default).                                                                                          |
| nub             | `nub install --ignore-scripts`                      | Native check only warns; the script installs.                                                                                                                               |
| Bun             | `bun install --ignore-scripts`                      | —                                                                                                                                                                           |

## Usage

Add the script to the `pre` hook of the commands you want to guard:

```json
{
  "scripts": {
    "pretest": "node scripts/install-deps-before-run.mjs",
    "test": "..."
  }
}
```

The CommonJS variant is also available:

```json
{
  "scripts": {
    "pretest": "node scripts/install-deps-before-run.cjs",
    "test": "..."
  }
}
```

> [!Note]
>
> The script detects the package manager from `npm_config_user_agent` and
> `npm_execpath`, so it must run through a package manager script
> (`npm run`, `yarn run`, `pnpm run`, `aube run`, `nub run`, `bun run`).

## Testing

`mise run test` runs the fixture through every supported manager with both the
ESM and CommonJS variants. Yarn Berry is activated only for the
`test:yarn-berry*` tasks through a task-level `tools = { yarn = "4" }` override,
while the default `yarn` stays on Classic. The config only asks for major 4;
`mise.lock` records the exact resolved version. On a fresh checkout, run
`mise install yarn@4` or `mise install --include-task-tools`.

## Sponsors

<p align="center">
  <a href="https://cdn.jsdelivr.net/gh/lumirelle/static/sponsors.svg">
    <img src='https://cdn.jsdelivr.net/gh/lumirelle/static/sponsors.svg'/>
  </a>
</p>

## License

[MIT](./LICENSE.md) License © [Lumirelle](https://github.com/Lumirelle)

<!-- Badges -->

[license-src]: https://img.shields.io/github/license/lumirelle/install-deps-before-run.svg?style=flat&colorA=18181B&colorB=F0DB4F
[license-href]: https://github.com/lumirelle/install-deps-before-run/blob/main/LICENSE.md
