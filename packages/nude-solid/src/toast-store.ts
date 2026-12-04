import type { JSX } from '@solidjs/web'

type ToastId = number | string
type ToastType = 'success' | 'info' | 'warning' | 'error' | 'loading' | 'default'
type ToastPosition = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'top-center' | 'bottom-center'
type ToastContent = JSX.Element | (() => JSX.Element)

type ToastAction = {
	label: JSX.Element
	onClick: (event: MouseEvent) => void
}

type ToastClasses = {
	toast?: string
	title?: string
	description?: string
	loader?: string
	closeButton?: string
	cancelButton?: string
	actionButton?: string
	content?: string
	icon?: string
} & Partial<Record<ToastType, string>>

type ToastData = {
	id: ToastId
	toasterId?: string
	title?: ToastContent
	type?: ToastType
	icon?: JSX.Element | null
	jsx?: () => JSX.Element
	richColors?: boolean
	invert?: boolean
	closeButton?: boolean
	dismissible: boolean
	description?: ToastContent
	duration?: number
	action?: ToastAction | JSX.Element
	cancel?: ToastAction | JSX.Element
	onDismiss?: (toast: ToastData) => void
	onAutoClose?: (toast: ToastData) => void
	promise?: boolean
	unstyled?: boolean
	class?: string
	classes?: ToastClasses
	style?: JSX.CSSProperties
	position?: ToastPosition
	testId?: string
}

type ToastOptions = Partial<Omit<ToastData, 'id' | 'type' | 'title' | 'jsx' | 'promise'>> & { id?: ToastId }

type ToastEvent = { type: 'show'; toast: ToastData } | { type: 'dismiss'; id: ToastId }
type ToastListener = (event: ToastEvent) => void

type PromiseResult = ToastOptions & { message: ToastContent }
type PromiseMessage<Data> =
	| JSX.Element
	| PromiseResult
	| ((data: Data) => ToastContent | PromiseResult | Promise<ToastContent | PromiseResult>)

type PromiseOptions<Data> = Omit<ToastOptions, 'description'> & {
	loading?: ToastContent
	success?: PromiseMessage<Data>
	error?: PromiseMessage<unknown>
	description?: JSX.Element | ((data: unknown) => ToastContent | Promise<ToastContent>)
	finally?: () => void | Promise<void>
}

type PromiseHandle<Data> = {
	id: ToastId | undefined
	unwrap: () => Promise<Data>
}

const MAX_HISTORY = 100

const isAction = (value: unknown): value is ToastAction =>
	typeof value === 'object' && value !== null && 'label' in value && 'onClick' in value

const isHttpResponse = (value: unknown): value is { ok: boolean; status: number } =>
	typeof value === 'object' &&
	value !== null &&
	typeof (value as { ok?: unknown }).ok === 'boolean' &&
	typeof (value as { status?: unknown }).status === 'number'

const isPromiseResult = (value: unknown): value is PromiseResult =>
	typeof value === 'object' && value !== null && !(value instanceof Node) && 'message' in value

