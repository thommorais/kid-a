import { Chip as Nude } from '@journ/nude/chip'
import { X } from 'lucide-react'
import type { ComponentPropsWithRef, JSX } from 'react'
import { cn } from './lib/cn'
import { accentText, dim } from './lib/theme'
import { inkTone, solidTones } from './lib/tones'
import { tv } from './lib/tv'
import type { Styled } from '@journ/nude/styled'

const chipRoot = tv({
	base: 'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-xs',
	variants: {
		tone: {
			light: 'bg-journ-paper/60 text-journ-ink',
			ink: inkTone,
			dim: `${dim} ${accentText}`,
			sky: solidTones.sky,
		},
	},
	defaultVariants: { tone: 'light' },
})

type ChipTone = 'light' | 'ink' | 'dim' | 'sky'

type RootProps = ComponentPropsWithRef<'span'> & { tone?: ChipTone }

const Root = ({ tone, className, ...props }: RootProps): JSX.Element => (
	<Nude.Root {...props} className={chipRoot({ tone, class: className })} />
)

const Dot: Styled<'span'> = ({ className, ...props }) => (
	<Nude.Dot aria-hidden {...props} className={cn('size-2.5 rounded-full bg-current', className)} />
)

const Remove = ({ label, className, ...props }: ComponentPropsWithRef<'button'> & { label: string }): JSX.Element => (
	<Nude.Remove
		type='button'
		label={label}
		{...props}
		className={cn(
			'grid size-5 cursor-default place-items-center rounded-full outline-none hover:bg-current/15 focus-visible:outline-2 focus-visible:outline-journ-sky [&>svg]:size-3',
			className,
		)}
	>
		<X />
	</Nude.Remove>
)

type TagProps = ComponentPropsWithRef<typeof Root> & {
	/** Shows a remove button when given. Leave it out for a chip that cannot be dismissed. */
	onRemove?: () => void
	removeLabel?: string
}

const Tag = ({
	onRemove,
	removeLabel = 'Remove',
	tone = 'dim',
	className,
	children,
	...props
}: TagProps): JSX.Element => (
	<Root data-slot='chip-tag' tone={tone} {...props} className={cn(onRemove && 'gap-1 py-1 pr-1 pl-2.5', className)}>
		{children}
		{onRemove && <Remove label={removeLabel} onClick={onRemove} />}
	</Root>
)

const Chip: {
	Root: typeof Root
	Dot: typeof Dot
	Remove: typeof Remove
	Tag: typeof Tag
} = { Root, Dot, Remove, Tag }

export { Chip }
export type { RootProps as ChipProps }
