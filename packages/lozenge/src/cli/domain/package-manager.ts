const PACKAGE_MANAGERS = ['bun', 'deno', 'npm', 'pnpm', 'yarn'] as const

type PackageManager = (typeof PACKAGE_MANAGERS)[number]

type Command = {
	command: string
	args: string[]
}

type InstallOptions = {
	dev: boolean
	workspaceRoot: boolean
}

const LOCKFILES: Record<string, PackageManager> = {
	'bun.lock': 'bun',
	'bun.lockb': 'bun',
	'deno.lock': 'deno',
	'package-lock.json': 'npm',
	'pnpm-lock.yaml': 'pnpm',
	'yarn.lock': 'yarn',
}

const DEV_FLAGS: Record<PackageManager, string> = {
	bun: '-d',
	deno: '--dev',
	npm: '--save-dev',
	pnpm: '-D',
	yarn: '-D',
}

const isPackageManager = (value: string | undefined): value is PackageManager =>
	PACKAGE_MANAGERS.some(manager => manager === value)

const fromLockfiles = (files: string[]): PackageManager | undefined => {
	const lockfile = files.find(file => file in LOCKFILES)
	return lockfile === undefined ? undefined : LOCKFILES[lockfile]
}

const fromUserAgent = (userAgent: string | undefined): PackageManager | undefined => {
	const name = userAgent?.split('/')[0]
	return isPackageManager(name) ? name : undefined
}

const installCommand = (manager: PackageManager, packages: string[], options: InstallOptions): Command => ({
	command: manager,
	args: [
		manager === 'npm' ? 'install' : 'add',
		...(options.dev ? [DEV_FLAGS[manager]] : []),
		...(options.workspaceRoot && manager === 'pnpm' ? ['-w'] : []),
		...packages.map(name => (manager === 'deno' ? `npm:${name}` : name)),
	],
})

const describeCommand = ({ command, args }: Command): string => [command, ...args].join(' ')

export { describeCommand, fromLockfiles, fromUserAgent, installCommand }
export type { Command, InstallOptions, PackageManager }
