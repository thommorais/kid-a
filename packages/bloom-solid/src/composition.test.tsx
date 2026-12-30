import { fireEvent, within } from '@testing-library/dom'
import { render, type JSX } from '@solidjs/web'
import { createSignal, flush, omit, type ComponentProps } from 'solid-js'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Accordion } from './accordion.jsx'
import { Badge } from './badge.jsx'
import { Button, type ButtonTone } from './button.jsx'
import { Card } from './card.jsx'
import { Checkbox } from './checkbox.jsx'
import { Dialog } from './dialog.jsx'
import { Drawer } from './drawer.jsx'
import { Field } from './field.jsx'
import { Input } from './input.jsx'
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

afterEach(() => {
	for (const dispose of [...disposers].reverse()) dispose()
	disposers = []
	flush()
})

describe('styled composition', () => {
	it('updates variant and class props without remounting the element', () => {
		let update: (tone: ButtonTone) => void = () => undefined
		const ui = mount(() => {
			const [tone, setTone] = createSignal<ButtonTone>('neutral')
			update = setTone
			return (
				<Button tone={tone()} class={['px-8', { 'font-mono': tone() === 'coral' }]}>
					Save
				</Button>
			)
		})
		const button = ui.getByRole('button')
		expect(button.classList.contains('px-8')).toBe(true)
		expect(button.classList.contains('px-4')).toBe(false)
		update('coral')
		flush()
		expect(ui.getByRole('button')).toBe(button)
		expect(button.classList.contains('bg-bloom-coral')).toBe(true)
		expect(button.classList.contains('font-mono')).toBe(true)
		expect(button.hasAttribute('tone')).toBe(false)
	})

	it('preserves typed polymorphism, refs, and native link behavior', () => {
		let element: HTMLAnchorElement | undefined
		const clicked = vi.fn()
		const ui = mount(() => (
			<Card.Root
				as='a'
				href='#project'
				tone='mint'
				class='p-2'
				ref={value => {
					element = value
				}}
				onClick={clicked}
			>
				<Card.Title as='h1'>Project</Card.Title>
			</Card.Root>
		))
		const link = ui.getByRole('link')
		expect(link).toBe(element)
		expect(link.getAttribute('href')).toBe('#project')
		expect(link.classList.contains('p-2')).toBe(true)
		expect(link.classList.contains('p-6')).toBe(false)
		expect(link.hasAttribute('tone')).toBe(false)
		expect(ui.getByRole('heading', { level: 1 }).textContent).toBe('Project')
		fireEvent.click(link)
		expect(clicked).toHaveBeenCalledOnce()
	})

	it('keeps typed input props and class overrides reactive', () => {
		let update: (value: boolean) => void = () => undefined
		const ui = mount(() => {
			const [invalid, setInvalid] = createSignal(false)
			update = setInvalid
			return (
				<Input
					aria-label='Email'
					type='email'
					class={['sm:px-2', [{ 'px-6 sm:px-4': invalid() }]]}
					aria-invalid={invalid() ? 'true' : 'false'}
				/>
			)
		})
		const input = ui.getByRole('textbox')
		expect(input.classList.contains('px-3')).toBe(true)
		expect(input.classList.contains('sm:px-2')).toBe(true)
		update(true)
		flush()
		expect(input.classList.contains('px-6')).toBe(true)
		expect(input.classList.contains('px-3')).toBe(false)
		expect(input.classList.contains('sm:px-4')).toBe(true)
		expect(input.classList.contains('sm:px-2')).toBe(false)
		expect(input.getAttribute('aria-invalid')).toBe('true')
		update(false)
		flush()
		expect(input.classList.contains('px-3')).toBe(true)
		expect(input.classList.contains('sm:px-2')).toBe(true)
		expect(input.classList.contains('px-6')).toBe(false)
	})

	it('renders pending feedback while blocking presses', () => {
		const click = vi.fn()
		const ui = mount(() => (
			<Button pending onClick={click}>
				Save
			</Button>
		))
		const button = ui.getByRole('button')
		fireEvent.click(button)
		expect(click).not.toHaveBeenCalled()
		expect(button.getAttribute('aria-busy')).toBe('true')
		expect(button.querySelector('[data-slot="spinner"]')).not.toBeNull()
	})

	it('preserves consumer class objects for variant parts', () => {
		const ui = mount(() => (
			<Badge tone='coral' class={['px-4', { 'font-medium': true }]}>
				Failed
			</Badge>
		))
		const badge = ui.getByText('Failed')
		expect(badge.classList.contains('px-4')).toBe(true)
		expect(badge.classList.contains('font-medium')).toBe(true)
		expect(badge.hasAttribute('tone')).toBe(false)
	})
})

