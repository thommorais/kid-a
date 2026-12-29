'use client'

import { createRequiredContext } from '@journ/lift/required-context'
import { Button } from '@journ/nude/button'
import * as Collapsible from '@journ/nude/collapsible-parts'
import { part } from '@journ/nude/lib/part'
import type { Styled } from '@journ/nude/styled'
import { fileName, type FileNode } from '@journ/ok-computer-core/rules'
import type { ComponentPropsWithRef, JSX } from 'react'
import type { ActionProps } from './lib/button-props'

type FileTreeContextValue = {
	state: { selected: string | undefined; defaultOpen: boolean }
	actions: { select: (path: string) => void }
}
type FileNodeContextValue = { state: { node: FileNode } }
type RootProps = Omit<ComponentPropsWithRef<'div'>, 'onSelect'> & {
	selected?: string
	onSelect?: (path: string) => void
	/** Whether folders start open. Defaults to true. */
	defaultOpen?: boolean
}

const [TreeContext, useTreeContext] = createRequiredContext<FileTreeContextValue>('FileTree.Root')
const useFileTree: () => FileTreeContextValue = useTreeContext
const [NodeContext, useNodeContext] = createRequiredContext<FileNodeContextValue>('FileTree.Folder')
const useFileNode: () => FileNodeContextValue = useNodeContext

const Root = ({ selected, onSelect, defaultOpen = true, ...props }: RootProps): JSX.Element => (
	<TreeContext value={{ state: { selected, defaultOpen }, actions: { select: path => onSelect?.(path) } }}>
		<div data-slot='file-tree' {...props} />
	</TreeContext>
)

const List: Styled<'ul'> = part('ul', 'file-tree-list')

type FolderProps = ComponentPropsWithRef<'li'> & { node: FileNode }

const Folder = ({ node, children, ...props }: FolderProps): JSX.Element => {
	const { state } = useFileTree()
	return (
		<NodeContext value={{ state: { node } }}>
			<li data-slot='file-tree-folder' data-status={node.status} {...props}>
				<Collapsible.Root defaultOpen={state.defaultOpen}>{children}</Collapsible.Root>
			</li>
		</NodeContext>
	)
}

const FolderTrigger: Styled<typeof Collapsible.Trigger> = ({ children, ...props }) => {
	const { state } = useFileNode()
	return (
		<Collapsible.Trigger data-slot='collapsible-trigger' {...props}>
			{children ?? fileName(state.node)}
		</Collapsible.Trigger>
	)
}
const FolderContent: typeof Collapsible.Content = Collapsible.Content

type FileProps = ActionProps & { node: FileNode }

const File = ({ node, children, ...props }: FileProps): JSX.Element => {
	const { state, actions } = useFileTree()
	return (
		<li data-slot='file-tree-item'>
			<Button
				data-slot='file-tree-file'
				data-status={node.status}
				{...props}
				aria-current={state.selected === node.path ? 'true' : undefined}
				onClick={() => actions.select(node.path)}
			>
				{children ?? fileName(node)}
			</Button>
		</li>
	)
}

export { File, fileName, Folder, FolderContent, FolderTrigger, List, Root, useFileNode, useFileTree }
export type { FileNode, FileNodeContextValue, FileProps, FileTreeContextValue, FolderProps, RootProps }
