'use client'

import { createRequiredContext } from '@journ/lift/required-context'
import { useControllableState } from '@journ/lift/use-controllable-state'
import { Slot } from '@radix-ui/react-slot'
import type { ChangeEvent, JSX, ReactNode } from 'react'
import type { Styled } from './styled'

type CharacterCountContextValue = {
	state: { value: string }
	actions: { change: (value: string) => void }
	meta: { max?: number | undefined }
}

const [CharacterCountContext, useCharacterCountContext] = createRequiredContext<CharacterCountContextValue>(
	'CharacterCount.Provider or CharacterCount.Root',
)
const useCharacterCount: () => CharacterCountContextValue = useCharacterCountContext

const isOver = ({ state, meta }: CharacterCountContextValue): boolean =>
	meta.max !== undefined && state.value.length > meta.max

type ProviderProps = CharacterCountContextValue & { children?: ReactNode }

const Provider = ({ state, actions, meta, children }: ProviderProps): JSX.Element => (
	<CharacterCountContext value={{ state, actions, meta }}>{children}</CharacterCountContext>
)

type RootProps = {
	value?: string
	defaultValue?: string
	onValueChange?: (value: string) => void
	max?: number
	children?: ReactNode
}

const Root = ({ value, defaultValue = '', onValueChange, max, children }: RootProps): JSX.Element => {
	const [stored, change] = useControllableState(value, defaultValue, onValueChange)

	return (
		<Provider state={{ value: stored ?? '' }} actions={{ change }} meta={{ max }}>
			{children}
		</Provider>
	)
}

const Frame: Styled<'div'> = props => (
	<div data-slot='character-count' data-over={isOver(useCharacterCount()) || undefined} {...props} />
)

const Control: Styled<typeof Slot> = props => {
	const { state, actions } = useCharacterCount()
	const wiring = {
		value: state.value,
		onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => actions.change(event.target.value),
	}

	return <Slot data-slot='character-count-control' {...props} {...wiring} />
}

const Count: Styled<'span'> = ({ children, ...props }) => {
	const context = useCharacterCount()

	return (
		<span data-slot='character-count-count' data-over={isOver(context) || undefined} {...props}>
			{children ?? context.state.value.length}
		</span>
	)
}

const Max = ({ children, ...props }: React.ComponentPropsWithRef<'span'>): ReactNode => {
	const { meta } = useCharacterCount()
	if (meta.max === undefined) return null

	return (
		<span data-slot='character-count-max' {...props}>
			{children ?? meta.max}
		</span>
	)
}

export { Control, Count, Frame, Max, Provider, Root, useCharacterCount }
export type { CharacterCountContextValue, RootProps }
