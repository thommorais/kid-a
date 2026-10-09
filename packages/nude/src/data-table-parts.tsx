'use client'

import { createRequiredContext } from '@journ/lift/required-context'
import {
	columnVisibilityFeature,
	createColumnHelper,
	createPaginatedRowModel,
	createSortedRowModel,
	rowPaginationFeature,
	rowSelectionFeature,
	rowSortingFeature,
	tableFeatures,
	useTable,
	type Column,
	type ColumnDef,
	type ColumnHelper,
	type Header,
	type ReactTable,
	type RowData,
	type SortingState,
} from '@tanstack/react-table'
import { useEffect, useRef, type ComponentPropsWithRef, type ElementType, type ReactNode, type JSX } from 'react'
import { BulkBar } from './bulk-bar'
import { Button } from './button'
import { Indicator as CheckboxIndicator, Root as CheckboxRoot } from './checkbox-parts'
import { Pagination } from './pagination'
import { Content as PopoverContent, Root as PopoverRoot, Trigger as PopoverTrigger } from './popover-parts'
import { Table } from './table'

/** The table features journ turns on. Declared once so every part sees the same types. */
type Features = {
	rowSortingFeature: typeof rowSortingFeature
	sortedRowModel: ReturnType<typeof createSortedRowModel>
	rowSelectionFeature: typeof rowSelectionFeature
	columnVisibilityFeature: typeof columnVisibilityFeature
	rowPaginationFeature: typeof rowPaginationFeature
	paginatedRowModel: ReturnType<typeof createPaginatedRowModel>
}

const features: Features = tableFeatures({
	rowSortingFeature,
	sortedRowModel: createSortedRowModel(),
	rowSelectionFeature,
	columnVisibilityFeature,
	rowPaginationFeature,
	paginatedRowModel: createPaginatedRowModel(),
})

type DataTableColumn<TData extends RowData> = ColumnDef<Features, TData>

/** Typed helper for building columns: `const column = dataTableColumns<Row>()`. */
const dataTableColumns = <TData extends RowData>(): ColumnHelper<Features, TData> =>
	createColumnHelper<Features, TData>()

/** The components the parts render. A style layer swaps in its own; each receives the same props as the default. */
type DataTableComponents = {
	Table: Record<keyof typeof Table, ElementType>
	Checkbox: { Root: ElementType; Indicator: ElementType }
	Popover: { Root: ElementType; Trigger: ElementType; Content: ElementType }
	Pagination: { Root: ElementType }
	BulkBar: { Root: ElementType; Count: ElementType; Actions: ElementType }
	/** Opens the column picker. */
	TriggerButton: ElementType
	/** Previous, next and clear selection. */
	ActionButton: ElementType
}

type DataTableClassNames = {
	sortButton?: string
	row?: string
	emptyCell?: string
	columnPickerContent?: string
	columnOption?: string
	pagerStatus?: string
}

type DataTableIcons = {
	sortAscending?: ReactNode
	sortDescending?: ReactNode
	unsorted?: ReactNode
	columns?: ReactNode
	previous?: ReactNode
	next?: ReactNode
}

const defaultComponents: DataTableComponents = {
	Table,
	Checkbox: { Root: CheckboxRoot, Indicator: CheckboxIndicator },
	Popover: { Root: PopoverRoot, Trigger: PopoverTrigger, Content: PopoverContent },
	Pagination,
	BulkBar,
	TriggerButton: Button,
	ActionButton: Button,
}

// The context value changes with the table state, so every part re-renders when it does.
type Shared = {
	// oxlint-disable-next-line typescript/no-explicit-any -- the row type is only known to the caller
	table: ReactTable<Features, any>
	state: unknown
	components: DataTableComponents
	classNames: DataTableClassNames
	icons: DataTableIcons
}
const [DataTableContext, useShared] = createRequiredContext<Shared>('DataTable.Root')

/** The TanStack table instance, for custom parts such as a search box or a footer. */
const useDataTable = <TData extends RowData>() => useShared().table as ReactTable<Features, TData>

