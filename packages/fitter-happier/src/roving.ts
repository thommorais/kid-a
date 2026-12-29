type Orientation = 'horizontal' | 'vertical'

type MoveInput = {
	current: number
	key: string
	disabled: readonly boolean[]
	orientation?: Orientation
	dir?: 'ltr' | 'rtl'
	loop?: boolean
}

const stepFor = (key: string, orientation: Orientation | undefined, dir: 'ltr' | 'rtl'): 1 | -1 | undefined => {
	const horizontal = orientation !== 'vertical'
	const vertical = orientation !== 'horizontal'
	if (vertical && key === 'ArrowDown') return 1
	if (vertical && key === 'ArrowUp') return -1
	if (horizontal && key === 'ArrowRight') return dir === 'rtl' ? -1 : 1
	if (horizontal && key === 'ArrowLeft') return dir === 'rtl' ? 1 : -1
	return undefined
}

const moveFocus = (input: MoveInput): number | undefined => {
	const enabled = input.disabled.flatMap((off, index) => (off ? [] : [index]))
	if (input.key === 'Home') return enabled[0] ?? input.current
	if (input.key === 'End') return enabled.at(-1) ?? input.current
	const step = stepFor(input.key, input.orientation, input.dir ?? 'ltr')
	if (step === undefined) return undefined
	if (enabled.length === 0) return input.current
	const count = input.disabled.length
	const loop = input.loop ?? true
	const start = input.current < 0 ? (step === 1 ? -1 : count) : input.current
	for (let distance = 1; distance <= count; distance++) {
		const raw = start + step * distance
		if (!loop && (raw < 0 || raw >= count)) return input.current < 0 ? undefined : input.current
		const index = ((raw % count) + count) % count
		if (!input.disabled[index]) return index
	}
	return input.current
}

type TypeaheadInput = {
	labels: readonly string[]
	disabled: readonly boolean[]
	query: string
	current: number
}

const typeahead = (input: TypeaheadInput): number | undefined => {
	const query = input.query.toLocaleLowerCase()
	const count = input.labels.length
	const repeated = query.length > 1 && [...query].every(char => char === query[0])
	const search = repeated ? query[0]! : query
	const startOffset = search.length === 1 ? 1 : 0
	for (let distance = 0; distance < count; distance++) {
		const index = (Math.max(input.current, -1) + startOffset + distance + count) % count
		if (input.disabled[index]) continue
		if (input.labels[index]?.trim().toLocaleLowerCase().startsWith(search)) return index
	}
	return undefined
}

type RovingCandidate = { key: string; disabled: boolean; preferred: boolean; focusable?: boolean }

const rovingStop = (items: readonly RovingCandidate[], remembered: string | null = null): string | null => {
	const focusable = items.filter(item => item.focusable !== false)
	const reachable = focusable.length > 0 ? focusable : items
	if (remembered !== null && reachable.some(item => item.key === remembered && !item.disabled)) return remembered
	const enabled = reachable.filter(item => !item.disabled)
	return enabled.find(item => item.preferred)?.key ?? enabled[0]?.key ?? reachable[0]?.key ?? null
}

export { moveFocus, rovingStop, typeahead }
export type { MoveInput, Orientation, RovingCandidate, TypeaheadInput }
