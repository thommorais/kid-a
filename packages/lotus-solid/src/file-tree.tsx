import { FileTree as Nude, fileName, useFileNode, useFileTree, type FileNode } from '@journ/ok-computer-solid/file-tree'
import type { ComponentProps, JSX } from '@solidjs/web'
import { For, omit, Show } from 'solid-js'
import { cn } from './lib/cn.js'
import { ChevronRight } from './lib/icons.jsx'
import { interactive } from './lib/interactive.js'
import { createMotion, expand } from '@journ/nude-solid/motion'
import { dim } from './lib/theme.js'
import { solidTones } from './lib/tones.js'
import { TouchTarget } from './touch-target.jsx'

const row = cn(interactive, 'group flex w-full min-w-0 items-center gap-1.5 rounded-xl px-1.5 text-left text-sm/6')
const statusTones: Record<NonNullable<FileNode['status']>, string> = {
	added: solidTones.mint,
	modified: dim,
	deleted: solidTones.coral,
}

const List = (props: ComponentProps<typeof Nude.List>): JSX.Element => (
	<Nude.List
		{...omit(props, 'class')}
		class={cn('flex min-w-0 flex-col [&_[data-slot=file-tree-list]]:pl-4', props.class)}
	/>
)
const FolderTrigger = (props: ComponentProps<typeof Nude.FolderTrigger>): JSX.Element => {
	const context = useFileNode()
	return (
		<Nude.FolderTrigger {...omit(props, 'class', 'children')} class={cn(row, props.class)}>
			<TouchTarget>
				<ChevronRight class='size-3.5 shrink-0 opacity-60 transition-transform group-aria-expanded:rotate-90 motion-reduce:transition-none' />
				<span class='min-w-0 truncate'>{props.children ?? fileName(context.state.node)}</span>
			</TouchTarget>
		</Nude.FolderTrigger>
	)
}
const FolderContent = (props: ComponentProps<typeof Nude.FolderContent>): JSX.Element => {
	const motion = createMotion(expand)
	return (
		<Nude.FolderContent
			{...omit(props, 'class')}
			ref={[props.ref, motion]}
			class={cn('overflow-hidden', props.class)}
		/>
	)
}
const File = (props: ComponentProps<typeof Nude.File>): JSX.Element => (
	<Nude.File
		{...omit(props, 'class', 'children')}
		class={cn(row, 'pl-6 aria-current:font-medium aria-current:after:bg-current/10', props.class)}
	>
		<TouchTarget>
			<span class='min-w-0 truncate group-data-[status=deleted]:line-through'>
				{props.children ?? fileName(props.node)}
			</span>
			<Show when={props.node.status}>
				{status => (
					<span class={cn('ml-auto shrink-0 px-1.5 font-mono text-xs/5 rounded-full', statusTones[status()])}>
						{status()}
					</span>
				)}
			</Show>
		</TouchTarget>
	</Nude.File>
)
const Nodes = (props: { nodes: readonly FileNode[] }): JSX.Element => (
	<List>
		<For each={props.nodes}>
			{node => (
				<Show when={node.children} fallback={<File node={node} />}>
					{children => (
						<Nude.Folder node={node}>
							<FolderTrigger />
							<FolderContent>
								<Nodes nodes={children()} />
							</FolderContent>
						</Nude.Folder>
					)}
				</Show>
			)}
		</For>
	</List>
)

const FileTree = {
	Root: Nude.Root,
	Provider: Nude.Provider,
	List,
	Folder: Nude.Folder,
	FolderTrigger,
	FolderContent,
	File,
	Nodes,
}

export { FileTree, fileName, useFileNode, useFileTree }
export type { FileNode, FileTreeContextValue, FileTreeProps } from '@journ/ok-computer-solid/file-tree'