type RootProps<TData extends RowData> = {
	data: TData[]
	// oxlint-disable-next-line typescript/no-explicit-any -- column value types differ per column
	columns: ColumnDef<Features, TData, any>[]
	pageSize?: number
	getRowId?: (row: TData, index: number) => string
	initialSorting?: SortingState
	/** Fires with the selected rows whenever the selection changes. */
	onSelectionChange?: (rows: TData[]) => void
	components?: Partial<DataTableComponents>
	classNames?: DataTableClassNames
	icons?: DataTableIcons
	children?: ReactNode
}

const noClassNames: DataTableClassNames = {}
const noIcons: DataTableIcons = {}

/** Owns sorting, selection, column visibility and paging, and shares the table with its parts. */
const Root = <TData extends RowData>({
	data,
	columns,
	pageSize = 10,
	getRowId,
	initialSorting = [],
	onSelectionChange,
	components,
	classNames = noClassNames,
	icons = noIcons,
	children,
}: RootProps<TData>): JSX.Element => {
	const table = useTable(
		{
			features,
			data,
			columns,
			getRowId,
			initialState: { sorting: initialSorting, pagination: { pageIndex: 0, pageSize } },
		},
		state => state,
	)
	const { rowSelection } = table.state

	const mounted = useRef(false)
	useEffect(() => {
		if (!mounted.current) {
			mounted.current = true
			return
		}
		onSelectionChange?.(table.getSelectedRowModel().flatRows.map(row => row.original))
		// oxlint-disable-next-line react-hooks/exhaustive-deps -- fires on selection changes only
	}, [rowSelection])

	return (
		<DataTableContext
			value={{
				table: table as unknown as Shared['table'],
				state: table.state,
				components: { ...defaultComponents, ...components },
				classNames,
				icons,
			}}
		>
			{children}
		</DataTableContext>
	)
}

const Toolbar: Styled<'div'> = props => <div data-slot='data-table-toolbar' {...props} />

const sortLabel = { asc: 'ascending', desc: 'descending' } as const

const HeaderCell = <TData extends RowData>({ header }: { header: Header<Features, TData, unknown> }): JSX.Element => {
	const { table, components, classNames, icons } = useShared()
	const { column } = header
	const sorted = column.getIsSorted()
	const content = header.isPlaceholder ? null : <table.FlexRender header={header} />

	return (
		<components.Table.Header aria-sort={column.getCanSort() ? (sorted ? sortLabel[sorted] : 'none') : undefined}>
			{column.getCanSort() ? (
				<button
					type='button'
					data-slot='data-table-sort'
					onClick={column.getToggleSortingHandler()}
					className={classNames.sortButton}
				>
					{content}
					{sorted === 'asc' ? icons.sortAscending : sorted === 'desc' ? icons.sortDescending : icons.unsorted}
				</button>
			) : (
				content
			)}
		</components.Table.Header>
	)
}

type TableViewProps = ComponentPropsWithRef<'table'> & {
	/** Shown in place of the rows when there are none. */
	empty?: ReactNode
}

/** Renders the header, rows and cells from the table state with the Table parts. */
const View = ({ empty = 'No results', ...props }: TableViewProps): JSX.Element => {
	const { table, components, classNames } = useShared()
	const { Table: Parts } = components
	const rows = table.getRowModel().rows

	return (
		<Parts.Root {...props}>
			<Parts.Head>
				{table.getHeaderGroups().map(group => (
					<Parts.Row key={group.id}>
						{group.headers.map(header => (
							<HeaderCell key={header.id} header={header} />
						))}
					</Parts.Row>
				))}
			</Parts.Head>
			<Parts.Body>
				{rows.length > 0 ? (
					rows.map(row => (
						<Parts.Row
							key={row.id}
							data-state={row.getIsSelected() ? 'selected' : undefined}
							className={classNames.row}
						>
							{row.getVisibleCells().map(cell => (
								<Parts.Cell key={cell.id}>
									<table.FlexRender cell={cell} />
								</Parts.Cell>
							))}
						</Parts.Row>
					))
				) : (
					<Parts.Row>
						<Parts.Cell colSpan={table.getVisibleLeafColumns().length} className={classNames.emptyCell}>
							{empty}
						</Parts.Cell>
					</Parts.Row>
				)}
			</Parts.Body>
		</Parts.Root>
	)
}

type CheckboxProps = {
	'aria-label'?: string
	checked: boolean | 'indeterminate'
	onCheckedChange: (checked: boolean) => void
}

