import { fireEvent, within } from '@testing-library/dom'
import { render, type JSX } from '@solidjs/web'
import { createSignal, flush } from 'solid-js'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Accordion } from './accordion.jsx'
import { Button } from './button.jsx'
import { Card } from './card.jsx'
import { Checkbox } from './checkbox.jsx'
import { Collapsible } from './collapsible.jsx'
import { Dialog } from './dialog.jsx'
import { Field } from './field.jsx'
import { Radio } from './radio.jsx'
import { Select } from './select.jsx'
import { Switch } from './switch.jsx'
import { Tabs } from './tabs.jsx'
import { TagInput } from './tag-input.jsx'

let disposers: (() => void)[] = []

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

const frame = () => new Promise<void>(resolve => requestAnimationFrame(() => resolve()))

afterEach(() => {
	for (const dispose of [...disposers].reverse()) dispose()
	disposers = []
	flush()
})

describe('composition', () => {
	it('keeps props and children reactive through structural parts', () => {
		let update = (_value: string) => undefined
		let element: HTMLDivElement | undefined
		const ui = mount(() => {
			const [title, setTitle] = createSignal('First')
			update = setTitle
			return (
				<Card.Root
					ref={next => {
						element = next
					}}
					class={title()}
				>
					<Card.Title>{title()}</Card.Title>
				</Card.Root>
			)
		})
		expect(ui.getByRole('heading').textContent).toBe('First')
		update('Second')
		flush()
		expect(ui.getByRole('heading').textContent).toBe('Second')
		expect(element?.className).toBe('Second')
		expect(element?.dataset.slot).toBe('card')
	})

	it('blocks pending button actions without removing keyboard focus', () => {
		const clicked = vi.fn()
		const ui = mount(() => (
			<Button pending onClick={clicked}>
				Save
			</Button>
		))
		const button = ui.getByRole('button', { name: 'Save' }) as HTMLButtonElement
		fireEvent.click(button)
		expect(clicked).not.toHaveBeenCalled()
		expect(button.disabled).toBe(false)
		expect(button.getAttribute('aria-busy')).toBe('true')
	})

	it('composes a part with a custom element and forwards its props', () => {
		const ui = mount(() => (
			<Card.Root as='section' aria-label='Profile'>
				<Card.Title as='h1'>Profile</Card.Title>
			</Card.Root>
		))
		expect(ui.getByRole('region').tagName).toBe('SECTION')
		expect(ui.getByRole('heading', { level: 1 }).textContent).toBe('Profile')
	})

	it('connects field labels, descriptions and errors', () => {
		const ui = mount(() => (
			<Field.Root invalid descriptionId='help' errorId='error'>
				<Field.Label>Email</Field.Label>
				<Field.Control />
				<Field.Description>Use your work email</Field.Description>
				<Field.Error>Enter an email</Field.Error>
			</Field.Root>
		))
		const input = ui.getByLabelText('Email')
		expect(input.getAttribute('aria-describedby')).toBe('help error')
		expect(input.getAttribute('aria-invalid')).toBe('true')
		expect(ui.getByRole('alert').id).toBe('error')
	})

	it('supports externally owned providers without Root', () => {
		const ui = mount(() => {
			const [open, setOpen] = createSignal(false)
			return (
				<Collapsible.Provider
					state={{
						get open() {
							return open()
						},
					}}
					actions={{ setOpen }}
					meta={{ id: 'external', disabled: false }}
				>
					<Collapsible.Trigger>Toggle</Collapsible.Trigger>
					<Collapsible.Content>External content</Collapsible.Content>
				</Collapsible.Provider>
			)
		})
		const button = ui.getByRole('button', { name: 'Toggle' })
		expect(button.getAttribute('aria-expanded')).toBe('false')
		fireEvent.click(button)
		flush()
		expect(button.getAttribute('aria-expanded')).toBe('true')
		expect(ui.getByText('External content').hidden).toBe(false)
	})

	it('allows composed trigger handlers to cancel changes', () => {
		const changed = vi.fn()
		const ui = mount(() => (
			<Collapsible.Root onOpenChange={changed}>
				<Collapsible.Trigger onClick={event => event.preventDefault()}>Toggle</Collapsible.Trigger>
				<Collapsible.Content>Content</Collapsible.Content>
			</Collapsible.Root>
		))
		fireEvent.click(ui.getByRole('button'))
		flush()
		expect(changed).not.toHaveBeenCalled()
	})
})

