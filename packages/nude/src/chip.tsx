import type { ComponentPropsWithRef, JSX } from 'react'
import { part } from './lib/part'
import type { Styled } from './styled'

const Root: Styled<'span'> = part('span', 'chip')
const Dot: Styled<'span'> = part('span', 'chip-dot', { 'aria-hidden': true })

/** A small close button for chips that can be dismissed. `label` is the accessible name. */
const Remove = ({ label, ...props }: ComponentPropsWithRef<'button'> & { label: string }): JSX.Element => (
	<button type='button' data-slot='chip-remove' aria-label={label} {...props} />
)

type TagProps = ComponentPropsWithRef<typeof Root> & {
	/** Shows a remove button when given. Leave it out for a chip that cannot be dismissed. */
	onRemove?: () => void
	removeLabel?: string
}

/** A chip with a remove button: the shape of a selected value. */
const Tag = ({ onRemove, removeLabel = 'Remove', children, ...props }: TagProps): JSX.Element => (
	<Root data-slot='chip-tag' {...props}>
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
export type { TagProps as ChipTagProps }
