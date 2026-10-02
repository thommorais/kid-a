import { part } from './lib/part'

const Root = part('div', 'stat')
const Label = part('p', 'stat-label')
const Value = part('p', 'stat-value')
const Hint = part('p', 'stat-hint')

const Stat = { Root, Label, Value, Hint }

export { Stat }
