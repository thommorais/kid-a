import { Textarea as NudeTextarea } from '@journ/nude-solid/textarea'
import { merge } from 'solid-js'
import { field } from './input.jsx'
import { cn } from './lib/cn.js'
import { styledPart } from './lib/styled-part.jsx'

const StyledTextarea = styledPart<'textarea'>(NudeTextarea, props =>
	cn(field, 'resize-y rounded-3xl py-3 sm:py-2.5', props.class),
)
const Textarea: typeof StyledTextarea = props => <StyledTextarea {...merge({ rows: 4 }, props)} />

export { Textarea }
