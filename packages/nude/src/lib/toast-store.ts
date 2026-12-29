import {
	createToastStore,
	type ToastApi,
	type ToastStore,
	type ToastClasses,
	type ToastData,
} from '@journ/fitter-happier/toast-store'
import type { CSSProperties, MouseEvent, ReactNode } from 'react'

type ToastAction = {
	label: ReactNode
	onClick: (event: MouseEvent<HTMLButtonElement>) => void
	actionButtonStyle?: CSSProperties
}
type ToastStyles = {
	className?: string
	classNames?: ToastClasses
	descriptionClassName?: string
	style?: CSSProperties
	actionButtonStyle?: CSSProperties
	cancelButtonStyle?: CSSProperties
}
type View = {
	node: ReactNode
	props: ToastStyles & {
		action?: ToastAction | ReactNode
		cancel?: ToastAction | ReactNode
	}
}
type Notification = ToastData<View>

const store: ToastStore<View> = createToastStore<View>()

// Manual dismissal reports onDismiss. Actions and expiry have their own callbacks.
const dismiss: ToastApi<View>['dismiss'] = id => {
	const active = store.getToasts()
	store.dismiss(id)
	for (const toast of active) {
		if (id === undefined || toast.id === id) toast.onDismiss?.(toast)
	}
	return id
}

const show: ToastApi<View> = Object.assign(store.message, {
	message: store.message,
	success: store.success,
	error: store.error,
	info: store.info,
	warning: store.warning,
	loading: store.loading,
	custom: store.custom,
	promise: store.promise,
	getHistory: store.getHistory,
	getToasts: store.getToasts,
	dismiss,
})

export { show, store }
export type { Notification, ToastStyles }
