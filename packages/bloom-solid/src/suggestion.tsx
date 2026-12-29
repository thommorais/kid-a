import { Suggestions as Nude, useSuggestions } from '@journ/ok-computer-solid/suggestion'
import type { ComponentProps, JSX } from '@solidjs/web'
import { omit } from 'solid-js'
import { button } from './button.jsx'
import { cn } from './lib/cn.js'
import { TouchTarget } from './touch-target.jsx'

const Root = (props: ComponentProps<typeof Nude.Root>): JSX.Element => (
	<Nude.Root {...omit(props, 'class')} class={cn('flex flex-wrap gap-2', props.class)} />
)
const Item = (props: ComponentProps<typeof Nude.Item>): JSX.Element => (
	<Nude.Item
		{...omit(props, 'class', 'children')}
		class={button({ tone: 'outline', class: cn('font-normal', props.class) })}
	>
		<TouchTarget>{props.children ?? props.prompt}</TouchTarget>
	</Nude.Item>
)

const Suggestions = { Root, Provider: Nude.Provider, Item }

export { Suggestions, useSuggestions }
export type { SuggestionsContextValue, SuggestionsProps } from '@journ/ok-computer-solid/suggestion'
