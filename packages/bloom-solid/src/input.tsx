import { Input as NudeInput } from '@journ/nude-solid/input'
import { cn } from './lib/cn.js'
import { styledPart } from './lib/styled-part.jsx'
import { controlSize, fieldRing, fieldText } from './lib/text-styles.js'
import { control } from './lib/theme.js'

const field = `block w-full rounded-bloom px-3 ${control} ${controlSize} ${fieldText} ${fieldRing}`
const Input = styledPart<'input'>(NudeInput, props => cn(field, props.class))

export { Input, field }
