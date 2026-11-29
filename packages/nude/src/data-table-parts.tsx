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
	type Row,
	type SortingState,
} from '@tanstack/react-table'
import {
	useCallback,
	useEffect,
	useMemo,
	useRef,
	useSyncExternalStore,
	type ComponentPropsWithRef,
	type ElementType,
	type ReactNode,
	type JSX,
} from 'react'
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

// Configuration stays stable while parts subscribe to the state they render.
type Shared = {
	// oxlint-disable-next-line typescript/no-explicit-any -- the row type is only known to the caller
	table: ReactTable<Features, any, null>
	components: DataTableComponents
	classNames: DataTableClassNames
	icons: DataTableIcons
}
const [DataTableContext, useShared] = createRequiredContext<Shared>('DataTable.Root')

const useTableState = <T,>(select: (state: ReturnType<Shared['table']['store']['get']>) => T): T => {
	const { table } = useShared()
	const subscribe = useCallback(
		(notify: () => void) => {
			const subscription = table.store.subscribe(notify)
			return () => subscription.unsubscribe()
		},
		[table.store],
	)
	const snapshot = () => select(table.store.get())
	return useSyncExternalStore(subscribe, snapshot, snapshot)
}

/** Reactive table state for custom parts. Built-in parts subscribe to individual slices. */
const useDataTable = <TData extends RowData>() => {
	const { table } = useShared()
	const state = useTableState(state => state)
	return { ...table, state } as ReactTable<Features, TData>
}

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
		() => null,
	)
	const value = useMemo(
		() => ({
			table: table as unknown as Shared['table'],
			components: { ...defaultComponents, ...components },
			classNames,
			icons,
		}),
		[table, components, classNames, icons],
	)

	return (
		<DataTableContext value={value}>
			<SelectionObserver onSelectionChange={onSelectionChange} />
			{children}
		</DataTableContext>
	)
}

const SelectionObserver = <TData extends RowData>({
	onSelectionChange,
}: Pick<RootProps<TData>, 'onSelectionChange'>) => {
	const { table } = useShared()
	const rowSelection = useTableState(state => state.rowSelection)

	const mounted = useRef(false)
	useEffect(() => {
		if (!mounted.current) {
			mounted.current = true
			return
		}
		onSelectionChange?.(table.getSelectedRowModel().flatRows.map(row => row.original))
		// oxlint-disable-next-line react-hooks/exhaustive-deps -- fires on selection changes only
	}, [rowSelection])

	return null
}

const Toolbar: Styled<'div'> = props => <div data-slot='data-table-toolbar' {...props} />

const sortLabel = { asc: 'ascending', desc: 'descending' } as const

const HeaderCell = <TData extends RowData>({ header }: { header: Header<Features, TData, unknown> }): JSX.Element => {
	const { table, components, classNames, icons } = useShared()
	useTableState(state => state.sorting)
	const { column } = header
	const sorted = column.getIsSorted()
	const content = header.isPlaceholder ? null : <table.FlexRender header={header} />

	return (
		<components.Table.Header
			colSpan={header.colSpan}
			aria-sort={column.getCanSort() ? (sorted ? sortLabel[sorted] : 'none') : undefined}
		>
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
	useTableState(state => state.sorting)
	useTableState(state => state.pagination)
	useTableState(state => state.columnVisibility)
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
					rows.map(row => <TableRow key={row.id} row={row} />)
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

const TableRow = <TData extends RowData>({ row }: { row: Row<Features, TData> }): JSX.Element => {
	const { table, components, classNames } = useShared()
	const selected = useTableState(state => !!state.rowSelection[row.id])
	const { Table: Parts } = components
	return (
		<Parts.Row data-state={selected ? 'selected' : undefined} className={classNames.row}>
			{row.getVisibleCells().map(cell => (
				<Parts.Cell key={cell.id}>
					<table.FlexRender cell={cell} />
				</Parts.Cell>
			))}
		</Parts.Row>
	)
}

const SelectPage = (): JSX.Element => {
	const { table } = useShared()
	useTableState(state => state.rowSelection)
	useTableState(state => state.pagination)
	useTableState(state => state.sorting)
	return (
		<TableCheckbox
			aria-label='Select all rows'
			checked={table.getIsAllPageRowsSelected() || (table.getIsSomePageRowsSelected() && 'indeterminate')}
			onCheckedChange={checked => table.toggleAllPageRowsSelected(checked)}
		/>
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
	header: () => <SelectPage />,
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
	useTableState(state => state.columnVisibility)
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
	const { pageIndex } = useTableState(state => state.pagination)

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
	useTableState(state => state.rowSelection)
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
