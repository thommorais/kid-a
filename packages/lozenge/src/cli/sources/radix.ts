import { createRequire } from 'node:module'
import { join } from 'node:path'
import type { Source } from './source.ts'

type Rendering = {
	createElement: (component: unknown) => unknown
	renderToStaticMarkup: (element: unknown) => string
}

function componentName(name: string): string {
	const pascal = name
		.split('-')
		.map(part => part.charAt(0).toUpperCase() + part.slice(1))
		.join('')
	return `${pascal}Icon`
}

function loadRendering(packageDir: string, projectDir: string): Rendering {
	try {
		const { createElement } = createRequire(join(packageDir, 'package.json'))('react')
		const { renderToStaticMarkup } = createRequire(join(projectDir, 'package.json'))('react-dom/server')
		return { createElement, renderToStaticMarkup }
	} catch {
		throw new Error('"radix" icons are React components, so they also need react and react-dom installed')
	}
}

export const radix: Source = {
	key: 'radix',
	prefix: 'radix',
	packageName: '@radix-ui/react-icons',
	credit: 'Radix Icons, MIT License',
	// The package ships no svg files, only components, so each one is rendered to markup.
	open: (packageDir, projectDir) => {
		const components: Record<string, unknown> = createRequire(join(packageDir, 'package.json'))(packageDir)
		const { createElement, renderToStaticMarkup } = loadRendering(packageDir, projectDir)
		return async name => {
			const component = components[componentName(name)]
			return component ? renderToStaticMarkup(createElement(component)) : undefined
		}
	},
}
