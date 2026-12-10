import { DescriptionList as Nude } from '@journ/nude-solid/description-list'
import { cn } from './lib/cn.js'
import { styledPart } from './lib/styled-part.jsx'

const Root = styledPart<'dl'>(Nude.Root, props =>
	cn('grid grid-cols-1 text-sm/6 sm:grid-cols-[minmax(8rem,1fr)_3fr]', props.class),
)
const Term = styledPart<'dt'>(Nude.Term, props =>
	cn('border-t border-current/10 pt-3 font-mono text-xs uppercase opacity-60 sm:py-3', props.class),
)
const Details = styledPart<'dd'>(Nude.Details, props =>
	cn('pb-3 sm:border-t sm:border-current/10 sm:py-3', props.class),
)
const DescriptionList = { Root, Term, Details }

export { DescriptionList }
