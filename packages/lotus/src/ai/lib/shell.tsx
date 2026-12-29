import type { Styled } from '@journ/nude/styled'
import type * as Nude from '@journ/ok-computer/trace-parts'
import { ChevronRight } from 'lucide-react'
import type { JSX } from 'react'
import { cn } from '../../lib/cn'
import { interactive } from '../../lib/interactive'
import { faintBorder } from '../../lib/theme'
import { useExpand } from '../../lib/use-enter'
import { TouchTarget } from '../../touch-target'
import { stack } from './classes'

type TriggerPart = Styled<typeof Nude.Trigger>
type ContentPart = Styled<typeof Nude.Content>

const styledRoot = <P extends { className?: string }>(Part: (props: P) => JSX.Element): ((props: P) => JSX.Element) => {
	const Root = (props: P): JSX.Element => <Part {...props} className={cn(stack, props.className)} />
	return Root
}

const styledTrigger = (Part: TriggerPart): TriggerPart => {
	const Trigger: TriggerPart = ({ className, children, ...props }) => (
		<Part
			{...props}
			className={cn(interactive, 'group flex w-full min-w-0 items-center gap-2 rounded-xl text-left', className)}
		>
			<TouchTarget>
				<span className='min-w-0 flex-1'>{children}</span>
				<ChevronRight className='size-3.5 shrink-0 opacity-60 transition-transform group-aria-expanded:rotate-90 motion-reduce:transition-none' />
			</TouchTarget>
		</Part>
	)
	return Trigger
}

const styledContent = (Part: typeof Nude.Content): ContentPart => {
	const Content: ContentPart = ({ className, children, ...props }) => {
		const element = useExpand<HTMLDivElement>()
		return (
			<Part ref={element} {...props} className='overflow-hidden'>
				<div className={cn('ml-2 flex min-w-0 flex-col gap-1 border-l py-1 pl-4', faintBorder, className)}>
					{children}
				</div>
			</Part>
		)
	}
	return Content
}

export { styledContent, styledRoot, styledTrigger }
export type { ContentPart, TriggerPart }
