import { paintWithTextColor, snakeCase, type FileLibrary } from '../library.ts'

const withoutTitle = (svg: string): string => svg.replace(/<title>.*?<\/title>/, '')

const simpleIcons: FileLibrary = {
	kind: 'files',
	key: 'simple-icons',
	name: 'Simple Icons',
	prefix: 'si',
	packageName: 'simple-icons',
	credit: 'Simple Icons, CC0 1.0',
	candidates: name => [`icons/${snakeCase(name)}.svg`],
	prepare: svg => paintWithTextColor(withoutTitle(svg)),
}

export { simpleIcons }
