import type { ComponentPropsWithRef, ElementType, JSX } from 'react'
import { cn } from './cn'
import { floatingItem, floatingLabel, floatingSeparator, floatingSurface } from './overlay'
import { usePopEnter } from './use-enter'

type MenuParts = {
	Content: ElementType
	Item: ElementType
	Label: ElementType
	Separator: ElementType
}

type MenuPart<T extends ElementType> = (props: ComponentPropsWithRef<T> & { className?: string }) => JSX.Element

type StyledMenuParts<P extends MenuParts> = {
	Content: MenuPart<P['Content']>
	Item: MenuPart<P['Item']>
	Label: MenuPart<P['Label']>
	Separator: MenuPart<P['Separator']>
}

/** Styled Content, Item, Label and Separator over the nude parts of any menu (dropdown menu, context menu). */
const styleMenuParts = <P extends MenuParts>(parts: P): StyledMenuParts<P> => {
	const ContentPart: ElementType = parts.Content
	const ItemPart: ElementType = parts.Item
	const LabelPart: ElementType = parts.Label
	const SeparatorPart: ElementType = parts.Separator

	const Content: MenuPart<P['Content']> = ({ className, ...props }) => {
		const panel = usePopEnter()

		return <ContentPart ref={panel} sideOffset={6} {...props} className={cn(floatingSurface, className)} />
	}

	const Item: MenuPart<P['Item']> = ({ className, ...props }) => (
		<ItemPart {...props} className={cn(floatingItem, className)} />
	)

	const Label: MenuPart<P['Label']> = ({ className, ...props }) => (
		<LabelPart {...props} className={cn(floatingLabel, className)} />
	)

	const Separator: MenuPart<P['Separator']> = ({ className, ...props }) => (
		<SeparatorPart {...props} className={cn(floatingSeparator, className)} />
	)

	return { Content, Item, Label, Separator }
}

export { styleMenuParts }
export type { MenuPart }
