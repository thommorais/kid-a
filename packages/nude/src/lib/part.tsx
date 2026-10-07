import { createElement, type ComponentPropsWithRef, type ElementType } from 'react'
import type { Styled } from '../styled'

/** A part that tags its element with `data-slot` and applies default props. Props given by the caller win. */
const part = <T extends ElementType>(
	element: T,
	slot: string,
	defaults?: Partial<ComponentPropsWithRef<T>>,
): Styled<T> => {
	const Part: Styled<T> = props => createElement(element as ElementType, { 'data-slot': slot, ...defaults, ...props })

	return Part
}

export { part }
