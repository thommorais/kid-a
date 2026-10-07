import type { ElementType } from 'react'
import { part } from './part'
import type { Styled } from '../styled'

type MenuPrimitive = {
	Portal: ElementType
	Content: ElementType
	Item: ElementType
	Label: ElementType
	Separator: ElementType
}

type MenuParts<P extends MenuPrimitive> = {
	Content: Styled<P['Content']>
	Item: Styled<P['Item']>
	Label: Styled<P['Label']>
	Separator: Styled<P['Separator']>
}

/**
 * Content, Item, Label and Separator for any Radix menu-like primitive
 * (dropdown menu, context menu, select). `slot` prefixes each `data-slot`.
 */
const createMenuParts = <P extends MenuPrimitive>(primitive: P, slot: string): MenuParts<P> => {
	const Portal = primitive.Portal
	const ContentPrimitive = primitive.Content

	const Content: Styled<P['Content']> = props => (
		<Portal>
			<ContentPrimitive data-slot={`${slot}-content`} {...props} />
		</Portal>
	)

	const Item = part<P['Item']>(primitive.Item, `${slot}-item`)
	const Label = part<P['Label']>(primitive.Label, `${slot}-label`)
	const Separator = part<P['Separator']>(primitive.Separator, `${slot}-separator`)

	return { Content, Item, Label, Separator }
}

export { createMenuParts }
