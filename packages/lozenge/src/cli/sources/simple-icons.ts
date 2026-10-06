import { join } from 'node:path'
import { paintWithTextColor, readSvg, type Source } from './source.ts'

export const simpleIcons: Source = {
	key: 'simple-icons',
	prefix: 'si',
	packageName: 'simple-icons',
	credit: 'Simple Icons, CC0 1.0',
	// Each file names its brand in a <title>, which browsers would show as a tooltip on every use.
	open: packageDir => async name => {
		const icon = await readSvg(join(packageDir, 'icons', `${name.replaceAll('-', '_')}.svg`))
		return paintWithTextColor(icon?.replace(/<title>.*?<\/title>/, ''))
	},
}
