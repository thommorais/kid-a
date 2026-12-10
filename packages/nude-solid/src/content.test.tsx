import { render, type JSX } from '@solidjs/web'
import { within } from '@testing-library/dom'
import { animate } from 'animejs'
import { Show, createSignal, flush } from 'solid-js'
import { expect, it, onTestFinished, vi } from 'vitest'
import { Markdown } from './markdown.jsx'
import { Portal } from './portal.jsx'
import { Progress } from './progress.jsx'
import { TextMorph } from './text-morph.jsx'

vi.mock('animejs', () => ({ animate: vi.fn() }))

const mount = (component: () => JSX.Element) => {
	const host = document.createElement('div')
	const dispose = render(component, host)
	onTestFinished(dispose)
	flush()
	return within(host)
}

it('renders Markdown overrides with parsed attributes, children and the source node', () => {
	const [source, setSource] = createSignal('[Start **here**](/guide)')
	const ui = mount(() => (
		<Markdown
			components={{
				a: props => (
					<a href={props.href} data-source={props.node.tagName}>
						{props.children}
					</a>
				),
			}}
		>
			{source()}
		</Markdown>
	))
	const link = ui.getByRole('link', { name: 'Start here' })
	expect(link.getAttribute('href')).toBe('/guide')
	expect(link.dataset.source).toBe('a')
	expect(within(link).getByText('here').tagName).toBe('STRONG')
	setSource('## Updated')
	flush()
	expect(ui.queryByRole('link')).toBeNull()
	expect(ui.getByRole('heading', { level: 2 }).textContent).toBe('Updated')
})

it.each([false, true])('updates TextMorph characters and the readable label with reduced motion %s', reduced => {
	vi.spyOn(window, 'matchMedia').mockReturnValue({ matches: reduced } as MediaQueryList)
	vi.mocked(animate).mockClear()
	const [text, setText] = createSignal('A🌱')
	const ui = mount(() => <TextMorph as='button'>{text()}</TextMorph>)
	const button = ui.getByRole('button', { name: 'A🌱' })
	expect(animate).not.toHaveBeenCalled()
	setText('A🌼!')
	flush()
	expect(ui.getByRole('button', { name: 'A🌼!' })).toBe(button)
	const chars = [...button.querySelectorAll('[aria-hidden=true] [data-char]')]
	expect(chars.map(char => char.textContent)).toEqual(['A', '🌼', '!'])
	expect(vi.mocked(animate).mock.calls.map(([target]) => target)).toEqual(reduced ? [] : chars.slice(1))
})

it('mounts portal children in the requested container and removes them with the owner', () => {
	const target = document.createElement('aside')
	const [visible, setVisible] = createSignal(true)
	const ui = mount(() => (
		<Show when={visible()}>
			<Portal mount={target}>
				<button>Dismiss</button>
			</Portal>
		</Show>
	))
	expect(ui.queryByRole('button')).toBeNull()
	expect(within(target).getByRole('button', { name: 'Dismiss' })).toBeTruthy()
	setVisible(false)
	flush()
	expect(target.childElementCount).toBe(0)
})

it('clamps native progress and removes its value when progress becomes unknown', () => {
	const [value, setValue] = createSignal<number | null>(20)
	const [max, setMax] = createSignal(10)
	const ui = mount(() => <Progress value={value()} max={max()} aria-label='Upload' />)
	const progress = ui.getByRole('progressbar', { name: 'Upload' })
	expect(progress.getAttribute('value')).toBe('10')
	setMax(0)
	setValue(-1)
	flush()
	expect(progress.getAttribute('max')).toBe('1')
	expect(progress.getAttribute('value')).toBe('0')
	setValue(null)
	flush()
	expect(progress.hasAttribute('value')).toBe(false)
})
