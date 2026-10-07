import {
	ColumnPicker,
	Pager,
	Root,
	SelectionBar,
	Toolbar,
	View,
	dataTableColumns,
	selectColumn,
	useDataTable,
} from './data-table-parts'

const DataTable: {
	Root: typeof Root
	Toolbar: typeof Toolbar
	ColumnPicker: typeof ColumnPicker
	Table: typeof View
	Pager: typeof Pager
	SelectionBar: typeof SelectionBar
} = { Root, Toolbar, ColumnPicker, Table: View, Pager, SelectionBar }

export type { DataTableColumn, RootProps as DataTableProps } from './data-table-parts'
export { DataTable, dataTableColumns, selectColumn, useDataTable }
