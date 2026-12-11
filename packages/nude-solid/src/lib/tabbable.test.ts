import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { isTabbable, tabbables } from './tabbable.js'

const hidden = new WeakSet<Element>()

beforeEach(() => {
	vi.spyOn(HTMLElement.prototype, 'checkVisibility').mockImplementation(function visible(this: HTMLElement) {
		return !hidden.has(this)
	})
})

afterEach(() => {
	document.body.replaceChildren()
})

const html = (markup: string) => {
	const root = document.createElement('div')
	root.innerHTML = markup
	document.body.append(root)
	return root
}

const names = (elements: Element[]) =>
	elements.map(element => element.getAttribute('aria-label') ?? element.textContent)

describe('tabbables', () => {
	it('lists the elements Tab can reach, in document order', () => {
		const root = html(`
			<button>One</button>
			<a href="#">Two</a>
			<a>No href</a>
			<input aria-label="Three" />
			<input type="hidden" aria-label="Hidden input" />
			<div tabindex="0">Four</div>
			<div tabindex="-1">Skipped</div>
			<span>Plain</span>
		`)
		expect(names(tabbables(root))).toEqual(['One', 'Two', 'Three', 'Four'])
	})

	it('skips disabled, inert and invisible elements', () => {
		const root = html(`
			<button disabled>Disabled</button>
			<div inert><button>Inert</button></div>
			<button id="ghost">Ghost</button>
			<button>Shown</button>
		`)
		hidden.add(root.querySelector('#ghost') as Element)
		expect(names(tabbables(root))).toEqual(['Shown'])
	})

	it('drops the unchecked radios of a group that has a checked one', () => {
		const root = html(`
			<input type="radio" name="size" aria-label="Small" />
			<input type="radio" name="size" aria-label="Medium" checked />
			<input type="radio" name="size" aria-label="Large" />
			<input type="radio" name="tone" aria-label="Warm" />
			<input type="radio" name="tone" aria-label="Cool" />
		`)
		expect(names(tabbables(root))).toEqual(['Medium', 'Warm', 'Cool'])
	})
})

describe('older visibility option', () => {
	it('asks for visibility with both the current and the older option name', () => {
		const spy = vi.spyOn(HTMLElement.prototype, 'checkVisibility')
		tabbables(html('<button>One</button>'))
		expect(spy).toHaveBeenCalledWith({ visibilityProperty: true, checkVisibilityCSS: true })
	})
})

describe('svg', () => {
	beforeEach(() => {
		vi.spyOn(Element.prototype, 'checkVisibility').mockImplementation(() => true)
	})

	it('counts focusable svg elements as tab stops', () => {
		const root = html(
			'<svg tabindex="0" aria-label="Plot"><path tabindex="0" aria-label="Slice"></path><path aria-label="Plain"></path></svg>',
		)
		expect(names(tabbables(root))).toEqual(['Plot', 'Slice'])
	})
})

describe('editable content', () => {
	it('counts an editable element without tabindex as a tab stop, whatever tabIndex reports', () => {
		const root = html('<div contenteditable="true" aria-label="Editor"></div><div contenteditable="false">Static</div>')
		const editor = root.querySelector('[aria-label=Editor]') as HTMLElement
		Object.defineProperty(editor, 'tabIndex', { configurable: true, get: () => -1 })
		expect(names(tabbables(root))).toEqual(['Editor'])
	})

	it('respects an explicit negative tabindex on an editable element', () => {
		const root = html('<div contenteditable="true" tabindex="-1" aria-label="Editor"></div>')
		expect(tabbables(root)).toEqual([])
	})
})

describe('isTabbable', () => {
	it('rejects a non-element node and a negative tabindex', () => {
		const root = html('<button tabindex="-1">Out</button>')
		expect(isTabbable(root.querySelector('button') as Element)).toBe(false)
		expect(isTabbable(document.createElementNS('http://www.w3.org/2000/svg', 'svg'))).toBe(false)
	})
})
