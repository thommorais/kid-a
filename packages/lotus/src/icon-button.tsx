import { IconButton as NudeIconButton } from '@journ/nude/icon-button'
import type { ComponentPropsWithRef } from 'react'
import { interactive } from './lib/interactive'
import { tv, type VariantProps } from './lib/tv'
import { TouchTarget } from './touch-target'
import { inkTone, solidTones } from './lib/tones'

const iconButton = tv({
	base: [interactive, 'grid shrink-0 place-items-center rounded-full'],
	variants: {
		tone: {
			neutral: solidTones.neutral,
			ink: inkTone,
			coral: solidTones.coral,
			ghost: 'bg-current/10 text-inherit',
		},
		size: {
			sm: 'size-8 [&>svg]:size-4',
			md: 'size-10 [&>svg]:size-5',
		},
	},
	defaultVariants: { tone: 'neutral', size: 'md' },
})

type IconButtonProps = ComponentPropsWithRef<'button'> & VariantProps<typeof iconButton>

const IconButton = ({ tone, size, className, children, type = 'button', ...props }: IconButtonProps) => (
	<NudeIconButton type={type} {...props} className={iconButton({ tone, size, class: className })}>
		<TouchTarget>{children}</TouchTarget>
	</NudeIconButton>
)

export { IconButton, iconButton }
export type { IconButtonProps }
