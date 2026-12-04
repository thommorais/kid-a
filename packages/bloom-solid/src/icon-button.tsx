import { IconButton as NudeIconButton, type IconButtonProps as NudeProps } from '@journ/nude-solid/icon-button'
import type { JSX } from '@solidjs/web'
import { omit } from 'solid-js'
import { interactive } from './lib/interactive.js'
import { inkTone, solidTones } from './lib/tones.js'
import { tv, type Recipe } from './lib/tv.js'
import { TouchTarget } from './touch-target.jsx'

type IconButtonTone = 'neutral' | 'ink' | 'coral' | 'ghost' | 'outline'
type IconButtonSize = 'sm' | 'md' | 'lg'
type IconButtonVariants = { tone?: IconButtonTone; size?: IconButtonSize }

const iconButton: Recipe<IconButtonVariants> = tv({
	base: [interactive, 'rounded-bloom grid shrink-0 place-items-center'],
	variants: {
		tone: {
			neutral: solidTones.neutral,
			ink: inkTone,
			coral: solidTones.coral,
			ghost: 'bg-transparent text-inherit',
			outline: 'border border-current/15 bg-transparent text-inherit',
		},
		size: {
			sm: 'size-8 [&>svg]:size-4',
			md: 'size-9 [&>svg]:size-4',
			lg: 'size-13.5 [&>svg]:size-5',
		},
	},
	defaultVariants: { tone: 'neutral', size: 'md' },
})

type IconButtonProps = NudeProps & IconButtonVariants

const IconButton = (props: IconButtonProps): JSX.Element => (
	<NudeIconButton
		{...omit(props, 'tone', 'size', 'class', 'children')}
		class={iconButton({ tone: props.tone, size: props.size, class: props.class as string | undefined })}
	>
		<TouchTarget>{props.children}</TouchTarget>
	</NudeIconButton>
)

export { IconButton, iconButton }
export type { IconButtonProps }
