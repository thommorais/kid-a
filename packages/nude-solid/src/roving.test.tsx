import { fireEvent, within } from '@testing-library/dom'
import { render, type JSX } from '@solidjs/web'
import { Show, createSignal, flush } from 'solid-js'
import { afterEach, describe, expect, it } from 'vitest'
import { Tabs } from './tabs.jsx'
import { ToggleGroup } from './toggle-group.jsx'

let disposers: (() => void)[] = []

afterEach(() => {
	for (const dispose of [...disposers].reverse()) dispose()
	disposers = []
	flush()
})

const mount = (component: () => JSX.Element) => {
	const host = document.createElement('div')
	document.body.append(host)
	const dispose = render(component, host)
	disposers.push(() => {
		dispose()
		host.remove()
	})
	flush()
	return within(host)
}

const stops = (elements: HTMLElement[]) => elements.filter(element => element.getAttribute('tabindex') !== '-1')

describe('ToggleGroup tab stop', () => {
	it('keeps one tab stop when nothing is pressed', () => {
		const ui = mount(() => (
			<ToggleGroup.Root type='single' aria-label='Align'>
				<ToggleGroup.Item value='left'>Left</ToggleGroup.Item>
				<ToggleGroup.Item value='center'>Center</ToggleGroup.Item>
				<ToggleGroup.Item value='right'>Right</ToggleGroup.Item>
			</ToggleGroup.Root>
		))
		expect(stops(ui.getAllByRole('radio')).map(item => item.textContent)).toEqual(['Left'])
	})

	it('moves the stop off a pressed item that is disabled', () => {
		const ui = mount(() => (
			<ToggleGroup.Root type='single' defaultValue='left' aria-label='Align'>
				<ToggleGroup.Item value='left' disabled>
					Left
				</ToggleGroup.Item>
				<ToggleGroup.Item value='center'>Center</ToggleGroup.Item>
			</ToggleGroup.Root>
		))
		expect(stops(ui.getAllByRole('radio')).map(item => item.textContent)).toEqual(['Center'])
	})

	it('remembers the item focused last', () => {
		const ui = mount(() => (
			<ToggleGroup.Root type='multiple' aria-label='Format'>
				<ToggleGroup.Item value='bold'>Bold</ToggleGroup.Item>
				<ToggleGroup.Item value='italic'>Italic</ToggleGroup.Item>
			</ToggleGroup.Root>
		))
		const italic = ui.getByRole('button', { name: 'Italic' })
		fireEvent.focus(italic)
		italic.focus()
		flush()
		expect(stops(ui.getAllByRole('button')).map(item => item.textContent)).toEqual(['Italic'])
	})
})

describe('Tabs tab stop', () => {
	it('keeps the tab list reachable when the selected tab is disabled', () => {
		const ui = mount(() => (
			<Tabs.Root defaultValue='a'>
				<Tabs.List>
					<Tabs.Trigger value='a' disabled>
						A
					</Tabs.Trigger>
					<Tabs.Trigger value='b'>B</Tabs.Trigger>
				</Tabs.List>
			</Tabs.Root>
		))
		expect(stops(ui.getAllByRole('tab')).map(tab => tab.textContent)).toEqual(['B'])
	})

	it('keeps the tab list reachable when no tab matches the value', () => {
		const ui = mount(() => (
			<Tabs.Root defaultValue=''>
				<Tabs.List>
					<Tabs.Trigger value='a'>A</Tabs.Trigger>
					<Tabs.Trigger value='b'>B</Tabs.Trigger>
				</Tabs.List>
			</Tabs.Root>
		))
		expect(stops(ui.getAllByRole('tab')).map(tab => tab.textContent)).toEqual(['A'])
	})

	it('keeps the stop on the selected tab', () => {
		const ui = mount(() => (
			<Tabs.Root defaultValue='b'>
				<Tabs.List>
					<Tabs.Trigger value='a'>A</Tabs.Trigger>
					<Tabs.Trigger value='b'>B</Tabs.Trigger>
				</Tabs.List>
			</Tabs.Root>
		))
		expect(stops(ui.getAllByRole('tab')).map(tab => tab.textContent)).toEqual(['B'])
	})

	it('gives a Tabs.Provider set inside a Tabs.Root its own tab stop', () => {
		const ui = mount(() => (
			<Tabs.Root defaultValue='a'>
				<Tabs.List aria-label='Outer'>
					<Tabs.Trigger value='a'>A</Tabs.Trigger>
					<Tabs.Trigger value='b'>B</Tabs.Trigger>
				</Tabs.List>
				<Tabs.Provider
					state={{ value: 'y' }}
					actions={{ select: () => undefined }}
					meta={{ id: 'inner', orientation: 'horizontal', activationMode: 'automatic', dir: 'ltr' }}
				>
					<Tabs.List aria-label='Inner'>
						<Tabs.Trigger value='x'>X</Tabs.Trigger>
						<Tabs.Trigger value='y'>Y</Tabs.Trigger>
					</Tabs.List>
				</Tabs.Provider>
			</Tabs.Root>
		))
		const outer = within(ui.getByRole('tablist', { name: 'Outer' })).getAllByRole('tab')
		const inner = within(ui.getByRole('tablist', { name: 'Inner' })).getAllByRole('tab')
		expect(stops(outer).map(tab => tab.textContent)).toEqual(['A'])
		expect(stops(inner).map(tab => tab.textContent)).toEqual(['Y'])
	})

	it('follows a tab whose value changes', () => {
		let rename = () => undefined
		const ui = mount(() => {
			const [value, setValue] = createSignal('old')
			rename = () => {
				setValue('b')
			}
			return (
				<Tabs.Root defaultValue='b'>
					<Tabs.List>
						<Tabs.Trigger value='a'>A</Tabs.Trigger>
						<Tabs.Trigger value={value()}>B</Tabs.Trigger>
					</Tabs.List>
				</Tabs.Root>
			)
		})
		expect(stops(ui.getAllByRole('tab')).map(tab => tab.textContent)).toEqual(['A'])
		rename()
		flush()
		expect(stops(ui.getAllByRole('tab')).map(tab => tab.textContent)).toEqual(['B'])
	})

	it('keeps one stop when a new tab takes the old value of a renamed tab', () => {
		let rename = () => undefined
		let add = () => undefined
		const ui = mount(() => {
			const [value, setValue] = createSignal('x')
			const [extra, setExtra] = createSignal(false)
			rename = () => {
				setValue('y')
			}
			add = () => {
				setExtra(true)
			}
			return (
				<Tabs.Root defaultValue='x'>
					<Tabs.List>
						<Tabs.Trigger value={value()}>Renamed</Tabs.Trigger>
						<Show when={extra()}>
							<Tabs.Trigger value='x'>New</Tabs.Trigger>
						</Show>
					</Tabs.List>
				</Tabs.Root>
			)
		})
		rename()
		flush()
		add()
		flush()
		expect(stops(ui.getAllByRole('tab')).map(tab => tab.textContent)).toEqual(['New'])
	})
})
