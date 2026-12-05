import { fireEvent, within } from '@testing-library/dom'
import { render } from '@solidjs/web'
import { flush } from 'solid-js'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { DropdownMenu } from './dropdown-menu.jsx'

const OPEN = 'data-test-popover-open'

beforeAll(() => {
	const matches = Element.prototype.matches
	HTMLElement.prototype.showPopover = function showPopover() {
		this.setAttribute(OPEN, '')
	}
	HTMLElement.prototype.hidePopover = function hidePopover() {
		this.removeAttribute(OPEN)
	}
	Element.prototype.matches = function popoverMatches(this: Element, selector: string) {
		return selector === ':popover-open' ? this.hasAttribute(OPEN) : matches.call(this, selector)
	} as typeof matches
})

let dispose: (() => void) | undefined

const mount = () => {
	const host = document.createElement('div')
	document.body.append(host)
	const stop = render(
		() => (
			<DropdownMenu.Root>
				<DropdownMenu.Trigger>Actions</DropdownMenu.Trigger>
				<DropdownMenu.Content>
					<DropdownMenu.Item>Copy</DropdownMenu.Item>
					<DropdownMenu.Item>Delete</DropdownMenu.Item>
				</DropdownMenu.Content>
			</DropdownMenu.Root>
		),
		host,
	)
	dispose = () => {
		stop()
		host.remove()
	}
	flush()
	return within(host)
}

const strictReads = (warn: { mock: { calls: unknown[][] } }) =>
	warn.mock.calls.filter(call => String(call[0]).includes('STRICT_READ_UNTRACKED'))

afterEach(() => {
	dispose?.()
	dispose = undefined
	flush()
})

describe('DropdownMenu', () => {
	it('focuses the first item when opened by click, without untracked reads', () => {
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
		const ui = mount()
		fireEvent.click(ui.getByRole('button', { name: 'Actions' }))
		flush()
		expect(document.activeElement).toBe(ui.getByRole('menuitem', { name: 'Copy' }))
		expect(strictReads(warn)).toEqual([])
	})

	it('focuses the last item when opened with the up arrow, without untracked reads', () => {
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
		const ui = mount()
		fireEvent.keyDown(ui.getByRole('button', { name: 'Actions' }), { key: 'ArrowUp' })
		flush()
		expect(document.activeElement).toBe(ui.getByRole('menuitem', { name: 'Delete' }))
		expect(strictReads(warn)).toEqual([])
	})
})
