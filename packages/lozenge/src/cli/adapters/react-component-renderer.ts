import { createRequire } from 'node:module'
import { join } from 'node:path'
import { fail, ok } from '../domain/result.ts'
import type { OpenComponents } from '../ports/component-renderer.ts'

const requireFrom = (directory: string): NodeJS.Require => createRequire(join(directory, 'package.json'))

const openReactComponents: OpenComponents = (packageDirectory, projectDirectory) => {
	try {
		const components: Record<string, unknown> = requireFrom(packageDirectory)(packageDirectory)
		const { createElement } = requireFrom(packageDirectory)('react')
		const { renderToStaticMarkup } = requireFrom(projectDirectory)('react-dom/server')
		return ok(exportName => {
			const component = components[exportName]
			return component === undefined ? undefined : renderToStaticMarkup(createElement(component))
		})
	} catch {
		return fail(`${packageDirectory} holds React components, so it also needs react and react-dom installed`)
	}
}

export { openReactComponents }
