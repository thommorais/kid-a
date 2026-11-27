import { dynamic, type ComponentProps, type JSX, type ValidComponent } from '@solidjs/web'
import { merge, omit } from 'solid-js'

type PartProps<T extends ValidComponent> = ComponentProps<T> & { as?: T }
type Part<T extends keyof JSX.IntrinsicElements> = <E extends ValidComponent = T>(props: PartProps<E>) => JSX.Element

const part = <T extends keyof JSX.IntrinsicElements>(
	element: T,
	slot: string,
	defaults?: Partial<JSX.IntrinsicElements[T]>,
): Part<T> => {
	const Part = <E extends ValidComponent = T>(props: PartProps<E>): JSX.Element => {
		const Element = dynamic(() => props.as ?? element)
		return (
			<Element {...(merge(defaults ?? {}, omit(props, 'as')) as unknown as ComponentProps<T | E>)} data-slot={slot} />
		)
	}
	return Part
}

export { part }
export type { Part, PartProps }
