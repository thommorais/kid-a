type ToastId = number | string
type ToastType = 'success' | 'info' | 'warning' | 'error' | 'loading' | 'default'
type ToastPosition = `${'top' | 'bottom'}-${'left' | 'right' | 'center'}`
type ToastClasses = Partial<
	Record<
		| ToastType
		| 'toast'
		| 'title'
		| 'description'
		| 'loader'
		| 'closeButton'
		| 'cancelButton'
		| 'actionButton'
		| 'content'
		| 'icon',
		string
	>
>

// Each renderer supplies its own node, event and styling types.
type ToastView = { node: unknown; props: object }
type ToastContent<V extends ToastView> = V['node'] | (() => V['node'])
type ToastOptions<V extends ToastView> = V['props'] & {
	id?: ToastId
	toasterId?: string
	icon?: V['node'] | null
	richColors?: boolean
	invert?: boolean
	closeButton?: boolean
	dismissible?: boolean
	description?: ToastContent<V>
	duration?: number
	onDismiss?: (toast: ToastData<V>) => void
	onAutoClose?: (toast: ToastData<V>) => void
	unstyled?: boolean
	position?: ToastPosition
	testId?: string
}

type ToastData<V extends ToastView> = ToastOptions<V> & {
	id: ToastId
	title?: ToastContent<V>
	type?: ToastType
	jsx?: () => V['node']
	dismissible: boolean
	promise?: boolean
}
type ToastEvent<V extends ToastView> = { type: 'show'; toast: ToastData<V> } | { type: 'dismiss'; id: ToastId }
type ToastListener<V extends ToastView> = (event: ToastEvent<V>) => void
type PromiseResult<V extends ToastView> = ToastOptions<V> & { message: ToastContent<V> }
type PromiseMessage<V extends ToastView, Data> =
	| V['node']
	| PromiseResult<V>
	| ((data: Data) => ToastContent<V> | PromiseResult<V> | Promise<ToastContent<V> | PromiseResult<V>>)
type PromiseOptions<V extends ToastView, Data> = Omit<ToastOptions<V>, 'description'> & {
	loading?: ToastContent<V>
	success?: PromiseMessage<V, Data>
	error?: PromiseMessage<V, unknown>
	description?: V['node'] | ((data: unknown) => ToastContent<V> | Promise<ToastContent<V>>)
	finally?: () => void | Promise<void>
}
type PromiseHandle<Data> = { id: ToastId | undefined; unwrap: () => Promise<Data> }
type Show<V extends ToastView> = (title: ToastContent<V>, options?: ToastOptions<V>) => ToastId
type ToastApi<V extends ToastView> = Show<V> &
	Record<Exclude<ToastType, 'default'> | 'message', Show<V>> & {
		custom: (render: (id: ToastId) => V['node'], options?: ToastOptions<V>) => ToastId
		promise: <Data>(
			source: Promise<Data> | (() => Promise<Data>),
			options?: PromiseOptions<V, Data>,
		) => PromiseHandle<Data>
		dismiss: (id?: ToastId) => ToastId | undefined
		getToasts: () => readonly ToastData<V>[]
		getHistory: () => readonly ToastData<V>[]
	}
type ToastStore<V extends ToastView> = ToastApi<V> & {
	toast: ToastApi<V>
	subscribe: (listener: ToastListener<V>) => () => void
}

const MAX_HISTORY = 100
const isHttpResponse = (value: unknown): value is { ok: boolean; status: number } =>
	typeof value === 'object' &&
	value !== null &&
	'ok' in value &&
	typeof value.ok === 'boolean' &&
	'status' in value &&
	typeof value.status === 'number'