const createToastStore = () => {
	let counter = 1
	let history: ToastData[] = []
	const dismissed = new Set<ToastId>()
	const listeners = new Set<ToastListener>()

	const publish = (event: ToastEvent) => {
		for (const listener of listeners) listener(event)
	}

	const getToasts = (): readonly ToastData[] => history.filter(toast => !dismissed.has(toast.id))
	const getHistory = (): readonly ToastData[] => history

	const nextId = (options?: ToastOptions): ToastId =>
		typeof options?.id === 'number' || (options?.id?.length ?? 0) > 0 ? (options?.id as ToastId) : counter++

	const trimHistory = () => {
		let excess = history.length - MAX_HISTORY
		if (excess <= 0) return
		history = history.filter(toast => {
			if (excess > 0 && dismissed.has(toast.id)) {
				dismissed.delete(toast.id)
				excess--
				return false
			}
			return true
		})
	}

	const create = (title: ToastContent | undefined, options: Partial<ToastData> & { id?: ToastId }): ToastId => {
		const id = nextId(options)
		const dismissible = options.dismissible ?? true
		if (dismissed.has(id)) {
			dismissed.delete(id)
			history = history.filter(toast => toast.id !== id)
		}
		const current = history.find(toast => toast.id === id)
		const toast: ToastData = current
			? { ...current, ...options, id, title, dismissible }
			: { ...options, id, title, dismissible }
		history = current ? history.map(entry => (entry.id === id ? toast : entry)) : [...history, toast]
		if (!current) trimHistory()
		publish({ type: 'show', toast })
		return id
	}

	const dismiss = (id?: ToastId): ToastId | undefined => {
		const targets = id === undefined ? getToasts().map(toast => toast.id) : [id]
		for (const target of targets) {
			dismissed.add(target)
			publish({ type: 'dismiss', id: target })
		}
		return id
	}

	const typed =
		(type: ToastType | undefined) =>
		(title: ToastContent, options?: ToastOptions): ToastId =>
			create(title, { ...options, type })

	const custom = (render: (id: ToastId) => JSX.Element, options?: ToastOptions): ToastId => {
		const id = nextId(options)
		return create(undefined, { ...options, id, type: undefined, jsx: () => render(id) })
	}

	const resolveMessage = async <Data>(message: PromiseMessage<Data>, data: Data) => {
		const value = typeof message === 'function' ? await (message as (data: Data) => unknown)(data) : message
		return isPromiseResult(value) ? value : { message: value as ToastContent }
	}

	const resolveDescription = async <Data>(options: PromiseOptions<Data>, data: unknown) =>
		typeof options.description === 'function'
			? await (options.description as (data: unknown) => ToastContent | Promise<ToastContent>)(data)
			: options.description

	const settle = async <Data>(
		id: ToastId | undefined,
		options: PromiseOptions<Data>,
		type: 'success' | 'error',
		message: PromiseMessage<never>,
		data: unknown,
	) => {
		const { message: title, ...rest } = await resolveMessage(message, data as never)
		const description = await resolveDescription(options, data)
		create(title, { ...(id === undefined ? {} : { id }), type, description, ...rest, promise: id !== undefined })
	}

	const promise = <Data>(
		source: Promise<Data> | (() => Promise<Data>),
		options?: PromiseOptions<Data>,
	): PromiseHandle<Data> => {
		const pending = Promise.resolve(typeof source === 'function' ? source() : source)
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
		let dismissLoading = id !== undefined
		const handled = pending
			.then(async data => {
				if (isHttpResponse(data) && !data.ok) {
					if (error === undefined) return
					dismissLoading = false
					await settle(id, options, 'error', error, `HTTP error! status: ${data.status}`)
				} else if (data instanceof Error) {
					if (error === undefined) return
					dismissLoading = false
					await settle(id, options, 'error', error, data)
				} else if (success !== undefined) {
					dismissLoading = false
					await settle(id, options, 'success', success as PromiseMessage<never>, data)
				}
			})
			.catch(async (reason: unknown) => {
				if (error === undefined) return
				dismissLoading = false
				await settle(id, options, 'error', error, reason)
			})
			.finally(() => {
				if (dismissLoading) dismiss(id)
				void onFinally?.()
			})
		return { id, unwrap: () => handled.then(() => pending) }
	}

	const subscribe = (listener: ToastListener) => {
		listeners.add(listener)
		for (const toast of getToasts()) listener({ type: 'show', toast })
		return () => {
			listeners.delete(listener)
		}
	}

	const toast = Object.assign(typed(undefined), {
		message: typed(undefined),
		success: typed('success'),
		info: typed('info'),
		warning: typed('warning'),
		error: typed('error'),
		loading: typed('loading'),
		custom,
		promise,
		dismiss,
		getToasts,
		getHistory,
	})

	return Object.assign(toast, { toast, subscribe })
}

type ToastStore = ReturnType<typeof createToastStore>

const toastStore: ToastStore = createToastStore()

export { createToastStore, isAction, toastStore }
export type {
	PromiseHandle,
	PromiseOptions,
	ToastAction,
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
