import { describe, expect, it } from 'vitest'
import { buildSprite } from './sprite.ts'

const share = `<!-- @license lucide-static v1.52.0 - ISC -->
<svg
  class="lucide lucide-share"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
>
  <path d="M12 2v13" />
</svg>
`

describe('buildSprite', () => {
	it('turns each svg into a symbol identified by the icon name', () => {
		const sprite = buildSprite([{ name: 'lucide:share', svg: share }], ['Lucide, ISC License'])
		expect(sprite).toContain('<symbol')
		expect(sprite).toContain('id="lucide:share"')
		expect(sprite).toContain('<path d="M12 2v13"')
		expect(sprite).not.toContain('<svg\n')
	})

	it('keeps the viewBox and paint attributes', () => {
		const sprite = buildSprite([{ name: 'lucide:share', svg: share }], ['Lucide, ISC License'])
		expect(sprite).toContain('viewBox="0 0 24 24"')
		expect(sprite).toContain('fill="none"')
		expect(sprite).toContain('stroke="currentColor"')
	})

	it('drops the size and namespace attributes of each icon', () => {
		const [, symbol] = buildSprite([{ name: 'lucide:share', svg: share }], ['Lucide, ISC License']).split('<defs>')
		expect(symbol).not.toMatch(/\s(width|height|xmlns)=/)
	})

	it('drops the accessibility attributes an icon brings, since Icon sets its own', () => {
		const svg = '<svg viewBox="0 0 24 24" role="img" aria-hidden="true" data-slot="icon"><path d="M0 0" /></svg>'
		const [, symbol] = buildSprite([{ name: 'hero:trash', svg }], []).split('<defs>')
		expect(symbol).not.toMatch(/\s(role|aria-hidden|data-slot)=/)
	})

	it('wraps the symbols in one hidden svg', () => {
		const sprite = buildSprite(
			[
				{ name: 'lucide:share', svg: share },
				{ name: 'ph:trash', svg: share },
			],
			['Lucide, ISC License', 'Phosphor, MIT License'],
		)
		expect(sprite).toContain('Lucide, ISC License; Phosphor, MIT License')
		expect(sprite).toMatch(/^<\?xml version="1.0" encoding="UTF-8"\?>\n/)
		expect(sprite).toContain('<svg xmlns="http://www.w3.org/2000/svg"')
		expect(sprite).toContain('width="0" height="0"')
		expect(sprite.match(/<symbol/g)).toHaveLength(2)
		expect(sprite.endsWith('</svg>\n')).toBe(true)
	})

	it('fails on a file without an svg element', () => {
		expect(() => buildSprite([{ name: 'broken', svg: '<div></div>' }], [])).toThrow('broken')
	})
})
