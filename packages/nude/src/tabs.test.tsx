import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Tabs } from './tabs'

const renderTabs = (onValueChange?: (value: string) => void) =>
	render(
		<Tabs.Root defaultValue='one' onValueChange={onValueChange}>
			<Tabs.List>
				<Tabs.Trigger value='one'>One</Tabs.Trigger>
				<Tabs.Trigger value='two'>Two</Tabs.Trigger>
				<Tabs.Trigger value='three' disabled>
					Three
				</Tabs.Trigger>
			</Tabs.List>
			<Tabs.Content value='one'>Panel one</Tabs.Content>
			<Tabs.Content value='two'>Panel two</Tabs.Content>
			<Tabs.Content value='three'>Panel three</Tabs.Content>
		</Tabs.Root>,
	)

const select = (name: string) => fireEvent.mouseDown(screen.getByRole('tab', { name }), { button: 0, ctrlKey: false })

describe('Tabs', () => {
	it('shows only the default panel', () => {
		renderTabs()

		expect(screen.getByText('Panel one')).toBeTruthy()
		expect(screen.queryByText('Panel two')).toBeNull()
		expect(screen.getByRole('tab', { name: 'One' }).getAttribute('aria-selected')).toBe('true')
	})

	it('switches panels and reports the change', () => {
		const onValueChange = vi.fn()
		renderTabs(onValueChange)

		select('Two')

		expect(screen.getByText('Panel two')).toBeTruthy()
		expect(screen.queryByText('Panel one')).toBeNull()
		expect(screen.getByRole('tab', { name: 'Two' }).getAttribute('aria-selected')).toBe('true')
		expect(onValueChange).toHaveBeenCalledWith('two')
	})

	it('ignores disabled tabs', () => {
		renderTabs()

		select('Three')

		expect(screen.queryByText('Panel three')).toBeNull()
		expect(screen.getByText('Panel one')).toBeTruthy()
	})
})

it('activates the next enabled tab on focus and links the tab and panel', () => {
	const change = vi.fn()
	renderTabs(change)
	const one = screen.getByText('One')
	const two = screen.getByText('Two')
	one.focus()
	fireEvent.keyDown(one, { key: 'ArrowLeft' })
	expect(document.activeElement).toBe(two)
	expect(change).toHaveBeenCalledExactlyOnceWith('two')
	const panel = screen.getByRole('tabpanel', { name: 'Two' })
	expect(two.getAttribute('aria-controls')).toBe(panel.id)
	expect(panel.getAttribute('aria-labelledby')).toBe(two.id)
	expect([one.tabIndex, two.tabIndex]).toEqual([-1, 0])
})

it('keeps selection separate from vertical focus in manual mode', () => {
	const change = vi.fn()
	render(
		<Tabs.Root defaultValue='a' activationMode='manual' orientation='vertical' onValueChange={change}>
			<Tabs.List loop={false}>
				<Tabs.Trigger value='a'>A</Tabs.Trigger>
				<Tabs.Trigger value='b' asChild>
					<button>B</button>
				</Tabs.Trigger>
			</Tabs.List>
			<Tabs.Content value='a' forceMount>
				Always
			</Tabs.Content>
			<Tabs.Content value='b'>Second</Tabs.Content>
		</Tabs.Root>,
	)
	const a = screen.getByText('A')
	const b = screen.getByText('B')
	a.focus()
	fireEvent.keyDown(a, { key: 'ArrowRight' })
	expect(document.activeElement).toBe(a)
	fireEvent.keyDown(a, { key: 'ArrowDown' })
	expect(document.activeElement).toBe(b)
	fireEvent.keyDown(b, { key: 'ArrowDown' })
	expect(document.activeElement).toBe(b)
	expect(change).not.toHaveBeenCalled()
	fireEvent.keyDown(b, { key: 'Enter' })
	expect(change).toHaveBeenCalledExactlyOnceWith('b')
	expect(screen.getByText('Always').dataset.state).toBe('inactive')
	expect(screen.getByText('Second').dataset.orientation).toBe('vertical')
})

it('allows a handler to cancel navigation and keeps a controlled tab selected', () => {
	const change = vi.fn()
	render(
		<Tabs.Root value='a' onValueChange={change}>
			<Tabs.List>
				<Tabs.Trigger value='a' onKeyDown={event => event.preventDefault()}>
					A
				</Tabs.Trigger>
				<Tabs.Trigger value='b'>B</Tabs.Trigger>
			</Tabs.List>
		</Tabs.Root>,
	)
	const a = screen.getByText('A')
	a.focus()
	fireEvent.keyDown(a, { key: 'End' })
	expect(document.activeElement).toBe(a)
	select('B')
	expect(change).toHaveBeenCalledExactlyOnceWith('b')
	expect(a.getAttribute('aria-selected')).toBe('true')
})

it('reports one change for a pointer click when the owner defers selection', async () => {
	const user = userEvent.setup()
	const change = vi.fn()
	render(
		<Tabs.Root value='a' onValueChange={change}>
			<Tabs.List>
				<Tabs.Trigger value='a'>A</Tabs.Trigger>
				<Tabs.Trigger value='b'>B</Tabs.Trigger>
			</Tabs.List>
		</Tabs.Root>,
	)
	await user.click(screen.getByText('B'))
	expect(change).toHaveBeenCalledExactlyOnceWith('b')
	expect(screen.getByText('A').getAttribute('aria-selected')).toBe('true')
})

it('tabs out of a manually focused tab list without a second stop on the active tab', async () => {
	const user = userEvent.setup()
	render(
		<Tabs.Root defaultValue='b' activationMode='manual'>
			<Tabs.List>
				<Tabs.Trigger value='a'>A</Tabs.Trigger>
				<Tabs.Trigger value='b'>B</Tabs.Trigger>
			</Tabs.List>
			<Tabs.Content value='b'>Panel</Tabs.Content>
		</Tabs.Root>,
	)
	await user.tab()
	expect(document.activeElement).toBe(screen.getByText('B'))
	await user.keyboard('{ArrowLeft}')
	expect(document.activeElement).toBe(screen.getByText('A'))
	await user.tab()
	expect(document.activeElement).toBe(screen.getByText('Panel'))
	await user.tab({ shift: true })
	expect(document.activeElement).toBe(screen.getByText('B'))
})
