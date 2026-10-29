type Identified = { readonly id: string }

type Known<TEntity> = ReadonlyMap<string, { readonly version: unknown; readonly entity: TEntity }>

type Reconciled<TEntity> = {
	readonly items: readonly TEntity[]
	readonly known: Known<TEntity>
}

const updatedOf = ({ updated }: Identified & { readonly updated?: unknown }): unknown =>
	typeof updated === 'string' ? updated : undefined

const shallowEqual = (left: unknown, right: unknown): boolean => {
	if (Object.is(left, right)) return true
	if (typeof left !== 'object' || typeof right !== 'object' || left === null || right === null) return false

	const leftKeys = Object.keys(left)

	return (
		leftKeys.length === Object.keys(right).length &&
		leftKeys.every(key => Object.is((left as Record<string, unknown>)[key], (right as Record<string, unknown>)[key]))
	)
}

const sameVersion = (previous: unknown, current: unknown): boolean =>
	current !== undefined && Object.is(previous, current)

const reconcile = <TRecord extends Identified, TEntity>(
	records: readonly TRecord[],
	map: (record: TRecord) => TEntity,
	version: (record: TRecord) => unknown,
	known: Known<TEntity>,
): Reconciled<TEntity> => {
	const entries = records.map(record => {
		const current = version(record)
		const previous = known.get(record.id)

		if (previous && sameVersion(previous.version, current)) return [record.id, previous] as const

		const mapped = map(record)
		const entity = previous && current === undefined && shallowEqual(previous.entity, mapped) ? previous.entity : mapped

		return [record.id, { version: current, entity }] as const
	})

	return { items: entries.map(([, entry]) => entry.entity), known: new Map(entries) }
}

export { reconcile, updatedOf }
export type { Identified, Known, Reconciled }