describe('native form composition', () => {
	it('keeps checkbox label activation, refs, validation, and submission', () => {
		let element: HTMLInputElement | undefined
		const ui = mount(() => (
			<form aria-label='Preferences'>
				<Checkbox.Root name='updates' value='yes' required>
					<Checkbox.Control
						ref={value => {
							element = value
						}}
					/>
					Send updates
				</Checkbox.Root>
			</form>
		))
		const checkbox = ui.getByRole('checkbox') as HTMLInputElement
		expect(checkbox).toBe(element)
		expect(checkbox.required).toBe(true)
		fireEvent.click(ui.getByText('Send updates'))
		flush()
		expect(checkbox.checked).toBe(true)
		expect(new FormData(ui.getByRole('form') as HTMLFormElement).get('updates')).toBe('yes')
	})

	it('supports controlled switches and resets their native form state', async () => {
		const ui = mount(() => {
			const [checked, setChecked] = createSignal(false)
			return (
				<form aria-label='Preferences'>
					<Switch.Root checked={checked()} onCheckedChange={setChecked}>
						<Switch.Control />
						Notifications
					</Switch.Root>
				</form>
			)
		})
		const input = ui.getByRole('switch') as HTMLInputElement
		fireEvent.click(input)
		flush()
		expect(input.checked).toBe(true)
		;(ui.getByRole('form') as HTMLFormElement).reset()
		await Promise.resolve()
		flush()
		expect(input.checked).toBe(false)
	})

	it('keeps native radio names and selects through the styled label', () => {
		const changed = vi.fn()
		const ui = mount(() => (
			<Radio.Root name='billing' defaultValue='monthly' onValueChange={changed}>
				<Radio.Legend>Billing</Radio.Legend>
				<Radio.Item value='monthly'>
					<Radio.Control />
					Monthly
				</Radio.Item>
				<Radio.Item value='yearly'>
					<Radio.Control />
					Yearly
				</Radio.Item>
			</Radio.Root>
		))
		fireEvent.click(ui.getByText('Yearly'))
		flush()
		const yearly = ui.getByRole('radio', { name: 'Yearly' }) as HTMLInputElement
		expect(yearly.checked).toBe(true)
		expect(yearly.name).toBe('billing')
		expect(changed).toHaveBeenCalledExactlyOnceWith('yearly')
	})

	it('preserves select callbacks and reset behavior', async () => {
		const changed = vi.fn()
		const ui = mount(() => (
			<form aria-label='Preferences'>
				<Select.Root name='team' aria-label='Team' defaultValue='design' onValueChange={changed}>
					<Select.Item value='design'>Design</Select.Item>
					<Select.Item value='engineering'>Engineering</Select.Item>
				</Select.Root>
			</form>
		))
		const select = ui.getByRole('combobox') as HTMLSelectElement
		fireEvent.change(select, { target: { value: 'engineering' } })
		flush()
		expect(changed).toHaveBeenCalledWith('engineering')
		;(ui.getByRole('form') as HTMLFormElement).reset()
		await Promise.resolve()
		flush()
		expect(select.value).toBe('design')
	})

	it('preserves Field ARIA wiring and invalid state', () => {
		const ui = mount(() => (
			<Field.Root invalid errorId='error'>
				<Field.Label>Email</Field.Label>
				<Field.Frame>
					<Field.Control type='email' />
				</Field.Frame>
				<Field.Error>Enter an email</Field.Error>
			</Field.Root>
		))
		const input = ui.getByLabelText('Email')
		expect(input.getAttribute('aria-invalid')).toBe('true')
		expect(input.getAttribute('aria-describedby')).toBe('error')
		expect(ui.getByRole('alert').id).toBe('error')
	})

	it('uses the styled tag list without taking ownership of its state', () => {
		const ui = mount(() => (
			<TagInput.Root defaultValue={['Design']}>
				<TagInput.Frame>
					<TagInput.Tags />
					<TagInput.Field aria-label='Tags' />
				</TagInput.Frame>
			</TagInput.Root>
		))
		const input = ui.getByRole('textbox')
		fireEvent.input(input, { target: { value: 'Solid' } })
		flush()
		fireEvent.keyDown(input, { key: 'Enter' })
		flush()
		fireEvent.click(ui.getByRole('button', { name: 'Remove Design' }))
		flush()
		expect(ui.queryByRole('button', { name: 'Remove Design' })).toBeNull()
		expect(ui.getByRole('button', { name: 'Remove Solid' })).toBeDefined()
	})
})