describe('Dialog', () => {
	it('opens a native modal and closes it from a composed part', async () => {
		const ui = mount(() => (
			<Dialog.Root descriptionId='dialog-help'>
				<Dialog.Trigger>Open</Dialog.Trigger>
				<Dialog.Content>
					<Dialog.Title>Confirm</Dialog.Title>
					<Dialog.Description>Continue with this action</Dialog.Description>
					<Dialog.Close>Cancel</Dialog.Close>
				</Dialog.Content>
			</Dialog.Root>
		))
		fireEvent.click(ui.getByRole('button', { name: 'Open' }))
		flush()
		const dialog = ui.getByRole('dialog', { name: 'Confirm' }) as HTMLDialogElement
		expect(dialog.open).toBe(true)
		expect(dialog.getAttribute('aria-describedby')).toBe('dialog-help')
		fireEvent.click(ui.getByRole('button', { name: 'Cancel' }))
		flush()
		await frame()
		await Promise.resolve()
		expect(dialog.open).toBe(false)
	})

	it('closes from state without reading props inside the effect', async () => {
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
		const closed = vi.fn()
		let setOpen = (_open: boolean) => undefined
		const ui = mount(() => {
			const [open, set] = createSignal(true)
			setOpen = next => {
				set(next)
			}
			return (
				<Dialog.Root open={open()} onOpenChange={set}>
					<Dialog.Content onClose={closed}>
						<Dialog.Title>Confirm</Dialog.Title>
					</Dialog.Content>
				</Dialog.Root>
			)
		})
		const dialog = ui.getByRole('dialog') as HTMLDialogElement
		expect(dialog.open).toBe(true)
		setOpen(false)
		flush()
		await frame()
		await Promise.resolve()
		flush()
		expect(dialog.open).toBe(false)
		expect(closed).toHaveBeenCalledOnce()
		expect(warn.mock.calls.filter(call => String(call[0]).includes('STRICT_READ_UNTRACKED'))).toEqual([])
	})

	it('supports cancellation of Escape dismissal', () => {
		const changed = vi.fn()
		const ui = mount(() => (
			<Dialog.Root defaultOpen onOpenChange={changed}>
				<Dialog.Content onCancel={event => event.preventDefault()}>
					<Dialog.Title>Confirm</Dialog.Title>
				</Dialog.Content>
			</Dialog.Root>
		))
		const dialog = ui.getByRole('dialog') as HTMLDialogElement
		fireEvent(dialog, new Event('cancel', { cancelable: true }))
		flush()
		expect(dialog.open).toBe(true)
		expect(changed).not.toHaveBeenCalled()
	})
})

