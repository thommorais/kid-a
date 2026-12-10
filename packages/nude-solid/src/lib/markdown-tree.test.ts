import type { Element, Root, RootContent } from 'hast'
import { describe, expect, it } from 'vitest'
import { defaultUrlTransform, markdownTree } from './markdown-tree.js'

const elements = (tree: Root): Element[] => {
	const found: Element[] = []
	const walk = (nodes: readonly RootContent[]) => {
		for (const node of nodes) {
			if (node.type !== 'element') continue
			found.push(node)
			walk(node.children)
		}
	}
	walk(tree.children)
	return found
}

const tags = (tree: Root) => elements(tree).map(node => node.tagName)

describe('defaultUrlTransform', () => {
	it('keeps relative and safe protocol urls', () => {
		expect(defaultUrlTransform('/docs')).toBe('/docs')
		expect(defaultUrlTransform('https://example.com')).toBe('https://example.com')
		expect(defaultUrlTransform('mailto:team@example.com')).toBe('mailto:team@example.com')
		expect(defaultUrlTransform('#part:one')).toBe('#part:one')
	})

	it('drops unsafe protocols', () => {
		expect(defaultUrlTransform('javascript:alert(1)')).toBe('')
		expect(defaultUrlTransform('file:///etc/passwd')).toBe('')
	})
})

describe('markdownTree', () => {
	it('turns markdown into html elements', () => {
		const tree = markdownTree({ children: '# Title\n\nSome **bold** text and a [link](https://example.com).' })
		expect(tags(tree)).toEqual(['h1', 'p', 'strong', 'a'])
	})

	it('passes urls through the default transform', () => {
		const tree = markdownTree({ children: '[bad](javascript:alert(1))' })
		expect(elements(tree).find(node => node.tagName === 'a')?.properties.href).toBe('')
	})

	it('passes urls through a custom transform with the attribute name', () => {
		const seen: string[] = []
		const tree = markdownTree({
			children: '[open](file:///tmp/a.png)',
			urlTransform: (url, key) => {
				seen.push(key)
				return url
			},
		})
		expect(seen).toEqual(['href'])
		expect(elements(tree).find(node => node.tagName === 'a')?.properties.href).toBe('file:///tmp/a.png')
	})

	it('keeps only allowed elements', () => {
		const tree = markdownTree({ children: '# Title\n\n*one* **two**', allowedElements: ['p', 'em'] })
		expect(tags(tree)).toEqual(['p', 'em'])
	})

	it('removes disallowed elements', () => {
		const tree = markdownTree({ children: 'a *b* **c**', disallowedElements: ['em'] })
		expect(tags(tree)).toEqual(['p', 'strong'])
	})

	it('keeps the children of removed elements when unwrapping', () => {
		const tree = markdownTree({ children: 'a *b*', disallowedElements: ['em'], unwrapDisallowed: true })
		expect(tags(tree)).toEqual(['p'])
		expect(JSON.stringify(tree)).toContain('"value":"b"')
	})

	it('filters with a callback', () => {
		const tree = markdownTree({ children: '*a* **b**', allowElement: node => node.tagName !== 'strong' })
		expect(tags(tree)).toEqual(['p', 'em'])
	})

	it('shows raw html as text by default and drops it with skipHtml', () => {
		const shown = markdownTree({ children: 'a <b>raw</b>' })
		expect(JSON.stringify(shown)).toContain('"value":"<b>"')
		const skipped = markdownTree({ children: 'a <b>raw</b>', skipHtml: true })
		expect(JSON.stringify(skipped)).not.toContain('<b>')
	})

	it('rejects allowed and disallowed elements together', () => {
		expect(() => markdownTree({ children: 'a', allowedElements: ['p'], disallowedElements: ['em'] })).toThrow()
	})

	it('runs remark plugins', () => {
		const shout = () => (tree: { children: { type: string; children?: { type: string; value?: string }[] }[] }) => {
			for (const node of tree.children)
				for (const child of node.children ?? []) if (child.value) child.value = child.value.toUpperCase()
		}
		const tree = markdownTree({ children: 'quiet', remarkPlugins: [shout] })
		expect(JSON.stringify(tree)).toContain('"value":"QUIET"')
	})
})
