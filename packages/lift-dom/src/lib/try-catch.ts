type TryResult<T> = { success: true; data: T } | { success: false; error: unknown }

const tryCatch = async <T>(promise: Promise<T>): Promise<TryResult<T>> => {
	try {
		return { success: true, data: await promise }
	} catch (error) {
		return { success: false, error }
	}
}

const tryCatchSync = <T>(fn: () => T): TryResult<T> => {
	try {
		return { success: true, data: fn() }
	} catch (error) {
		return { success: false, error }
	}
}

export { tryCatch, tryCatchSync }

export type { TryResult }
