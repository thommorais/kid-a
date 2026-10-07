import { part } from './lib/part'
import type { Styled } from './styled'

const Root: Styled<'div'> = part('div', 'composer')
const Input: Styled<'input'> = part('input', 'composer-input')

const Composer: {
	Root: typeof Root
	Input: typeof Input
} = { Root, Input }

export { Composer }
