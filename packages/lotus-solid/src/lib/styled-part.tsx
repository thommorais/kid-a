import type { Part } from '@journ/nude-solid/part'
import type { ComponentProps, JSX, ValidComponent } from '@solidjs/web'
import { omit, type Component } from 'solid-js'
import { TouchTarget } from '../touch-target.jsx'

type StyledPartProps<T extends ValidComponent, V> = Omit<ComponentProps<T>, keyof V> &
	V & {
		as?: T
		class?: JSX.ClassValue
	}

type StyledPart<T extends keyof JSX.IntrinsicElements, V> = <E extends ValidComponent = T>(
	props: StyledPartProps<E, V>,
) => JSX.Element

const styledPart = <T extends keyof JSX.IntrinsicElements, V extends object = object>(
	part: Part<T>,
	classes: (props: V & { class?: JSX.ClassValue }) => string,
	variants: readonly (keyof V)[] = [],
): StyledPart<T, V> => {
	const Primitive = part as unknown as Component<Record<string, unknown>>
	const Styled = <E extends ValidComponent = T>(props: StyledPartProps<E, V>): JSX.Element => (
		<Primitive {...omit(props, ...variants)} class={classes(props)} />
	)
	return Styled
}

const pressablePart = <T extends keyof JSX.IntrinsicElements, V extends object = object>(
	part: Part<T>,
	classes: (props: V & { class?: JSX.ClassValue }) => string,
	variants: readonly (keyof V)[] = [],
): StyledPart<T, V> => {
	const Primitive = styledPart(part, classes, variants) as Component<Record<string, unknown>>
	const Styled: StyledPart<T, V> = props => (
		<Primitive {...props}>
			<TouchTarget>{(props as { children?: JSX.Element }).children}</TouchTarget>
		</Primitive>
	)
	return Styled
}

export { styledPart, pressablePart }
export type { StyledPart, StyledPartProps }
