import { Button, type ButtonProps } from '@journ/nude-solid/button'
import { Collapsible } from '@journ/nude-solid/collapsible'
import { part } from '@journ/nude-solid/part'
import type { ComponentProps, JSX } from '@solidjs/web'
import { omit } from 'solid-js'
import { createPartContext } from './lib/part-context.jsx'

type FileNode = {
	path: string
	name?: string
	children?: readonly FileNode[]
	status?: 'added' | 'modified' | 'deleted'
}
type FileTreeContextValue = {
	state: { readonly selected: string | undefined; readonly defaultOpen: boolean }
	actions: { select: (path: string) => void }
}
type FileTreeProps = Omit<JSX.HTMLAttributes<HTMLDivElement>, 'onSelect'> & {
	selected?: string
	onSelect?: (path: string) => void
	/** Whether folders start open. Defaults to true. */
	defaultOpen?: boolean
}

const fileName = (node: FileNode): string => node.name ?? node.path.split('/').pop() ?? node.path

const { Provider, use: useFileTree } = createPartContext<FileTreeContextValue>()
const { Provider: NodeProvider, use: useFileNode } = createPartContext<{ state: { readonly node: FileNode } }>()

const Root = (props: FileTreeProps): JSX.Element => (
	<Provider
		state={{
			get selected() {
				return props.selected
			},
			get defaultOpen() {
				return props.defaultOpen ?? true
			},
		}}
		actions={{ select: path => props.onSelect?.(path) }}
	>
		<div {...omit(props, 'selected', 'onSelect', 'defaultOpen')} data-slot='file-tree' />
	</Provider>
)

const Folder = (props: JSX.LiHTMLAttributes<HTMLLIElement> & { node: FileNode }): JSX.Element => {
	const context = useFileTree()
	return (
		<NodeProvider
			state={{
				get node() {
					return props.node
				},
			}}
		>
			<li {...omit(props, 'node', 'children')} data-slot='file-tree-folder' data-status={props.node.status}>
				<Collapsible.Root defaultOpen={context.state.defaultOpen}>{props.children}</Collapsible.Root>
			</li>
		</NodeProvider>
	)
}

const FolderTrigger = (props: ComponentProps<typeof Collapsible.Trigger>): JSX.Element => {
	const context = useFileNode()
	return (
		<Collapsible.Trigger {...omit(props, 'children')}>
			{props.children ?? fileName(context.state.node)}
		</Collapsible.Trigger>
	)
}

const File = (props: Omit<ButtonProps, 'onClick'> & { node: FileNode }): JSX.Element => {
	const context = useFileTree()
	return (
		<li data-slot='file-tree-item'>
			<Button
				{...omit(props, 'node', 'children')}
				data-slot='file-tree-file'
				data-status={props.node.status}
				aria-current={context.state.selected === props.node.path ? 'true' : undefined}
				onClick={() => context.actions.select(props.node.path)}
			>
				{props.children ?? fileName(props.node)}
			</Button>
		</li>
	)
}

const FileTree = {
	Root,
	Provider,
	List: part('ul', 'file-tree-list'),
	Folder,
	FolderTrigger,
	FolderContent: Collapsible.Content,
	File,
}

export { FileTree, fileName, useFileNode, useFileTree }
export type { FileNode, FileTreeContextValue, FileTreeProps }
