import { createElement, type ComponentPropsWithRef, type ElementType, type ReactNode } from 'react'

/** A part that tags its element with `data-slot` and applies default props. Props given by the caller win. */
const part = <T extends ElementType>(element: T, slot: string, defaults?: Partial<ComponentPropsWithRef<T>>) => {
	const Part = (props: ComponentPropsWithRef<T>): ReactNode =>
		createElement(element as ElementType, { 'data-slot': slot, ...defaults, ...props })

	return Part
}

export { part }
