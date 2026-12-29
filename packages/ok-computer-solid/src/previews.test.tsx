import { render, type JSX } from '@solidjs/web'
import { fireEvent, within } from '@testing-library/dom'
import { flush } from 'solid-js'
import { beforeAll, describe, expect, it, onTestFinished, vi } from 'vitest'
import { Context, useContextUsage } from './context.jsx'
import { FileTree, type FileNode } from './file-tree.jsx'
import { InlineCitation, useInlineCitation } from './inline-citation.jsx'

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

const mount = (component: () => JSX.Element) => {
	const host = document.createElement('div')
	document.body.append(host)
	const dispose = render(component, host)
	onTestFinished(() => {
		dispose()
		host.remove()
	})
	flush()
	const ui = within(host)
	const click = (name: string | RegExp) => {
		fireEvent.click(ui.getByRole('button', { name }))
		flush()
	}
	return { host, ui, click }
}

describe('Context', () => {
	it('caps usage at the limit and shows it in a meter', () => {
		const Percent = () => <>{useContextUsage().state.percent}% context</>
		const { host, ui, click } = mount(() => (
			<Context.Root used={120} limit={100}>
				<Context.Trigger>
					<Percent />
				</Context.Trigger>
				<Context.Content>
					<Context.Meter />
				</Context.Content>
			</Context.Root>
		))
		const trigger = ui.getByRole('button', { name: '100% context' })
		expect(trigger.getAttribute('aria-expanded')).toBe('false')
		click('100% context')
		expect(trigger.getAttribute('aria-expanded')).toBe('true')
		const meter = host.querySelector('progress')
		expect(meter?.value).toBe(100)
		expect(meter?.getAttribute('aria-label')).toBe('Context used')
	})

	it('treats a zero limit as no usage', () => {
		const Percent = () => <>{String(useContextUsage().state.percent)}</>
		const { host } = mount(() => (
			<Context.Root used={5} limit={0}>
				<Percent />
			</Context.Root>
		))
		expect(host.textContent).toBe('0')
	})
})

describe('InlineCitation', () => {
	it('names the source, links it safely and closes on Escape', () => {
		const { ui, click } = mount(() => (
			<InlineCitation.Root url='https://example.org/post' title='Example' description='A post'>
				<InlineCitation.Trigger />
				<InlineCitation.Content>
					<InlineCitation.Link />
					<InlineCitation.Description />
				</InlineCitation.Content>
			</InlineCitation.Root>
		))
		const trigger = ui.getByRole('button', { name: 'example.org' })
		click('example.org')
		expect(trigger.getAttribute('aria-expanded')).toBe('true')
		const link = ui.getByRole('link', { name: 'Example' })
		expect(link.getAttribute('href')).toBe('https://example.org/post')
		expect(link.getAttribute('rel')).toBe('noopener noreferrer')
		expect(ui.getByText('A post')).toBeTruthy()
		fireEvent.keyDown(document, { key: 'Escape' })
		flush()
		expect(trigger.getAttribute('aria-expanded')).toBe('false')
	})

	it('drops an unsafe link and keeps the label', () => {
		const Name = () => <>{useInlineCitation().state.name}</>
		const { ui, host } = mount(() => (
			<InlineCitation.Root url='javascript:alert(1)'>
				<Name />
				<InlineCitation.Link />
			</InlineCitation.Root>
		))
		expect(host.querySelector('a')?.hasAttribute('href')).toBe(false)
		expect(ui.getByText('javascript:alert(1)', { selector: 'a' })).toBeTruthy()
	})
})

describe('FileTree', () => {
	const files: FileNode[] = [
		{ path: 'src', children: [{ path: 'src/index.ts', status: 'modified' }] },
		{ path: 'README.md' },
	]
	const Nodes = (props: { nodes: readonly FileNode[] }) => (
		<FileTree.List>
			{props.nodes.map(node =>
				node.children ? (
					<FileTree.Folder node={node}>
						<FileTree.FolderTrigger />
						<FileTree.FolderContent>
							<Nodes nodes={node.children} />
						</FileTree.FolderContent>
					</FileTree.Folder>
				) : (
					<FileTree.File node={node} />
				),
			)}
		</FileTree.List>
	)

	it('selects nested files by full path and marks the current one', () => {
		const selected = vi.fn()
		const { ui, click, host } = mount(() => (
			<FileTree.Root defaultOpen={false} selected='README.md' onSelect={selected}>
				<Nodes nodes={files} />
			</FileTree.Root>
		))
		expect(ui.getByRole('button', { name: 'src' }).getAttribute('aria-expanded')).toBe('false')
		click('src')
		click('index.ts')
		expect(selected).toHaveBeenCalledWith('src/index.ts')
		expect(ui.getByRole('button', { name: 'README.md' }).getAttribute('aria-current')).toBe('true')
		expect(host.querySelector('[data-slot="file-tree-file"][data-status="modified"]')?.textContent).toBe('index.ts')
	})
})
