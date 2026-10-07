import { describe, expect, it } from 'vitest'
import { parseConfig } from './config.ts'
import { LIBRARY_KEYS } from './library.ts'
import { starterConfig, STARTER_ICONS } from './starter.ts'

describe('starterConfig', () => {
	it('lists starter icons for the chosen libraries only, then the outputs', () => {
		expect(starterConfig(['phosphor', 'lucide'], 'public/icons/sprite.svg', 'src/icons.gen.ts')).toBe(`{
  "lucide": ["search", "trash", "x"],
  "phosphor": ["trash", "trash-bold"],
  "sprite": "public/icons/sprite.svg",
  "types": "src/icons.gen.ts"
}
`)
	})

	it('is a valid config for every library', () => {
		const config = parseConfig(JSON.parse(starterConfig([...LIBRARY_KEYS], 'sprite.svg', 'icons.gen.ts')))

		expect(config.ok && config.value.icons).toEqual(STARTER_ICONS)
	})
})
