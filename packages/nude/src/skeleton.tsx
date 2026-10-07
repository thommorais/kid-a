import { part } from './lib/part'
import type { Styled } from './styled'

const Skeleton: Styled<'div'> = part('div', 'skeleton', { 'aria-hidden': true })

export { Skeleton }
