import { Table as Nude } from '@journ/nude-solid/table'
import { cn } from './lib/cn.js'
import { styledPart, type StyledPart } from './lib/styled-part.jsx'
import { mutedText } from './lib/text-styles.js'

const TableRoot = styledPart<'table'>(Nude.Root, props =>
	cn('w-full caption-bottom border-collapse text-left text-sm/6', props.class),
)
const Root: StyledPart<'table', object> = props => (
	<div data-slot='table-container' class='scrollbar-bloom w-full overflow-x-auto'>
		<TableRoot {...props} />
	</div>
)
const Caption = styledPart<'caption'>(Nude.Caption, props => cn('mt-4 text-left', mutedText, props.class))
const Head = styledPart<'thead'>(Nude.Head, props => cn('border border-current/10', props.class))
const Body = styledPart<'tbody'>(Nude.Body, props =>
	cn('border border-current/10 [&>tr:last-child]:border-b-0', props.class),
)
const Row = styledPart<'tr'>(Nude.Row, props => cn('border-b border-current/10 hover:bg-current/5', props.class))
const Header = styledPart<'th'>(Nude.Header, props =>
	cn('h-12 border-r border-b border-current/10 px-4 font-medium text-current/60 last:border-r-0', props.class),
)
const Cell = styledPart<'td'>(Nude.Cell, props =>
	cn('border-r border-current/10 px-4 py-2 tabular-nums last:border-r-0', props.class),
)
const Table = { Root, Caption, Head, Body, Row, Header, Cell }

export { Table }
