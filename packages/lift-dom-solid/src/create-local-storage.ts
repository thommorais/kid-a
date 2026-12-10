import { logger } from './lib/logger'
import { tryCatchSync } from '@journ/fitter-happier/try-catch'
import { createSignal, createEffect, createMemo, type Accessor } from 'solid-js'

type StorageType = 'localStorage' | 'sessionStorage'

type StoragePrimitiveOptions<T> = {
	key: string
	defaultValue?: T
	serialize?: (value: T) => string
	deserialize?: (value: string) => T
}

type StoragePrimitiveReturnValue<T> = [Accessor<T>, (val: T | ((prevState: T) => T)) => void, () => void]

type StoragePrimitive = <T>(options: StoragePrimitiveOptions<T>) => StoragePrimitiveReturnValue<T>

const serializeJSON = <T>(value: T, hookName: string) => {
	const result = tryCatchSync(() => JSON.stringify(value))
	if (!result.success) {
		throw new Error(`${hookName}: Failed to serialize the value`)
	}
	return result.data
}

const deserializeJSON = (value: string) => {
	const result = tryCatchSync(() => JSON.parse(value))
	return result.success ? result.data : value
}

const createStorageHandler = (type: StorageType, hookName: string) => {
	const attempt = <R>(fn: () => R, failure: string, fallback: R): R => {
		const result = tryCatchSync(fn)
		if (result.success) {
			return result.data
		}
		logger.warn(`${hookName}: ${failure}`)
		return fallback
	}

	const getItem = (key: string) => attempt(() => window[type].getItem(key), 'Failed to get value from storage', null)

	const setItem = (key: string, value: string) =>
		attempt(() => window[type].setItem(key, value), 'Failed to set value to storage', undefined)

	const removeItem = (key: string) =>
		attempt(() => window[type].removeItem(key), 'Failed to remove value from storage', undefined)

	return { getItem, setItem, removeItem }
}

const createStoragePrimitive = (type: StorageType, hookName: string): StoragePrimitive => {
	const eventName = type === 'localStorage' ? 'local-storage' : 'session-storage'
	const { getItem, setItem, removeItem } = createStorageHandler(type, hookName)

	const subscribe = (callback: () => void) => {
		window.addEventListener('storage', callback)
		window.addEventListener(eventName, callback)
		return () => {
			window.removeEventListener('storage', callback)
			window.removeEventListener(eventName, callback)
		}
	}

	const defaultSerialize = (value: unknown) => serializeJSON(value, hookName)

	const notify = () => window.dispatchEvent(new Event(eventName))

	return <T>(options: StoragePrimitiveOptions<T>): StoragePrimitiveReturnValue<T> => {
		const [raw, setRaw] = createSignal<string | null>(null)
		createEffect(
			() => options.key,
			key => {
				const update = () => setRaw(getItem(key))
				const stop = subscribe(update)
				update()
				return stop
			},
		)
		const decode = (value: string): T => (options.deserialize ?? deserializeJSON)(value)
		const value = createMemo(() => {
			const stored = raw()
			return stored === null ? (options.defaultValue as T) : decode(stored)
		})
		const set = (next: T | ((previous: T) => T)) => {
			const key = options.key
			const current = getItem(key)
			const resolved =
				next instanceof Function ? next(current === null ? (options.defaultValue as T) : decode(current)) : next
			setItem(key, (options.serialize ?? defaultSerialize)(resolved))
			notify()
		}
		const remove = () => {
			removeItem(options.key)
			notify()
		}
		return [value, set, remove]
	}
}

export const createLocalStorage = createStoragePrimitive('localStorage', 'createLocalStorage')
export const createSessionStorage = createStoragePrimitive('sessionStorage', 'createSessionStorage')
