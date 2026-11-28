import type { Styled } from './styled'
import { part } from './lib/part'
const Root: Styled<'figure'> = part('figure', 'phone-mock')
const Screen: Styled<'div'> = part('div', 'phone-mock-screen')
const Controls: Styled<'div'> = part('div', 'phone-mock-controls')
const Caption: Styled<'figcaption'> = part('figcaption', 'phone-mock-caption')
const PhoneMock: { Root: typeof Root; Screen: typeof Screen; Controls: typeof Controls; Caption: typeof Caption } = {
	Root,
	Screen,
	Controls,
	Caption,
}
export { PhoneMock }
