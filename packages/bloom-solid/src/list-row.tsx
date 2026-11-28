import { ListRow as Nude } from '@journ/nude-solid/list-row'
import { cn } from './lib/cn.js'
import { interactive } from './lib/interactive.js'
import { pressablePart, styledPart, type StyledPartProps } from './lib/styled-part.jsx'
import { mutedText } from './lib/text-styles.js'
import { dim, line, surface } from './lib/theme.js'
import { tv } from './lib/tv.js'

type ListRowTone = 'surface' | 'soft' | 'outline'
type ListRowVariants = { tone?: ListRowTone }
const listRow = tv({
	base: 'flex w-full items-center text-left',
	variants: {
		tone: {
			surface: `${surface} rounded-bloom gap-3 px-4 py-3`,
			soft: `${dim} rounded-bloom gap-2 px-3 py-2.5`,
			outline: `${line} rounded-bloom min-h-14 gap-3 border px-4 py-3`,
		},
	},
	defaultVariants: { tone: 'surface' },
})
const Root = styledPart<'div', ListRowVariants>(
	Nude.Root,
	props => listRow({ tone: props.tone, class: cn(props.class) }),
	['tone'],
)
const Button = pressablePart<'button', ListRowVariants>(
	Nude.Button,
	props => listRow({ tone: props.tone, class: cn(interactive, props.class) }),
	['tone'],
)
const Link = pressablePart<'a', ListRowVariants>(
	Nude.Link,
	props => listRow({ tone: props.tone, class: cn(interactive, props.class) }),
	['tone'],
)
const Leading = styledPart<'span'>(Nude.Leading, props =>
	cn('flex shrink-0 items-center [&>svg]:size-4 [&>svg]:opacity-60', props.class),
)
const Content = styledPart<'span'>(Nude.Content, props => cn('flex min-w-0 flex-1 flex-col gap-0.5', props.class))
const Title = styledPart<'span'>(Nude.Title, props => cn('truncate text-sm/5 font-medium', props.class))
const Subtitle = styledPart<'span'>(Nude.Subtitle, props => cn(mutedText, 'truncate', props.class))
const Trailing = styledPart<'span'>(Nude.Trailing, props =>
	cn('flex shrink-0 items-center gap-2 text-sm/5 opacity-60 [&>svg]:size-4', props.class),
)
const ListRow = { Root, Button, Link, Leading, Content, Title, Subtitle, Trailing }

type ListRowProps = StyledPartProps<'div', ListRowVariants>
type ListRowButtonProps = StyledPartProps<'button', ListRowVariants>
type ListRowLinkProps = StyledPartProps<'a', ListRowVariants>

export { ListRow }
export type { ListRowTone, ListRowProps, ListRowButtonProps, ListRowLinkProps }
