'use client'

import * as Nude from '@journ/ok-computer/queue-parts'
import { cn } from '../lib/cn'
import { traceLine } from './lib/classes'
import { LineBody } from './lib/line-parts'
import { styledRoot } from './lib/shell'

const Root: typeof Nude.Root = styledRoot(Nude.Root)

const Todo: typeof Nude.Todo = ({ className, children, ...props }) => (
	<Nude.Todo {...props} className={cn(traceLine, className)}>
		<LineBody title={children ?? props.todo.title} />
	</Nude.Todo>
)

export { Root, Todo }
