import { part } from './lib/part'
import type { Styled } from './styled'

const Root: Styled<'div'> = part('div', 'stat')
const Label: Styled<'p'> = part('p', 'stat-label')
const Value: Styled<'p'> = part('p', 'stat-value')
const Hint: Styled<'p'> = part('p', 'stat-hint')

const Stat: {
	Root: typeof Root
	Label: typeof Label
	Value: typeof Value
	Hint: typeof Hint
} = { Root, Label, Value, Hint }

export { Stat }
