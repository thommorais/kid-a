import { part } from './part.jsx'

const Root = part('div', 'stat')
const Label = part('p', 'stat-label')
const Value = part('p', 'stat-value')
const Hint = part('p', 'stat-hint')

const Stat: {
	Root: typeof Root
	Label: typeof Label
	Value: typeof Value
	Hint: typeof Hint
} = { Root, Label, Value, Hint }

export { Stat }
