'use client'

import { createRequiredContext } from '@journ/lift/required-context'
import { useControllableState } from '@journ/lift/use-controllable-state'
import {
	useId,
	useLayoutEffect,
	useRef,
	type ComponentPropsWithRef,
	type JSX,
	type MouseEvent,
	type ReactNode,
} from 'react'
import { useMergedRef } from './lib/merge-refs'
import { usePresence } from './lib/presence'
import { Slot } from './lib/slot'

type DivProps = ComponentPropsWithRef<'div'> & { asChild?: boolean }
type RootProps = DivProps & {
	open?: boolean
	defaultOpen?: boolean
	onOpenChange?: (open: boolean) => void
	disabled?: boolean
}
type TriggerProps = ComponentPropsWithRef<'button'> & { asChild?: boolean }
type ContentProps = DivProps & { forceMount?: boolean }

const [CollapsibleContext, useCollapsible] = createRequiredContext<{
	id: string
	open: boolean
	disabled: boolean
	setOpen: (open: boolean) => void
}>('Collapsible.Root')

const Root = ({
	asChild,
	open,
	defaultOpen = false,
	onOpenChange,
	disabled = false,
	...props
}: RootProps): JSX.Element => {
	const Component = asChild ? Slot : 'div'
	const id = useId()
	const [stored, setOpen] = useControllableState(open, defaultOpen, onOpenChange)
	return (
		<CollapsibleContext value={{ id, open: stored ?? false, disabled, setOpen }}>
			<Component data-state={stored ? 'open' : 'closed'} data-disabled={disabled ? '' : undefined} {...props} />
		</CollapsibleContext>
	)
}

const Trigger = ({ asChild, disabled, onClick, ...props }: TriggerProps): JSX.Element => {
	const Component = asChild ? Slot : 'button'
	const context = useCollapsible()
	const inactive = context.disabled || disabled
	const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
		onClick?.(event)
		if (!inactive && !event.defaultPrevented) context.setOpen(!context.open)
	}
	return (
		<Component
			type='button'
			aria-expanded={context.open}
			aria-controls={context.id}
			data-state={context.open ? 'open' : 'closed'}
			data-disabled={inactive ? '' : undefined}
			disabled={inactive}
			onClick={handleClick}
			{...props}
		/>
	)
}

const Content = ({ asChild, forceMount, ref, children, inert, ...props }: ContentProps): ReactNode => {
	const Component = asChild ? Slot : 'div'
	const { open, disabled, id } = useCollapsible()
	const element = useRef<HTMLDivElement>(null)
	const mergedRef = useMergedRef(element, ref)
	const { present, state } = usePresence(open, element)
	useLayoutEffect(() => {
		const node = element.current
		if (open || !node || !node.contains(node.ownerDocument.activeElement)) return
		const triggers = node.ownerDocument.querySelectorAll<HTMLElement>(`[aria-controls="${id}"]`)
		Array.from(triggers)
			.find(trigger => !node.contains(trigger))
			?.focus()
	}, [open, id])

	const mounted = forceMount || present
	if (asChild && !mounted) return null

	return (
		<Component
			ref={mergedRef}
			id={id}
			data-slot='collapsible-content'
			data-state={state}
			data-disabled={disabled ? '' : undefined}
			inert={inert || (!open && present)}
			hidden={!mounted}
			{...props}
		>
			{mounted ? children : null}
		</Component>
	)
}

export { Root, Trigger, Content }
