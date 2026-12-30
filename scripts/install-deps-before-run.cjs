const { spawn, spawnSync } = require('node:child_process')
const process = require('node:process')

/**
 * @typedef {'npm' | 'yarn' | 'pnpm' | 'aube' | 'nub' | 'bun'} PackageManager
 */

void main()

async function main() {
  const packageManager = detectPackageManager()
  if (!packageManager) process.exit(0)
  const supportsNativeInstall = packageManager === 'pnpm' || packageManager === 'aube'
  if (supportsNativeInstall && usesNativeInstall(packageManager)) process.exit(0)
  console.info('👾 Installing dependencies...')
  const args = ['install']
  if (packageManager === 'yarn' && isYarnBerry()) args.push('--mode=skip-build')
  else args.push('--ignore-scripts')
  // npm's audit and funding steps add a network round trip before every run.
  if (packageManager === 'npm') args.push('--no-audit', '--no-fund')
  await execCommand(packageManager, args)
}

/**
 * @returns {PackageManager | null} The detected package manager, or null if unknown.
 */
function detectPackageManager() {
  const userAgent = process.env.npm_config_user_agent || ''
  const execPath = process.env.npm_execpath || ''
  if (userAgent.includes('pnpm') || execPath.includes('pnpm')) return 'pnpm'
  if (userAgent.includes('aube') || execPath.includes('aube')) return 'aube'
  if (userAgent.includes('nub') || execPath.includes('nub')) return 'nub'
  if (userAgent.includes('yarn') || execPath.includes('yarn')) return 'yarn'
  if (userAgent.includes('bun') || execPath.includes('bun')) return 'bun'
  if (userAgent.includes('npm') || execPath.includes('npm')) return 'npm'
  return null
}

/**
 * @param {string} packageManager
 * @returns {boolean} Whether the effective setting is install, including the default.
 */
function usesNativeInstall(packageManager) {
  const env = { ...process.env }
  // pnpm disables its own check for child processes.
  for (const key of Object.keys(env)) {
    if (/^(?:pnpm|aube|npm)_config_verify_deps_before_run$/i.test(key)) delete env[key]
  }
  const result = spawnSync(packageManager, ['config', 'get', 'verify-deps-before-run'], {
    encoding: 'utf8',
    env,
    shell: true,
  })
  if (result.status !== 0) return false
  const value = (result.stdout || '').trim().replaceAll(/^"|"$/g, '')
  // pnpm and aube default to install when the setting is unset.
  return !value || value === 'undefined' || value === 'install' || value === 'true'
}

/**
 * Yarn Berry removed `--ignore-scripts`; `--mode=skip-build` replaces it.
 * @returns {boolean} Whether Yarn 3 or later is running the script.
 */
function isYarnBerry() {
  const userAgent = process.env.npm_config_user_agent || ''
  const match = userAgent.match(/yarn\/(?<major>\d+)/)
  return match ? Number(match.groups.major) >= 3 : false
}

/**
 * @param {string} command
 * @param {string[]} args
 * @returns {Promise<void>}
 */
function execCommand(command, args) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      stdio: 'inherit',
      shell: true,
    })
    child.on('close', (code) => {
      if (code === 0) resolve()
      else reject(new Error(`${command} exited with code ${code}`))
    })
    child.on('error', reject)
  })
}