describe('native form controls', () => {
	it('resets checkbox state to its default through the form', async () => {
		const ui = mount(() => (
			<form aria-label='Settings'>
				<Checkbox.Root defaultChecked>
					<Checkbox.Control />
					Updates
				</Checkbox.Root>
			</form>
		))
		const input = ui.getByRole('checkbox') as HTMLInputElement
		fireEvent.click(input)
		flush()
		expect(input.checked).toBe(false)
		;(ui.getByRole('form') as HTMLFormElement).reset()
		await Promise.resolve()
		flush()
		expect(input.checked).toBe(true)
	})

	it('respects a cancelled form reset', async () => {
		const ui = mount(() => (
			<form aria-label='Settings' onReset={event => event.preventDefault()}>
				<Checkbox.Root>
					<Checkbox.Control />
					Updates
				</Checkbox.Root>
			</form>
		))
		const input = ui.getByRole('checkbox') as HTMLInputElement
		fireEvent.click(input)
		flush()
		fireEvent.reset(ui.getByRole('form'))
		await Promise.resolve()
		flush()
		expect(input.checked).toBe(true)
	})

	it('resets native select and radio state with their form', async () => {
		const ui = mount(() => (
			<form aria-label='Settings'>
				<Select.Root aria-label='Size' defaultValue='small'>
					<Select.Item value='small'>Small</Select.Item>
					<Select.Item value='large'>Large</Select.Item>
				</Select.Root>
				<Radio.Root defaultValue='small'>
					<Radio.Item value='small'>
						<Radio.Control />
						Small radio
					</Radio.Item>
					<Radio.Item value='large'>
						<Radio.Control />
						Large radio
					</Radio.Item>
				</Radio.Root>
			</form>
		))
		const select = ui.getByRole('combobox') as HTMLSelectElement
		fireEvent.change(select, { target: { value: 'large' } })
		fireEvent.click(ui.getByLabelText('Large radio'))
		flush()
		;(ui.getByRole('form') as HTMLFormElement).reset()
		await Promise.resolve()
		flush()
		expect(select.value).toBe('small')
		expect((ui.getByLabelText('Small radio') as HTMLInputElement).checked).toBe(true)
	})

	it('changes a checkbox through its label and keeps it in FormData', () => {
		const changed = vi.fn()
		const ui = mount(() => (
			<form aria-label='Settings'>
				<Checkbox.Root name='updates' value='yes' onCheckedChange={changed}>
					<Checkbox.Control />
					Updates<Checkbox.Indicator>Checked</Checkbox.Indicator>
				</Checkbox.Root>
			</form>
		))
		const input = ui.getByRole('checkbox') as HTMLInputElement
		fireEvent.click(input)
		flush()
		expect(input.checked).toBe(true)
		expect(changed).toHaveBeenCalledWith(true)
		expect(new FormData(ui.getByRole('form') as HTMLFormElement).get('updates')).toBe('yes')
		expect(ui.getByText('Checked')).toBeDefined()
	})

	it('respects controlled checkbox state when the parent declines a change', () => {
		const changed = vi.fn()
		const ui = mount(() => (
			<Checkbox.Root checked={false} onCheckedChange={changed}>
				<Checkbox.Control />
				Updates
			</Checkbox.Root>
		))
		const input = ui.getByRole('checkbox') as HTMLInputElement
		fireEvent.click(input)
		flush()
		expect(changed).toHaveBeenCalledWith(true)
		expect(input.checked).toBe(false)
	})

	it('uses the switch role on its native control', () => {
		const ui = mount(() => (
			<Switch.Root defaultChecked>
				<Switch.Control />
				Notifications
				<Switch.Thumb />
			</Switch.Root>
		))
		expect((ui.getByRole('switch') as HTMLInputElement).checked).toBe(true)
	})

	it('shares one native radio group name and selects a value', () => {
		const ui = mount(() => (
			<Radio.Root name='size' defaultValue='small'>
				<Radio.Legend>Size</Radio.Legend>
				<Radio.Item value='small'>
					<Radio.Control />
					Small
				</Radio.Item>
				<Radio.Item value='large'>
					<Radio.Control />
					Large
				</Radio.Item>
			</Radio.Root>
		))
		const large = ui.getByLabelText('Large') as HTMLInputElement
		fireEvent.click(large)
		flush()
		expect(large.checked).toBe(true)
		expect((ui.getByLabelText('Small') as HTMLInputElement).checked).toBe(false)
		expect(large.name).toBe('size')
	})

	it('updates a native select without dropping consumer handlers', () => {
		const changed = vi.fn()
		const native = vi.fn()
		const ui = mount(() => (
			<Select.Root aria-label='Size' defaultValue='small' onValueChange={changed} onChange={native}>
				<Select.Item value='small'>Small</Select.Item>
				<Select.Item value='large'>Large</Select.Item>
			</Select.Root>
		))
		const select = ui.getByRole('combobox') as HTMLSelectElement
		fireEvent.change(select, { target: { value: 'large' } })
		flush()
		expect(select.value).toBe('large')
		expect(changed).toHaveBeenCalledWith('large')
		expect(native).toHaveBeenCalledOnce()
	})
})

