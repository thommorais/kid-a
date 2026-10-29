import { type Clause, type Filter, filterFor } from './filter-builder'
import type { Entity } from './live-list-model'
import type { Collection } from './live'
import type { Identified } from './reconcile'

const where = <TRecord extends Identified, TEntity extends Entity, const C extends readonly Clause<TRecord>[]>(
	_collection: Collection<TRecord, TEntity>,
	clauses: C,
): Filter<C> => filterFor<TRecord>()(clauses)

export { where }
