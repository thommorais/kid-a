import { defaultEfforts, ModelSelector as Nude } from '@journ/ok-computer-solid/model-selector'
import type { ComponentProps, JSX } from '@solidjs/web'
import { omit } from 'solid-js'
import { cn } from './lib/cn.js'
import { fieldRing } from './lib/text-styles.js'
import { control } from './lib/theme.js'

const Root = (props: ComponentProps<typeof Nude.Root>): JSX.Element => (
	<Nude.Root {...omit(props, 'class')} class={cn('flex flex-wrap items-center gap-2', props.class)} />
)
const Select = (props: ComponentProps<typeof Nude.Select>): JSX.Element => (
	<Nude.Select
		{...omit(props, 'class')}
		class={cn('rounded-bloom py-1 pr-6 pl-2 text-sm/6', control, fieldRing, props.class)}
	/>
)

const ModelSelector = { Root, Select }

export { defaultEfforts, ModelSelector }
export type { ModelOption, ModelSelectProps } from '@journ/ok-computer-solid/model-selector'
