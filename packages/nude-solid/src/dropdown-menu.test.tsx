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

const mountLinks = (onSelect: (event: Event) => void = () => undefined) => {
	const host = document.createElement('div')
	document.body.append(host)
	const stop = render(
		() => (
			<DropdownMenu.Root>
				<DropdownMenu.Trigger>Account</DropdownMenu.Trigger>
				<DropdownMenu.Content>
					<DropdownMenu.LinkItem href='/profile' onSelect={onSelect}>
						Profile
					</DropdownMenu.LinkItem>
					<DropdownMenu.LinkItem href='/admin' disabled>
						Admin
					</DropdownMenu.LinkItem>
					<DropdownMenu.Item>Sign out</DropdownMenu.Item>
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

const open = (ui: ReturnType<typeof within>, name: string) => {
	fireEvent.click(ui.getByRole('button', { name }))
	flush()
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

describe('DropdownMenu.LinkItem', () => {
	it('renders a link menu item that takes focus like the other items', () => {
		const ui = mountLinks()
		open(ui, 'Account')
		const profile = ui.getByRole('menuitem', { name: 'Profile' })
		expect(profile.tagName).toBe('A')
		expect(profile.getAttribute('href')).toBe('/profile')
		expect(document.activeElement).toBe(profile)
		fireEvent.keyDown(profile, { key: 'ArrowDown' })
		flush()
		expect(document.activeElement).toBe(ui.getByRole('menuitem', { name: 'Sign out' }))
	})

	it('follows the link, calls onSelect and closes the menu on click', () => {
		const selected = vi.fn()
		const ui = mountLinks(selected)
		open(ui, 'Account')
		const click = new MouseEvent('click', { bubbles: true, cancelable: true })
		ui.getByRole('menuitem', { name: 'Profile' }).dispatchEvent(click)
		flush()
		expect(click.defaultPrevented).toBe(false)
		expect(selected).toHaveBeenCalledOnce()
		expect(ui.getByRole('button', { name: 'Account' }).getAttribute('aria-expanded')).toBe('false')
	})

	it.each(['Enter', ' '])('clicks the link when %j is pressed', key => {
		const ui = mountLinks()
		open(ui, 'Account')
		const profile = ui.getByRole('menuitem', { name: 'Profile' })
		const clicked = vi.fn((event: Event) => {
			event.preventDefault()
		})
		profile.addEventListener('click', clicked)
		fireEvent.keyDown(profile, { key })
		flush()
		expect(clicked).toHaveBeenCalledOnce()
		expect(ui.getByRole('button', { name: 'Account' }).getAttribute('aria-expanded')).toBe('false')
	})

	it('does not follow a disabled link and keeps the menu open', () => {
		const ui = mountLinks()
		open(ui, 'Account')
		const admin = ui.getByRole('menuitem', { name: 'Admin' })
		expect(admin.getAttribute('aria-disabled')).toBe('true')
		const click = new MouseEvent('click', { bubbles: true, cancelable: true })
		admin.dispatchEvent(click)
		flush()
		expect(click.defaultPrevented).toBe(true)
		expect(ui.getByRole('button', { name: 'Account' }).getAttribute('aria-expanded')).toBe('true')
	})
})
