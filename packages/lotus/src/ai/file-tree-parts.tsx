'use client'

import type { Styled } from '@journ/nude/styled'
import * as Nude from '@journ/ok-computer/file-tree-parts'
import { ChevronRight } from 'lucide-react'
import type { JSX } from 'react'
import { cn } from '../lib/cn'
import { interactive } from '../lib/interactive'
import { dim } from '../lib/theme'
import { solidTones } from '../lib/tones'
import { useExpand } from '../lib/use-enter'
import { TouchTarget } from '../touch-target'

const row = cn(interactive, 'group flex w-full min-w-0 items-center gap-1.5 rounded-xl px-1.5 text-left text-sm/6')
const statusTones: Record<NonNullable<Nude.FileNode['status']>, string> = {
	added: solidTones.mint,
	modified: dim,
	deleted: solidTones.coral,
}

const Root: typeof Nude.Root = Nude.Root
const Folder: typeof Nude.Folder = Nude.Folder

const List: Styled<'ul'> = ({ className, ...props }) => (
	<Nude.List {...props} className={cn('flex min-w-0 flex-col [&_[data-slot=file-tree-list]]:pl-4', className)} />
)

const FolderTrigger: typeof Nude.FolderTrigger = ({ className, children, ...props }) => {
	const { node } = Nude.useFileNode().state
	return (
		<Nude.FolderTrigger {...props} className={cn(row, className)}>
			<TouchTarget>
				<ChevronRight className='size-3.5 shrink-0 opacity-60 transition-transform group-aria-expanded:rotate-90 motion-reduce:transition-none' />
				<span className='min-w-0 truncate'>{children ?? Nude.fileName(node)}</span>
			</TouchTarget>
		</Nude.FolderTrigger>
	)
}

const FolderContent: Styled<typeof Nude.FolderContent> = ({ className, ...props }) => {
	const element = useExpand<HTMLDivElement>()
	return <Nude.FolderContent ref={element} {...props} className={cn('overflow-hidden', className)} />
}

const File: typeof Nude.File = ({ node, className, children, ...props }) => (
	<Nude.File
		{...props}
		node={node}
		className={cn(row, 'pl-6 aria-current:font-medium aria-current:after:bg-current/10', className)}
	>
		<TouchTarget>
			<span className='min-w-0 truncate group-data-[status=deleted]:line-through'>
				{children ?? Nude.fileName(node)}
			</span>
			{node.status && (
				<span className={cn('ml-auto shrink-0 rounded-full px-1.5 font-mono text-xs/5', statusTones[node.status])}>
					{node.status}
				</span>
			)}
		</TouchTarget>
	</Nude.File>
)

const Nodes = ({ nodes }: { nodes: readonly Nude.FileNode[] }): JSX.Element => (
	<List>
		{nodes.map(node =>
			node.children ? (
				<Folder key={node.path} node={node}>
					<FolderTrigger />
					<FolderContent>
						<Nodes nodes={node.children} />
					</FolderContent>
				</Folder>
			) : (
				<File key={node.path} node={node} />
			),
		)}
	</List>
)

export { File, Folder, FolderContent, FolderTrigger, List, Nodes, Root }
