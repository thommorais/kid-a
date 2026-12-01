import {
	createIdleQueue as makeQueue,
	type IdleQueue,
	type Task,
	type TaskOptions,
	type TaskState,
} from '@journ/fitter-happier-dom/idle-queue'
import { createEffect } from 'solid-js'

type IdleQueuePrimitiveOptions = {
	ensureTasksRun?: boolean
	minTaskTime?: number
	onError?: (error: unknown) => void
}

type IdleQueuePrimitiveReturnValue = {
	pushTask: (task: Task, options?: TaskOptions) => void
	unshiftTask: (task: Task, options?: TaskOptions) => void
	runTasksImmediately: () => void
	hasPendingTasks: () => boolean
	clearPendingTasks: () => void
	getState: () => TaskState | null
}

export function createIdleQueue(options: IdleQueuePrimitiveOptions = {}): IdleQueuePrimitiveReturnValue {
	let queue: IdleQueue | undefined
	createEffect(
		() => ({ ensureTasksRun: options.ensureTasksRun ?? true, minTaskTime: options.minTaskTime ?? 0 }),
		config => {
			queue = makeQueue({ ...config, onError: error => options.onError?.(error) })
			return () => {
				queue?.destroy()
				queue = undefined
			}
		},
	)
	return {
		pushTask: (task, options) => queue?.pushTask(task, options),
		unshiftTask: (task, options) => queue?.unshiftTask(task, options),
		runTasksImmediately: () => queue?.runTasksImmediately(),
		hasPendingTasks: () => queue?.hasPendingTasks() ?? false,
		clearPendingTasks: () => queue?.clearPendingTasks(),
		getState: () => queue?.getState() ?? null,
	}
}
export type { IdleQueuePrimitiveOptions, IdleQueuePrimitiveReturnValue }
