import { Button as NudeButton, type ButtonProps as NudeButtonProps } from '@journ/nude/button'
import type { JSX, ReactNode } from 'react'
import { cn } from './lib/cn'
import { interactive } from './lib/interactive'
import { controlSize } from './lib/text-styles'
import { control } from './lib/theme'
import { inkTone, solidTones } from './lib/tones'
import { tv, type Recipe } from './lib/tv'
import { Spinner } from './spinner'
import { TouchTarget } from './touch-target'

type ButtonTone = 'neutral' | 'field' | 'coral' | 'yellow' | 'ink' | 'ghost' | 'outline'

const button: Recipe<{ tone?: ButtonTone }> = tv({
	base: [
		interactive,
		controlSize,
		'rounded-bloom inline-flex items-center justify-center gap-x-2 px-4 font-medium',
		'[&>svg]:size-5 [&>svg]:shrink-0 sm:[&>svg]:size-4',
	],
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
	},
	defaultVariants: { tone: 'neutral' },
})

type ButtonProps = { tone?: ButtonTone } & NudeButtonProps

const buttonContent = (children: ReactNode, pending = false): JSX.Element => (
	<TouchTarget>
		{pending && <Spinner aria-hidden />}
		{children}
	</TouchTarget>
)

const Button = ({ tone, pending = false, className, children, ...props }: ButtonProps): JSX.Element => (
	<NudeButton
		{...(props as NudeButtonProps)}
		pending={pending}
		className={button({ tone, class: cn(pending && 'aria-busy:pointer-events-none', className) })}
	>
		{buttonContent(children, pending)}
	</NudeButton>
)

export { Button, button, buttonContent }
export type { ButtonProps }
