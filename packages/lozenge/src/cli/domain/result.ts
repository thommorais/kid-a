type Ok<T> = { ok: true; value: T }
type Failure = { ok: false; error: string }
type Result<T> = Ok<T> | Failure

const ok = <T>(value: T): Ok<T> => ({ ok: true, value })

const fail = (error: string): Failure => ({ ok: false, error })

const all = <T>(results: Result<T>[]): Result<T[]> => {
	const failure = results.find(result => !result.ok)
	if (failure && !failure.ok) return failure
	return ok(results.flatMap(result => (result.ok ? [result.value] : [])))
}

export { all, fail, ok }
export type { Failure, Ok, Result }
