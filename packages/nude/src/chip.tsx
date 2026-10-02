import type { ComponentPropsWithRef } from 'react'
import { part } from './lib/part'

const Root = part('span', 'chip')
const Dot = part('span', 'chip-dot', { 'aria-hidden': true })

/** A small close button for chips that can be dismissed. `label` is the accessible name. */
const Remove = ({ label, ...props }: ComponentPropsWithRef<'button'> & { label: string }) => (
	<button type='button' data-slot='chip-remove' aria-label={label} {...props} />
)

type TagProps = ComponentPropsWithRef<typeof Root> & {
	/** Shows a remove button when given. Leave it out for a chip that cannot be dismissed. */
	onRemove?: () => void
	removeLabel?: string
}

/** A chip with a remove button: the shape of a selected value. */
const Tag = ({ onRemove, removeLabel = 'Remove', children, ...props }: TagProps) => (
	<Root data-slot='chip-tag' {...props}>
		{children}
		{onRemove && <Remove label={removeLabel} onClick={onRemove} />}
	</Root>
)

const Chip = { Root, Dot, Remove, Tag }

export { Chip }
export type { TagProps as ChipTagProps }
