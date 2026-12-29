import type { JSX } from '@solidjs/web'
import { createContext, useContext, type ParentProps } from 'solid-js'

/** A compound's context with its Provider, which passes its own props through as the value. */
export const createPartContext = <T extends object>(fallback?: T) => {
	const Context = createContext<T>(fallback as T)
	const use = (): T => useContext(Context)
	const Provider = (props: ParentProps<T>): JSX.Element => <Context value={props}>{props.children}</Context>
	return { Provider, use }
}