/** A checkbox built from whichever Checkbox parts the root was given. */
const TableCheckbox = ({ onCheckedChange, ...props }: CheckboxProps): JSX.Element => {
	const { Checkbox } = useShared().components

	return (
		<Checkbox.Root
			{...props}
			onCheckedChange={(checked: boolean | 'indeterminate') => onCheckedChange(checked === true)}
		>
			<Checkbox.Indicator />
		</Checkbox.Root>
	)
}

/** A checkbox column with select all for the current page. Put it first in `columns`. */
const selectColumn = <TData extends RowData>(): DataTableColumn<TData> => ({
	id: 'select',
	enableSorting: false,
	enableHiding: false,
	header: ({ table }) => (
		<TableCheckbox
			aria-label='Select all rows'
			checked={table.getIsAllPageRowsSelected() || (table.getIsSomePageRowsSelected() && 'indeterminate')}
			onCheckedChange={checked => table.toggleAllPageRowsSelected(checked)}
		/>
	),
	cell: ({ row }) => (
		<TableCheckbox
			aria-label='Select row'
			checked={row.getIsSelected()}
			onCheckedChange={checked => row.toggleSelected(checked)}
		/>
	),
})

const columnLabel = <TData extends RowData>(column: Column<Features, TData, unknown>) =>
	typeof column.columnDef.header === 'string' ? column.columnDef.header : column.id

/** A popover with one checkbox per hideable column. Children replace the default trigger label. */
const ColumnPicker = ({ children = 'Columns' }: { children?: ReactNode }): JSX.Element => {
	const { table, components, classNames, icons } = useShared()
	const { Popover, TriggerButton } = components
	const columns = table.getAllLeafColumns().filter(column => column.getCanHide())

	return (
		<Popover.Root>
			<Popover.Trigger asChild>
				<TriggerButton>
					{icons.columns}
					{children}
				</TriggerButton>
			</Popover.Trigger>
			<Popover.Content align='start' className={classNames.columnPickerContent}>
				{columns.map(column => (
					<label key={column.id} data-slot='data-table-column-option' className={classNames.columnOption}>
						<TableCheckbox
							checked={column.getIsVisible()}
							onCheckedChange={visible => column.toggleVisibility(visible)}
						/>
						{columnLabel(column)}
					</label>
				))}
			</Popover.Content>
		</Popover.Root>
	)
}

/** Previous and next with the current page. Uses buttons, since paging stays on the page. */
const Pager: Styled<'nav'> = props => {
	const { table, components, classNames, icons } = useShared()
	const { ActionButton } = components
	const { pageIndex } = table.state.pagination

	return (
		<components.Pagination.Root aria-label='Table pagination' {...props}>
			<ActionButton disabled={!table.getCanPreviousPage()} onClick={() => table.previousPage()}>
				{icons.previous}
				Previous
			</ActionButton>
			<span data-slot='data-table-page' aria-live='polite' className={classNames.pagerStatus}>
				Page {pageIndex + 1} of {Math.max(table.getPageCount(), 1)}
			</span>
			<ActionButton disabled={!table.getCanNextPage()} onClick={() => table.nextPage()}>
				Next
				{icons.next}
			</ActionButton>
		</components.Pagination.Root>
	)
}

/** Appears while rows are selected. Children are the bulk actions. */
const SelectionBar = ({ children, ...props }: ComponentPropsWithRef<'div'>): ReactNode => {
	const { table, components } = useShared()
	const { BulkBar: Bar, ActionButton } = components
	const count = table.getSelectedRowModel().rows.length
	if (count === 0) return null

	return (
		<Bar.Root {...props}>
			<Bar.Count>{count} selected</Bar.Count>
			<Bar.Actions>
				{children}
				<ActionButton onClick={() => table.resetRowSelection()}>Clear</ActionButton>
			</Bar.Actions>
		</Bar.Root>
	)
}

export { Root, Toolbar, ColumnPicker, View, Pager, SelectionBar, dataTableColumns, selectColumn, useDataTable }
export type { RowData } from '@tanstack/react-table'
import type { Styled } from './styled'
export type { DataTableClassNames, DataTableColumn, DataTableComponents, DataTableIcons, RootProps, TableViewProps }
