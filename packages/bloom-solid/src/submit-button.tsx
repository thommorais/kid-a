import { SubmitButton as Nude, useSubmitButton } from '@journ/nude-solid/submit-button'
import type { ComponentProps, JSX } from '@solidjs/web'
import { omit } from 'solid-js'
import { button, type ButtonTone, type ButtonSize } from './button.jsx'
import { cn } from './lib/cn.js'
import { styledPart } from './lib/styled-part.jsx'
import { TouchTarget } from './touch-target.jsx'
type SubmitButtonFrameProps = ComponentProps<typeof Nude.Frame> & { tone?: ButtonTone; size?: ButtonSize }
const Frame = (props: SubmitButtonFrameProps): JSX.Element => (
	<Nude.Frame
		{...omit(props, 'tone', 'size', 'class', 'children')}
		class={button({ tone: props.tone, size: props.size, class: cn('aria-busy:pointer-events-none', props.class) })}
	>
		<TouchTarget>{props.children}</TouchTarget>
	</Nude.Frame>
)
const Status = (props: ComponentProps<typeof Nude.Status>): JSX.Element => (
	<Nude.Status
		{...props}
		class={cn('inline-flex items-center gap-2 motion-safe:animate-bloom-solid-reveal [&>svg]:size-4', props.class)}
	/>
)
const Label = styledPart<'span'>(Nude.Label, props => cn('whitespace-pre', props.class))
const SubmitButton = { Root: Nude.Root, Provider: Nude.Provider, Frame, Status, Label }
export { SubmitButton, useSubmitButton }
export type { SubmitButtonFrameProps }
export type { SubmitStatus, SubmitButtonContextValue } from '@journ/nude-solid/submit-button'
