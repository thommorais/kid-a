import { Input as NudeInput } from '@journ/nude-solid/input'
import { cn } from './lib/cn.js'
import { styledPart } from './lib/styled-part.jsx'
import { controlSize, fieldRing, fieldText } from './lib/text-styles.js'

const field = `block w-full bg-current/10 px-4 ${controlSize} ${fieldText} ${fieldRing}`
const Input = styledPart<'input'>(NudeInput, props => cn(field, 'rounded-full', props.class))

export { Input, field }
