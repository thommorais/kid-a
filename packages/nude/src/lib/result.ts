type Ok<T> = { ok: true; value: T }
type Failure<E> = { ok: false; error: E }
type Result<T, E = string> = Ok<T> | Failure<E>

const ok = <T>(value: T): Ok<T> => ({ ok: true, value })

const fail = <E>(error: E): Failure<E> => ({ ok: false, error })

export { fail, ok }
export type { Failure, Ok, Result }
