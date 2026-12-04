import { part } from './lib/part'
import type { Styled } from './styled'

const Root: Styled<'div'> = part('div', 'native-select')
const Control: Styled<'select'> = part('select', 'native-select-control')
const Option: Styled<'option'> = part('option', 'native-select-option')
const OptGroup: Styled<'optgroup'> = part('optgroup', 'native-select-optgroup')
/** Holds the caller's chevron. Hidden from assistive tech because the select already says what it is. */
const Icon: Styled<'span'> = part('span', 'native-select-icon', { 'aria-hidden': true })

const NativeSelect: {
	Root: typeof Root
	Control: typeof Control
	Option: typeof Option
	OptGroup: typeof OptGroup
	Icon: typeof Icon
} = { Root, Control, Option, OptGroup, Icon }

export { NativeSelect }
