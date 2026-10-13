import { IconButton as NudeIconButton } from '@journ/nude/icon-button'
import type { ComponentPropsWithRef, JSX } from 'react'
import { interactive } from './lib/interactive'
import { tv, type Recipe } from './lib/tv'
import { TouchTarget } from './touch-target'
import { inkTone, solidTones } from './lib/tones'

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

type IconButtonProps = ComponentPropsWithRef<'button'> & IconButtonVariants

const IconButton = ({ tone, size, className, children, type = 'button', ...props }: IconButtonProps): JSX.Element => (
	<NudeIconButton type={type} {...props} className={iconButton({ tone, size, class: className })}>
		<TouchTarget>{children}</TouchTarget>
	</NudeIconButton>
)

export { IconButton, iconButton }
export type { IconButtonProps }
