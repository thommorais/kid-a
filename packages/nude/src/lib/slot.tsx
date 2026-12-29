'use client'

import { Fragment, cloneElement, isValidElement, type HTMLAttributes, type ReactElement, type Ref } from 'react'
import { useMergedRef } from './merge-refs'

type SlotProps = HTMLAttributes<HTMLElement> & { ref?: Ref<HTMLElement> }
type ChildProps = SlotProps & Record<string, unknown>
type Handler = (...args: unknown[]) => unknown

const mergeProps = (slot: SlotProps, child: ChildProps): ChildProps => {
	const props: ChildProps = { ...slot, ...child }
	for (const [name, handler] of Object.entries(slot)) {
		if (!/^on[A-Z]/.test(name) || typeof handler !== 'function') continue
		const childHandler = child[name]
		if (typeof childHandler !== 'function') {
			props[name] = handler
			continue
		}
		props[name] = (...args: unknown[]) => {
			const result = (childHandler as Handler)(...args)
			const slotHandler = handler as Handler
			slotHandler(...args)
			return result
		}
	}
	if (slot.className || child.className) props.className = [slot.className, child.className].filter(Boolean).join(' ')
	if (slot.style || child.style) props.style = { ...slot.style, ...child.style }
	return props
}

const Slot = ({ children, ref, ...props }: SlotProps): ReactElement | null => {
	const child = isValidElement<ChildProps>(children) ? children : null
	const childRef = child?.props.ref
	const mergedRef = useMergedRef(ref, childRef)
	if (!child) {
		if (children || children === 0) throw new Error('Slot expects a single React element.')
		return null
	}
	const merged = mergeProps(props, child.props)
	if (child.type !== Fragment) merged.ref = ref ? mergedRef : childRef
	return cloneElement(child, merged)
}

export { Slot }
