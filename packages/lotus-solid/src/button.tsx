import { Button as NudeButton, type ButtonProps as NudeButtonProps } from '@journ/nude-solid/button'
import type { JSX } from '@solidjs/web'
import { Show, omit } from 'solid-js'
import { cn } from './lib/cn.js'
import { interactive } from './lib/interactive.js'
import { controlSize, displayLabel } from './lib/text-styles.js'
import { control } from './lib/theme.js'
import { inkTone, solidTones } from './lib/tones.js'
import { tv, type Recipe } from './lib/tv.js'
import { Spinner } from './spinner.jsx'
import { TouchTarget } from './touch-target.jsx'

type ButtonTone = 'neutral' | 'field' | 'coral' | 'yellow' | 'ink' | 'ghost' | 'outline'
type ButtonSize = 'md' | 'lg'
type ButtonVariants = { tone?: ButtonTone; size?: ButtonSize }
type ButtonProps = ButtonVariants & NudeButtonProps

const button: Recipe<ButtonVariants> = tv({
	base: [interactive, 'inline-flex items-center justify-center gap-x-2 rounded-full px-4 font-medium [&>svg]:shrink-0'],
	variants: {
		tone: {
			neutral: solidTones.neutral,
			field: control,
			coral: solidTones.coral,
			yellow: solidTones.yellow,
			ink: inkTone,
			ghost: 'bg-transparent text-inherit',
			outline: 'border border-current/20 bg-transparent text-inherit',
		},
		size: {
			md: `${controlSize} [&>svg]:size-5 sm:[&>svg]:size-4`,
			lg: `${displayLabel} h-14 gap-x-2.5 px-7 [&>svg]:size-4.5`,
		},
	},
	defaultVariants: { tone: 'neutral', size: 'md' },
})

const Button = (props: ButtonProps): JSX.Element => (
	<NudeButton
		{...omit(props, 'tone', 'size', 'class', 'children')}
		class={button({
			tone: props.tone,
			size: props.size,
			class: cn(props.pending && 'aria-busy:pointer-events-none', props.class),
		})}
	>
		<TouchTarget>
			<Show when={props.pending}>
				<Spinner aria-hidden='true' />
			</Show>
			{props.children}
		</TouchTarget>
	</NudeButton>
)

export { Button, button }
export type { ButtonProps, ButtonTone, ButtonSize }