describe('compound interaction composition', () => {
	it('reads externally supplied provider state and preserves tab keyboard navigation', () => {
		const ui = mount(() => {
			const [value, select] = createSignal('one')
			return (
				<Tabs.Provider
					state={{
						get value() {
							return value()
						},
					}}
					actions={{ select }}
					meta={{ id: 'tabs', orientation: 'horizontal', activationMode: 'automatic', dir: 'ltr' }}
				>
					<Tabs.List aria-label='Sections'>
						<Tabs.Trigger value='one'>One</Tabs.Trigger>
						<Tabs.Trigger value='two'>Two</Tabs.Trigger>
					</Tabs.List>
					<Tabs.Content value='one'>First</Tabs.Content>
					<Tabs.Content value='two'>Second</Tabs.Content>
				</Tabs.Provider>
			)
		})
		const one = ui.getByRole('tab', { name: 'One' })
		one.focus()
		fireEvent.keyDown(one, { key: 'ArrowRight' })
		flush()
		expect(ui.getByRole('tabpanel').textContent).toBe('Second')
	})

	it('allows the consumer to cancel accordion trigger behavior', () => {
		const changed = vi.fn()
		const ui = mount(() => (
			<Accordion.Root onValueChange={changed}>
				<Accordion.Item value='one'>
					<Accordion.Header>
						<Accordion.Trigger onClick={event => event.preventDefault()}>One</Accordion.Trigger>
					</Accordion.Header>
					<Accordion.Content>First</Accordion.Content>
				</Accordion.Item>
			</Accordion.Root>
		))
		fireEvent.click(ui.getByRole('button', { name: 'One' }))
		flush()
		expect(changed).not.toHaveBeenCalled()
	})

	it('keeps dialogs closed until their native trigger opens them', async () => {
		const ui = mount(() => (
			<Dialog.Root>
				<Dialog.Trigger>Open</Dialog.Trigger>
				<Dialog.Content tone='sky'>
					<Dialog.Title>Confirm</Dialog.Title>
					<Dialog.Close>Cancel</Dialog.Close>
				</Dialog.Content>
			</Dialog.Root>
		))
		expect(ui.queryByRole('dialog')).toBeNull()
		fireEvent.click(ui.getByRole('button', { name: 'Open' }))
		flush()
		const dialog = ui.getByRole('dialog', { name: 'Confirm' })
		expect(dialog.hasAttribute('tone')).toBe(false)
		fireEvent.click(ui.getByRole('button', { name: 'Cancel' }))
		flush()
		await new Promise<void>(resolve => requestAnimationFrame(() => resolve()))
		await Promise.resolve()
		expect(ui.queryByRole('dialog')).toBeNull()
	})
})

describe('wrapped overlay content', () => {
	it('reads no props outside a tracking scope when a consumer wraps it with omit', () => {
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
		const error = vi.spyOn(console, 'error').mockImplementation(() => undefined)
		const MyDialog = (props: ComponentProps<typeof Dialog.Content>) => (
			<Dialog.Content {...omit(props, 'class')} class='consumer-dialog' />
		)
		const MyDrawer = (props: ComponentProps<typeof Drawer.Content>) => (
			<Drawer.Content {...omit(props, 'class')} side='right' class='consumer-drawer' />
		)
		mount(() => (
			<>
				<Dialog.Root defaultOpen>
					<MyDialog>
						<Dialog.Title>Dialog</Dialog.Title>
					</MyDialog>
				</Dialog.Root>
				<Drawer.Root defaultOpen>
					<MyDrawer>
						<Drawer.Title>Drawer</Drawer.Title>
					</MyDrawer>
				</Drawer.Root>
			</>
		))

		expect([...warn.mock.calls, ...error.mock.calls].map(call => String(call[0]).split('\n')[0])).toEqual([])
	})
})
