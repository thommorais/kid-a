import { TextMorph as NudeTextMorph, type TextMorphProps as NudeProps } from '@journ/nude-solid/text-morph'
import type { JSX } from '@solidjs/web'
import { omit } from 'solid-js'
import { cn } from './lib/cn.js'

type TextMorphProps = Omit<NudeProps, 'classes'>

const TextMorph = (props: TextMorphProps): JSX.Element => (
	<NudeTextMorph
		{...omit(props, 'class')}
		class={cn('whitespace-pre', props.class)}
		classes={{ label: 'sr-only', char: 'inline-block whitespace-pre' }}
	/>
)

export { TextMorph }
export type { TextMorphProps }
