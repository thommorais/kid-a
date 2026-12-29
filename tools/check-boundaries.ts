import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { createProjectGraphAsync, workspaceRoot } from '@nx/devkit'

const SCOPE_PREFIX = 'scope:'

const ALLOWED: Record<string, string[]> = {
	'scope:utils': [],
	'scope:data': ['scope:utils'],
	'scope:hooks': ['scope:hooks', 'scope:data', 'scope:utils'],
	'scope:primitives': ['scope:primitives', 'scope:hooks', 'scope:data', 'scope:utils'],
	'scope:ui': ['scope:primitives', 'scope:hooks', 'scope:data', 'scope:utils'],
	'scope:app': ['scope:ui', 'scope:primitives', 'scope:hooks', 'scope:data', 'scope:utils'],
}

const PEER_ONLY = ['react', 'react-dom', 'react-native', 'solid-js', '@solidjs/web']
const DEPENDENCY_FIELDS = ['dependencies', 'peerDependencies', 'optionalDependencies'] as const

type Manifest = Partial<Record<(typeof DEPENDENCY_FIELDS)[number], Record<string, string>>>

const graph = await createProjectGraphAsync()
const errors: string[] = []

const lockfile = readFileSync(join(workspaceRoot, 'pnpm-lock.yaml'), 'utf8')
const removedPackages = lockfile.matchAll(
	/^  ['"]?(@radix-ui\/[^@\s]+|radix-ui|@iconify-json\/radix-icons|vaul|cmdk|sonner)@/gm,
)
for (const [, name] of removedPackages)
	errors.push(`Remove ${name} from the dependency tree. Run pnpm why ${name} to find its owner.`)

function scopeOf(project: string): string | undefined {
	const [scope, ...rest] = (graph.nodes[project]?.data.tags ?? []).filter(tag => tag.startsWith(SCOPE_PREFIX))
	if (!scope || rest.length > 0 || !(scope in ALLOWED)) {
		errors.push(`${project}: needs exactly one known scope tag (${Object.keys(ALLOWED).join(', ')})`)
		return undefined
	}
	return scope
}

for (const [project, node] of Object.entries(graph.nodes)) {
	const scope = scopeOf(project)
	if (!scope) continue

	const manifest = JSON.parse(readFileSync(join(workspaceRoot, node.data.root, 'package.json'), 'utf8')) as Manifest
	const targets = (graph.dependencies[project] ?? []).map(dependency => dependency.target)

	for (const target of targets) {
		if (!(target in graph.nodes)) continue
		const targetScope = scopeOf(target)
		if (targetScope && !ALLOWED[scope]!.includes(targetScope)) {
			errors.push(`${project} (${scope}) must not depend on ${target} (${targetScope})`)
		}
	}

	for (const name of PEER_ONLY) {
		if (scope !== 'scope:app' && manifest.dependencies?.[name]) {
			errors.push(`${project}: ${name} must be a peerDependency, not a dependency`)
		}
	}

	for (const field of DEPENDENCY_FIELDS) {
		for (const [name, range] of Object.entries(manifest[field] ?? {})) {
			if (name in graph.nodes && range !== 'workspace:*') {
				errors.push(`${project}: ${field}.${name} must be "workspace:*", found "${range}"`)
			}
		}
	}

	if (scope === 'scope:utils') {
		for (const field of DEPENDENCY_FIELDS) {
			const names = Object.keys(manifest[field] ?? {})
			if (names.length > 0) errors.push(`${project}: must have zero ${field}, found ${names.join(', ')}`)
		}
		for (const target of targets) {
			if (/^npm:react(-dom|-native)?(@|$)/.test(target)) errors.push(`${project}: must not import ${target}`)
		}
	}
}

if (errors.length > 0) {
	console.error(`Boundary check failed:\n${[...new Set(errors)].map(error => `  - ${error}`).join('\n')}`)
	process.exit(1)
}

console.log(`Boundary check passed for ${Object.keys(graph.nodes).length} projects.`)
