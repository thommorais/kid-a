import type { ComponentLibrary } from '../library.ts'

const capitalize = (part: string): string => part.charAt(0).toUpperCase() + part.slice(1)

const pascalCase = (name: string): string => name.split('-').map(capitalize).join('')

const radix: ComponentLibrary = {
	kind: 'components',
	key: 'radix',
	prefix: 'radix',
	packageName: '@radix-ui/react-icons',
	credit: 'Radix Icons, MIT License',
	componentName: name => `${pascalCase(name)}Icon`,
}

export { radix }
