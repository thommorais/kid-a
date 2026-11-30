import { Skeleton as Nude } from '@journ/nude-solid/skeleton'
import { cn } from './lib/cn.js'
import { styledPart } from './lib/styled-part.jsx'

const Skeleton = styledPart<'div'>(Nude, props =>
	cn('h-4 animate-pulse rounded-xl bg-current/10 motion-reduce:animate-none', props.class),
)

export { Skeleton }
