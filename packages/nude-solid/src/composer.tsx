import { part } from './part.jsx'

const Root = part('div', 'composer')
const Input = part('input', 'composer-input')

const Composer: {
	Root: typeof Root
	Input: typeof Input
} = { Root, Input }

export { Composer }
