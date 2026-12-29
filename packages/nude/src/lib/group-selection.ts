import { useControllableState } from '@journ/lift/use-controllable-state'

type SelectionProps =
	| { type: 'single'; value?: string; defaultValue?: string; onValueChange?: (value: string) => void }
	| { type: 'multiple'; value?: string[]; defaultValue?: string[]; onValueChange?: (value: string[]) => void }

type Selection = { values: string[]; toggle: (value: string) => void }

const toList = (value: string | string[]): string[] => (typeof value === 'string' ? (value ? [value] : []) : value)

const useGroupSelection = (props: SelectionProps): Selection => {
	const [stored, setValues] = useControllableState(
		props.value === undefined ? undefined : toList(props.value),
		toList(props.defaultValue ?? []),
		next => {
			if (props.type === 'single') props.onValueChange?.(next[0] ?? '')
			else props.onValueChange?.(next)
		},
	)
	const values = stored ?? []
	const toggle = (value: string) => {
		if (values.includes(value)) setValues(values.filter(item => item !== value))
		else setValues(props.type === 'single' ? [value] : [...values, value])
	}
	return { values, toggle }
}

export { useGroupSelection }
export type { Selection, SelectionProps }
