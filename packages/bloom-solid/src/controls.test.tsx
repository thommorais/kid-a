import { createToastStore } from '@journ/nude-solid/toast'
import { render, type JSX } from '@solidjs/web'
import { fireEvent, within } from '@testing-library/dom'
import { flush } from 'solid-js'
import { expect, it, onTestFinished, vi } from 'vitest'
import { IconButton, Markdown, Slider, TextMorph, Toast, ToggleGroup } from './index.js'

const mount = (component: () => JSX.Element) => {
	const host = document.createElement('div')
	document.body.append(host)
	const dispose = render(component, host)
	onTestFinished(() => {
		dispose()
		host.remove()
	})
	flush()
	return within(host)
}

it('keeps an icon action named and clickable without submitting the enclosing form', () => {
	const click = vi.fn()
	const submit = vi.fn()
	const ui = mount(() => (
		<form onSubmit={submit}>
			<IconButton aria-label='Pin' size='lg' tone='outline' onClick={click}>
				<svg aria-hidden='true' />
			</IconButton>
		</form>
	))
	const button = ui.getByRole('button', { name: 'Pin' })
	expect(button.getAttribute('type')).toBe('button')
	expect(button.hasAttribute('tone')).toBe(false)
	expect(button.hasAttribute('size')).toBe(false)
	expect(button.querySelector('[data-slot=touch-target]')?.getAttribute('aria-hidden')).toBe('true')
	fireEvent.click(button)
	expect(click).toHaveBeenCalledOnce()
	expect(submit).not.toHaveBeenCalled()
})

it('selects and deselects independent chips while preserving their accessible names', () => {
	const change = vi.fn()
	const ui = mount(() => (
		<ToggleGroup.Chips type='multiple' defaultValue={['open']} onValueChange={change}>
			<ToggleGroup.Chip value='open'>Open</ToggleGroup.Chip>
			<ToggleGroup.Chip value='assigned'>Assigned</ToggleGroup.Chip>
		</ToggleGroup.Chips>
	))
	fireEvent.click(ui.getByRole('button', { name: 'Assigned', pressed: false }))
	flush()
	expect(ui.getByRole('button', { name: 'Assigned', pressed: true })).toBeTruthy()
	fireEvent.click(ui.getByRole('button', { name: 'Open', pressed: true }))
	flush()
	expect(ui.getByRole('button', { name: 'Open', pressed: false })).toBeTruthy()
	expect(change.mock.calls).toEqual([[['open', 'assigned']], [['assigned']]])
})

it('forwards keyboard changes and their form value through the styled slider', () => {
	const commit = vi.fn()
	const ui = mount(() => (
		<form aria-label='Audio'>
			<Slider.Root name='gain' defaultValue={[2]} min={0} max={10} step={2} onValueCommit={commit}>
				<Slider.Track>
					<Slider.Range />
				</Slider.Track>
				<Slider.Thumb aria-label='Gain' />
			</Slider.Root>
		</form>
	))
	const thumb = ui.getByRole('slider', { name: 'Gain' })
	fireEvent.keyDown(thumb, { key: 'ArrowRight' })
	flush()
	expect(thumb.getAttribute('aria-valuenow')).toBe('4')
	expect(commit).toHaveBeenCalledExactlyOnceWith([4])
	expect(new FormData(ui.getByRole('form') as HTMLFormElement).get('gain')).toBe('4')
})

it('uses caller-supplied Markdown components alongside Bloom defaults', () => {
	const ui = mount(() => (
		<Markdown components={{ h2: props => <h3>{props.children}</h3> }}>{'## Guide\n\nRead [the docs](/docs).'}</Markdown>
	))
	expect(ui.getByRole('heading', { name: 'Guide' }).tagName).toBe('H3')
	const link = ui.getByRole('link', { name: 'the docs' })
	expect(link.getAttribute('href')).toBe('/docs')
	expect(link.classList).toContain('underline')
	expect(link.hasAttribute('node')).toBe(false)
})

it('keeps the full morphing label available to screen readers', () => {
	const ui = mount(() => (
		<TextMorph as='button' class='custom'>
			Send now
		</TextMorph>
	))
	const button = ui.getByRole('button', { name: 'Send now' })
	expect(button.classList).toContain('custom')
	expect(button.querySelector('[data-slot=text-morph-label]')?.classList).toContain('sr-only')
	expect(button.querySelector('[aria-hidden=true]')?.textContent).toBe('Send now')
})

it('combines caller toast icons and classes with the default position and theme class', () => {
	const store = createToastStore()
	const ui = mount(() => (
		<Toast.Provider
			store={store}
			theme='dark'
			icons={{ success: () => <span>✓</span> }}
			toastOptions={{ classes: { title: 'custom-title' } }}
		/>
	))
	store.success('Export complete', { duration: Infinity })
	flush()
	const list = ui.getByRole('list')
	expect(list.classList).toContain('dark')
	expect(list.dataset.yPosition).toBe('top')
	expect(list.dataset.xPosition).toBe('center')
	const item = within(ui.getByRole('listitem'))
	expect(item.getByText('✓')).toBeTruthy()
	expect(item.getByText('Export complete').classList).toContain('custom-title')
})
