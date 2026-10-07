'use client'

import type { RowData } from '@journ/nude/data-table-parts'
import * as Nude from '@journ/nude/data-table-parts'
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, ChevronsUpDown, Columns3 } from 'lucide-react'
import type { JSX } from 'react'
import { BulkBar } from './bulk-bar'
import { Button, type ButtonProps } from './button'
import { Indicator as CheckboxIndicator, Root as CheckboxRoot } from './checkbox-parts'
import { cn } from './lib/cn'
import { Pagination } from './pagination'
import { Content as PopoverContent, Root as PopoverRoot, Trigger as PopoverTrigger } from './popover-parts'
import { Table } from './table'

const dataTableColumns: typeof Nude.dataTableColumns = Nude.dataTableColumns
const selectColumn: typeof Nude.selectColumn = Nude.selectColumn
const useDataTable: typeof Nude.useDataTable = Nude.useDataTable
const ColumnPicker: typeof Nude.ColumnPicker = Nude.ColumnPicker
const View: typeof Nude.View = Nude.View
const Pager: typeof Nude.Pager = Nude.Pager
const SelectionBar: typeof Nude.SelectionBar = Nude.SelectionBar

const OutlineButton = (props: ButtonProps): JSX.Element => <Button tone='outline' {...props} />
const GhostButton = (props: ButtonProps): JSX.Element => <Button tone='ghost' {...props} />

const components: Nude.DataTableComponents = {
	Table,
	Checkbox: { Root: CheckboxRoot, Indicator: CheckboxIndicator },
	Popover: { Root: PopoverRoot, Trigger: PopoverTrigger, Content: PopoverContent },
	Pagination,
	BulkBar,
	TriggerButton: OutlineButton,
	ActionButton: GhostButton,
}

const classNames: Nude.DataTableClassNames = {
	sortButton:
		'focus-visible:outline-journ-sky inline-flex cursor-default items-center gap-1 uppercase outline-none focus-visible:outline-2',
	row: 'data-[state=selected]:bg-journ-sky/15',
	emptyCell: 'py-10 text-center opacity-70',
	columnPickerContent: 'w-56 gap-1',
	columnOption: 'flex items-center gap-3 rounded-xl px-2 py-2 text-sm',
	pagerStatus: 'text-sm tabular-nums',
}

const icons: Nude.DataTableIcons = {
	sortAscending: <ArrowUp className='size-3' />,
	sortDescending: <ArrowDown className='size-3' />,
	unsorted: <ChevronsUpDown className='size-3 opacity-50' />,
	columns: <Columns3 />,
	previous: <ChevronLeft />,
	next: <ChevronRight />,
}

type RootProps<TData extends RowData> = Omit<Nude.RootProps<TData>, 'components' | 'classNames' | 'icons'>

const Root = <TData extends RowData>(props: RootProps<TData>): JSX.Element => (
	<Nude.Root {...props} components={components} classNames={classNames} icons={icons} />
)

const Toolbar: Styled<'div'> = ({ className, ...props }) => (
	<Nude.Toolbar {...props} className={cn('flex flex-wrap items-center gap-2', className)} />
)

export type { DataTableColumn, TableViewProps } from '@journ/nude/data-table-parts'
import type { Styled } from '@journ/nude/styled'
export { ColumnPicker, dataTableColumns, Pager, Root, selectColumn, SelectionBar, Toolbar, useDataTable, View }
export type { RootProps }
