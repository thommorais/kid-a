import { TagInput as Nude, useTagInput } from '@journ/nude-solid/tag-input'
import type { ComponentProps, JSX } from '@solidjs/web'
import { For, omit } from 'solid-js'
import { cn } from './lib/cn.js'
import { Close } from './lib/icons.jsx'
import { pressReset } from './lib/interactive.js'
import { composerRoot, composerInput } from './composer.jsx'
import { accentText, dim } from './lib/theme.js'

const Root = Nude.Root
const Provider = Nude.Provider
const Frame = (props: ComponentProps<typeof Nude.Frame>): JSX.Element => (
	<Nude.Frame {...props} class={composerRoot(cn('flex-wrap rounded-3xl', props.class))} />
)
const Field = (props: ComponentProps<typeof Nude.Field>): JSX.Element => (
	<Nude.Field {...props} class={composerInput(cn('min-w-24', props.class))} />
)
const Tag = (props: ComponentProps<typeof Nude.Tag>): JSX.Element => (
	<Nude.Tag
		{...props}
		class={cn(
			dim,
			accentText,
			'inline-flex items-center gap-1 rounded-full py-1 pr-1 pl-2.5 font-mono text-xs',
			props.class,
		)}
	/>
)
const Remove = (props: ComponentProps<typeof Nude.Remove>): JSX.Element => (
	<Nude.Remove
		{...omit(props, 'class', 'children')}
		class={cn(
			pressReset,
			'grid size-5 cursor-default place-items-center rounded-full outline-none hover:bg-current/15 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-journ-focus disabled:opacity-50',
			props.class,
		)}
	>
		{props.children ?? <Close class='size-3' />}
	</Nude.Remove>
)
const Tags = (): JSX.Element => {
	const context = useTagInput()
	return (
		<For each={context.state.tags}>
			{tag => (
				<Tag value={tag}>
					{tag}
					<Remove />
				</Tag>
			)}
		</For>
	)
}
const TagInput = { Root, Provider, Frame, Field, Tag, Remove, Tags }

export { TagInput, useTagInput }
export type { TagInputProps, TagInputContextValue, TagFieldProps } from '@journ/nude-solid/tag-input'
