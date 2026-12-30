import type { JSX } from '@solidjs/web'
import * as core from '@journ/fitter-happier/toast-store'

type ToastAction = { label: JSX.Element; onClick: (event: MouseEvent) => void }
type View = {
	node: JSX.Element
	props: {
		action?: ToastAction | JSX.Element
		cancel?: ToastAction | JSX.Element
		class?: string
		classes?: core.ToastClasses
		style?: JSX.CSSProperties
	}
}
type ToastStore = core.ToastStore<View>
type ToastOptions = core.ToastOptions<View>
type ToastContent = core.ToastContent<View>
type ToastData = core.ToastData<View>
type ToastEvent = core.ToastEvent<View>
type ToastListener = core.ToastListener<View>
type PromiseOptions<Data> = core.PromiseOptions<View, Data>

const isAction = (value: unknown): value is ToastAction =>
	typeof value === 'object' && value !== null && 'label' in value && 'onClick' in value

const createToastStore = () => core.createToastStore<View>()
const toastStore = createToastStore()

export { createToastStore, isAction, toastStore }
export type {
	PromiseOptions,
	ToastAction,
	ToastContent,
	ToastData,
	ToastEvent,
	ToastListener,
	ToastOptions,
	ToastStore,
}
export type { PromiseHandle, ToastClasses, ToastId, ToastPosition, ToastType } from '@journ/fitter-happier/toast-store'