describe('Tabs', () => {
	const example = (props: { activationMode?: 'automatic' | 'manual'; dir?: 'ltr' | 'rtl' } = {}) =>
		mount(() => (
			<Tabs.Root defaultValue='one' {...props}>
				<Tabs.List aria-label='Sections'>
					<Tabs.Trigger value='one'>One</Tabs.Trigger>
					<Tabs.Trigger value='skip' disabled>
						Skip
					</Tabs.Trigger>
					<Tabs.Trigger value='two'>Two</Tabs.Trigger>
				</Tabs.List>
				<Tabs.Content value='one'>First panel</Tabs.Content>
				<Tabs.Content value='two'>Second panel</Tabs.Content>
			</Tabs.Root>
		))

	it('moves focus, skips disabled tabs, and activates the next panel', () => {
		const ui = example()
		const one = ui.getByRole('tab', { name: 'One' })
		const two = ui.getByRole('tab', { name: 'Two' })
		one.focus()
		fireEvent.keyDown(one, { key: 'ArrowRight' })
		flush()
		expect(document.activeElement).toBe(two)
		expect(two.getAttribute('aria-selected')).toBe('true')
		expect(ui.getByRole('tabpanel').textContent).toBe('Second panel')
	})

	it('moves focus without selecting in manual mode', () => {
		const ui = example({ activationMode: 'manual' })
		const one = ui.getByRole('tab', { name: 'One' })
		const two = ui.getByRole('tab', { name: 'Two' })
		one.focus()
		fireEvent.keyDown(one, { key: 'ArrowRight' })
		flush()
		expect(document.activeElement).toBe(two)
		expect(one.getAttribute('aria-selected')).toBe('true')
	})

	it('reverses horizontal keyboard navigation in RTL', () => {
		const ui = example({ dir: 'rtl' })
		const one = ui.getByRole('tab', { name: 'One' })
		fireEvent.keyDown(one, { key: 'ArrowLeft' })
		flush()
		expect(ui.getByRole('tab', { name: 'Two' }).getAttribute('aria-selected')).toBe('true')
	})
})

describe('Accordion', () => {
	it('opens one item at a time by default', async () => {
		const ui = mount(() => (
			<Accordion.Root>
				<Accordion.Item value='a'>
					<Accordion.Header>
						<Accordion.Trigger>A</Accordion.Trigger>
					</Accordion.Header>
					<Accordion.Content>Alpha</Accordion.Content>
				</Accordion.Item>
				<Accordion.Item value='b'>
					<Accordion.Header>
						<Accordion.Trigger>B</Accordion.Trigger>
					</Accordion.Header>
					<Accordion.Content>Beta</Accordion.Content>
				</Accordion.Item>
			</Accordion.Root>
		))
		fireEvent.click(ui.getByRole('button', { name: 'A' }))
		flush()
		expect(ui.getByRole('region').textContent).toBe('Alpha')
		fireEvent.click(ui.getByRole('button', { name: 'B' }))
		flush()
		await frame()
		await Promise.resolve()
		flush()
		expect(ui.getByRole('region').textContent).toBe('Beta')
	})
})

describe('TagInput', () => {
	it('trims and deduplicates tags, and removes a selected tag', () => {
		const ui = mount(() => (
			<TagInput.Root defaultValue={['Alpha']}>
				<TagInput.Frame>
					<TagInput.Tags />
					<TagInput.Field aria-label='Tags' />
				</TagInput.Frame>
			</TagInput.Root>
		))
		const input = ui.getByRole('textbox') as HTMLInputElement
		fireEvent.input(input, { target: { value: ' beta ' } })
		flush()
		fireEvent.keyDown(input, { key: 'Enter' })
		flush()
		expect(ui.getByRole('button', { name: 'Remove beta' })).toBeDefined()
		expect(input.value).toBe('')
		fireEvent.input(input, { target: { value: 'alpha' } })
		flush()
		fireEvent.keyDown(input, { key: 'Enter' })
		flush()
		expect(ui.getAllByRole('button')).toHaveLength(2)
		fireEvent.click(ui.getByRole('button', { name: 'Remove beta' }))
		flush()
		expect(ui.getAllByRole('button')).toHaveLength(1)
	})

	it('preserves invalid input and ignores IME confirmation', () => {
		const changed = vi.fn()
		const ui = mount(() => (
			<TagInput.Root validate={tag => tag.includes('@')} onValueChange={changed}>
				<TagInput.Field aria-label='Emails' />
			</TagInput.Root>
		))
		const input = ui.getByRole('textbox') as HTMLInputElement
		fireEvent.input(input, { target: { value: 'invalid' } })
		flush()
		fireEvent.keyDown(input, { key: 'Enter', isComposing: true })
		flush()
		expect(input.getAttribute('aria-invalid')).toBeNull()
		fireEvent.keyDown(input, { key: 'Enter' })
		flush()
		expect(input.getAttribute('aria-invalid')).toBe('true')
		expect(input.value).toBe('invalid')
		expect(changed).not.toHaveBeenCalled()
	})
})
