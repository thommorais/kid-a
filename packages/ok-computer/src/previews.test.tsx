import { fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { Context, useContextUsage } from './context'
import { FileTree, type FileNode } from './file-tree'
import { InlineCitation } from './inline-citation'

const button = (name: string) => screen.getByRole('button', { name })

describe('Context', () => {
	const Percent = () => `${useContextUsage().state.percent}% context`

	it('caps usage at the limit and shows it in a meter', () => {
		render(
			<Context.Root used={120} limit={100}>
				<Context.Trigger>
					<Percent />
				</Context.Trigger>
				<Context.Content>
					<Context.Meter />
				</Context.Content>
			</Context.Root>,
		)
		expect(button('100% context').getAttribute('aria-expanded')).toBe('false')
		fireEvent.click(button('100% context'))
		const meter = screen.getByRole<HTMLProgressElement>('progressbar', { name: 'Context used' })
		expect(meter.value).toBe(100)
	})

	it('treats a zero limit as no usage', () => {
		render(
			<Context.Root used={5} limit={0}>
				<Percent />
			</Context.Root>,
		)
		expect(screen.getByText('0% context')).toBeTruthy()
	})
})

describe('InlineCitation', () => {
	it('names the source, links it safely and closes on Escape', () => {
		render(
			<InlineCitation.Root url='https://example.org/post' title='Example' description='A post'>
				<InlineCitation.Trigger />
				<InlineCitation.Content>
					<InlineCitation.Link />
					<InlineCitation.Description />
				</InlineCitation.Content>
			</InlineCitation.Root>,
		)
		const trigger = button('example.org')
		expect(trigger.getAttribute('data-slot')).toBe('inline-citation-trigger')
		fireEvent.click(trigger)
		const link = screen.getByRole('link', { name: 'Example' })
		expect(link.getAttribute('href')).toBe('https://example.org/post')
		expect(link.getAttribute('rel')).toBe('noopener noreferrer')
		expect(screen.getByText('A post')).toBeTruthy()
		fireEvent.keyDown(document, { key: 'Escape' })
		expect(trigger.getAttribute('aria-expanded')).toBe('false')
	})

	it('drops an unsafe link and keeps the label', () => {
		render(
			<InlineCitation.Root url='javascript:alert(1)'>
				<InlineCitation.Link />
			</InlineCitation.Root>,
		)
		expect(screen.getByText('javascript:alert(1)').hasAttribute('href')).toBe(false)
	})
})

describe('FileTree', () => {
	const files: FileNode[] = [
		{ path: 'src', children: [{ path: 'src/index.ts', status: 'modified' }] },
		{ path: 'README.md' },
	]
	const Nodes = ({ nodes }: { nodes: readonly FileNode[] }) => (
		<FileTree.List>
			{nodes.map(node =>
				node.children ? (
					<FileTree.Folder key={node.path} node={node}>
						<FileTree.FolderTrigger />
						<FileTree.FolderContent>
							<Nodes nodes={node.children} />
						</FileTree.FolderContent>
					</FileTree.Folder>
				) : (
					<FileTree.File key={node.path} node={node} />
				),
			)}
		</FileTree.List>
	)

	it('selects nested files by full path and marks the current one', () => {
		const onSelect = vi.fn()
		const Tree = () => {
			const [selected, setSelected] = useState('README.md')
			return (
				<FileTree.Root
					defaultOpen={false}
					selected={selected}
					onSelect={path => {
						onSelect(path)
						setSelected(path)
					}}
				>
					<Nodes nodes={files} />
				</FileTree.Root>
			)
		}
		render(<Tree />)
		expect(button('README.md').getAttribute('aria-current')).toBe('true')
		expect(button('src').getAttribute('aria-expanded')).toBe('false')
		fireEvent.click(button('src'))
		fireEvent.click(button('index.ts'))
		expect(onSelect).toHaveBeenCalledWith('src/index.ts')
		expect(button('index.ts').getAttribute('aria-current')).toBe('true')
		expect(button('index.ts').getAttribute('data-status')).toBe('modified')
		expect(button('README.md').hasAttribute('aria-current')).toBe(false)
	})

	it('opens folders by default', () => {
		render(
			<FileTree.Root>
				<Nodes nodes={files} />
			</FileTree.Root>,
		)
		expect(button('index.ts')).toBeTruthy()
	})
})
