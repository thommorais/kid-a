import { Button as NudeButton, type ButtonProps as NudeButtonProps } from '@journ/nude/button'
import type { JSX, ReactNode } from 'react'
import { cn } from './lib/cn'
import { interactive } from './lib/interactive'
import { controlSize, displayLabel } from './lib/text-styles'
import { control } from './lib/theme'
import { inkTone, solidTones } from './lib/tones'
import { tv, type Recipe } from './lib/tv'
import { Spinner } from './spinner'
import { TouchTarget } from './touch-target'

type ButtonTone = 'neutral' | 'field' | 'coral' | 'yellow' | 'ink' | 'ghost' | 'outline'
type ButtonSize = 'md' | 'lg'
type ButtonVariants = { tone?: ButtonTone; size?: ButtonSize }

const button: Recipe<ButtonVariants> = tv({
	base: [
		interactive,
		'inline-flex items-center justify-center gap-x-2 rounded-full px-4 font-medium',
		'[&>svg]:shrink-0',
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
		size: {
			md: `${controlSize} [&>svg]:size-5 sm:[&>svg]:size-4`,
			lg: `${displayLabel} h-14 gap-x-2.5 px-7 [&>svg]:size-4.5`,
		},
	},
	defaultVariants: { tone: 'neutral', size: 'md' },
})

type ButtonProps = ButtonVariants & NudeButtonProps

const buttonContent = (children: ReactNode, pending = false): JSX.Element => (
	<TouchTarget>
		{pending && <Spinner aria-hidden />}
		{children}
	</TouchTarget>
)

const Button = ({ tone, size, pending = false, className, children, ...props }: ButtonProps): JSX.Element => (
	<NudeButton
		{...(props as NudeButtonProps)}
		pending={pending}
		className={button({
			tone,
			size,
			class: cn(pending && 'aria-busy:pointer-events-none', className),
		})}
	>
		{buttonContent(children, pending)}
	</NudeButton>
)

export { Button, button, buttonContent }
export type { ButtonProps }
