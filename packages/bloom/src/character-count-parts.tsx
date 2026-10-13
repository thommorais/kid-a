import * as Nude from '@journ/nude/character-count-parts'
import { cn } from './lib/cn'
import type { Styled } from '@journ/nude/styled'

const useCharacterCount: typeof Nude.useCharacterCount = Nude.useCharacterCount

const Provider: typeof Nude.Provider = Nude.Provider
const Root: typeof Nude.Root = Nude.Root
const Control: typeof Nude.Control = Nude.Control

type RootProps = Nude.RootProps
type CharacterCountContextValue = Nude.CharacterCountContextValue

const readout = 'font-mono text-[0.625rem]/[0.875rem] tracking-wider tabular-nums opacity-60'

const Frame: Styled<'div'> = ({ className, ...props }) => (
	<Nude.Frame {...props} className={cn('flex flex-col gap-2', className)} />
)

const Count: Styled<'span'> = ({ className, ...props }) => (
	<Nude.Count {...props} className={cn(readout, 'data-over:text-bloom-coral data-over:opacity-100', className)} />
)

const Max: typeof Nude.Max = ({ className, ...props }) => (
	<Nude.Max {...props} className={cn(readout, "before:mx-1 before:content-['/']", className)} />
)

export { Control, Count, Frame, Max, Provider, Root, useCharacterCount }
export type { CharacterCountContextValue, RootProps }