const createToastStore = <V extends ToastView>(): ToastStore<V> => {
	let counter = 1
	let history: ToastData<V>[] = []
	let active: ToastData<V>[] = []
	const listeners = new Set<ToastListener<V>>()

	const publish = (event: ToastEvent<V>) => {
		for (const listener of listeners) listener(event)
	}

	const nextId = (id?: ToastId): ToastId => {
		if (typeof id === 'number' || id) return id
		while (history.some(item => item.id === counter)) counter++
		return counter++
	}

	const trimHistory = () => {
		let excess = history.length - MAX_HISTORY
		if (excess <= 0) return
		const visible = new Set(active)
		history = history.filter(item => {
			if (excess <= 0 || visible.has(item)) return true
			excess--
			return false
		})
	}

	const create = (
		title: ToastContent<V> | undefined,
		options: ToastOptions<V> & { type?: ToastType; jsx?: () => V['node']; promise?: boolean },
	): ToastId => {
		const id = nextId(options.id)
		const current = active.find(item => item.id === id)
		const toast: ToastData<V> = {
			...current,
			...options,
			id,
			title,
			jsx: options.jsx,
			dismissible: options.dismissible ?? current?.dismissible ?? true,
		}
		if (current) {
			active = active.map(item => (item === current ? toast : item))
			history = history.map(item => (item === current ? toast : item))
		} else {
			active = [...active, toast]
			history = [...history.filter(item => item.id !== id), toast]
			trimHistory()
		}
		publish({ type: 'show', toast })
		return id
	}

	const dismiss = (id?: ToastId) => {
		const targets = id === undefined ? active : active.filter(item => item.id === id)
		active = id === undefined ? [] : active.filter(item => item.id !== id)
		trimHistory()
		for (const target of targets) publish({ type: 'dismiss', id: target.id })
		return id
	}

	const typed =
		(type?: ToastType): Show<V> =>
		(title, options) =>
			create(title, { ...options, type })
	const custom: ToastStore<V>['custom'] = (render, options) => {
		const id = nextId(options?.id)
		return create(undefined, { ...options, id, type: undefined, jsx: () => render(id) })
	}

	const promise = <Data>(
		source: Promise<Data> | (() => Promise<Data>),
		options?: PromiseOptions<V, Data>,
	): PromiseHandle<Data> => {
		const pending = typeof source === 'function' ? source() : source
		if (!options) return { id: undefined, unwrap: () => pending }
		const { loading, success, error, description, finally: onFinally, ...rest } = options
		const id =
			loading === undefined
				? undefined
				: create(loading, {
						...rest,
						type: 'loading',
						promise: true,
						description: typeof description === 'function' ? undefined : description,
					})
		const loadingToast = active.find(item => item.id === id)

		const settle = async <T>(type: 'success' | 'error', message: PromiseMessage<V, T> | undefined, data: T) => {
			const current = () => id === undefined || (loadingToast !== undefined && active.includes(loadingToast))
			if (message === undefined) {
				if (id !== undefined && current()) dismiss(id)
				return
			}
			const value = typeof message === 'function' ? await (message as (value: T) => unknown)(data) : message
			const detail =
				typeof description === 'function'
					? await (description as (value: unknown) => ToastContent<V>)(data)
					: description
			// A dismissed or replaced loading toast must stay gone, even after an async formatter.
			if (!current()) return
			const result: PromiseResult<V> =
				typeof value === 'object' && value !== null && 'message' in value
					? (value as PromiseResult<V>)
					: { message: value as ToastContent<V> }
			const { message: title, ...overrides } = result
			create(title, {
				...rest,
				description: detail,
				...overrides,
				id: id ?? overrides.id ?? rest.id,
				type,
				promise: id !== undefined,
			})
		}

		const handled = pending
			.then(data => {
				if (isHttpResponse(data) && !data.ok) return settle('error', error, `HTTP error! status: ${data.status}`)
				if (data instanceof Error) return settle('error', error, data)
				return settle('success', success, data)
			})
			.catch((reason: unknown) => settle('error', error, reason))
			.finally(onFinally)
		return { id, unwrap: () => handled.then(() => pending) }
	}

	const subscribe = (listener: ToastListener<V>) => {
		listeners.add(listener)
		for (const toast of active) listener({ type: 'show', toast })
		return () => {
			listeners.delete(listener)
		}
	}

	const show = Object.assign(typed(), {
		message: typed(),
		success: typed('success'),
		info: typed('info'),
		warning: typed('warning'),
		error: typed('error'),
		loading: typed('loading'),
		custom,
		promise,
		dismiss,
		subscribe,
		getToasts: () => active,
		getHistory: () => history,
	})
	return Object.assign(show, { toast: show })
}

export { createToastStore }
export type {
	ToastApi,
	PromiseHandle,
	PromiseOptions,
	ToastClasses,
	ToastContent,
	ToastData,
	ToastEvent,
	ToastId,
	ToastListener,
	ToastOptions,
	ToastPosition,
	ToastStore,
	ToastType,
}
