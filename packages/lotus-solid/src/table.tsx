import { Table as Nude } from '@journ/nude-solid/table'
import { cn } from './lib/cn.js'
import { styledPart, type StyledPart } from './lib/styled-part.jsx'
import { mutedText } from './lib/text-styles.js'

const TableRoot = styledPart<'table'>(Nude.Root, props => cn('w-full border-collapse text-left text-sm/6', props.class))
const Root: StyledPart<'table', object> = props => (
	<div data-slot='table-container' class='scrollbar-journ w-full overflow-x-auto'>
		<TableRoot {...props} />
	</div>
)
const Caption = styledPart<'caption'>(Nude.Caption, props => cn('pb-3 text-left', mutedText, props.class))
const Head = styledPart<'thead'>(Nude.Head, props => cn(props.class))
const Body = styledPart<'tbody'>(Nude.Body, props => cn('[&>tr:last-child]:border-b-0', props.class))
const Row = styledPart<'tr'>(Nude.Row, props => cn('border-b border-current/10 hover:bg-current/5', props.class))
const Header = styledPart<'th'>(Nude.Header, props =>
	cn('border-b border-current/15 px-3 py-2 font-mono text-xs font-normal uppercase opacity-60', props.class),
)
const Cell = styledPart<'td'>(Nude.Cell, props => cn('px-3 py-3 tabular-nums', props.class))
const Table = { Root, Caption, Head, Body, Row, Header, Cell }

export { Table }
