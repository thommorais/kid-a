import { cIC, rIC, type IdleDeadline } from './idle-callback'
import { queueMicrotask } from './queue-microtask'

const DEFAULT_MIN_TASK_TIME = 0

type TaskState = {
	time: number
	visibilityState: DocumentVisibilityState
}

type Task = (state: TaskState) => void

type TaskOptions = {
	minTaskTime?: number
}

type IdleQueueOptions = TaskOptions & {
	ensureTasksRun?: boolean
	onError?: (error: unknown, state: TaskState) => void
}

type QueuedTask = {
	state: TaskState
	task: Task
	minTaskTime: number
}

const isBrowser = () => typeof window !== 'undefined' && typeof document !== 'undefined'

const isSafari = () => isBrowser() && /^((?!chrome|android).)*safari/i.test(window.navigator.userAgent)

const shouldYield = (deadline: IdleDeadline | undefined, minTaskTime: number): boolean =>
	!!deadline && deadline.timeRemaining() <= minTaskTime

const createTaskState = (): TaskState => ({
	time: Date.now(),
	visibilityState: isBrowser() ? document.visibilityState : 'visible',
})

const createIdleQueue = (options: IdleQueueOptions = {}) => {
	const { ensureTasksRun = false, minTaskTime: defaultMinTaskTime = DEFAULT_MIN_TASK_TIME, onError } = options

	let taskQueue: QueuedTask[] = []
	let idleCallbackHandle: number | null = null
	let isProcessing = false
	let currentState: TaskState | null = null
	let isDestroyed = false

	const cancelScheduledRun = () => {
		if (idleCallbackHandle !== null) {
			cIC(idleCallbackHandle)
			idleCallbackHandle = null
		}
	}

	const runTasks = (deadline?: IdleDeadline) => {
		cancelScheduledRun()

		if (isProcessing) {
			return
		}

		isProcessing = true

		try {
			while (taskQueue.length > 0 && !shouldYield(deadline, taskQueue[0]?.minTaskTime ?? 0)) {
				const nextTask = taskQueue.shift()

				if (!nextTask) {
					break
				}

				currentState = nextTask.state

				try {
					nextTask.task(nextTask.state)
				} catch (error) {
					// One failing task must not strand the rest of the queue.
					if (onError) {
						onError(error, nextTask.state)
					} else {
						setTimeout(() => {
							throw error
						}, 0)
					}
				} finally {
					currentState = null
				}
			}
		} finally {
			isProcessing = false
		}

		if (taskQueue.length > 0) {
			scheduleTasksToRun()
		}
	}

	const scheduleTasksToRun = () => {
		if (isDestroyed) {
			return
		}

		if (ensureTasksRun && isBrowser() && document.visibilityState === 'hidden') {
			queueMicrotask(() => runTasks())
		} else if (idleCallbackHandle === null) {
			idleCallbackHandle = rIC(runTasks)
		}
	}

	const enqueue = (task: Task, taskOptions: TaskOptions = {}, position: 'start' | 'end') => {
		if (isDestroyed) {
			return
		}

		const { minTaskTime = defaultMinTaskTime } = taskOptions
		const queued: QueuedTask = { state: createTaskState(), task, minTaskTime }

		if (position === 'start') {
			taskQueue.unshift(queued)
		} else {
			taskQueue.push(queued)
		}

		scheduleTasksToRun()
	}

	const runTasksImmediately = (): void => runTasks()
	const onVisibilityChange = () => {
		if (document.visibilityState === 'hidden') {
			runTasksImmediately()
		}
	}

	const listensForUnload = ensureTasksRun && isBrowser()
	const needsBeforeUnload = listensForUnload && isSafari()

	if (listensForUnload) {
		addEventListener('visibilitychange', onVisibilityChange, true)

		if (needsBeforeUnload) {
			addEventListener('beforeunload', runTasksImmediately, true)
		}
	}

	return {
		pushTask: (task: Task, taskOptions?: TaskOptions): void => enqueue(task, taskOptions, 'end'),

		/** Queues a task to run before those already pending. */
		unshiftTask: (task: Task, taskOptions?: TaskOptions): void => enqueue(task, taskOptions, 'start'),

		runTasksImmediately: (): void => runTasksImmediately(),

		hasPendingTasks: (): boolean => taskQueue.length > 0,

		clearPendingTasks: (): void => {
			taskQueue = []
			cancelScheduledRun()
		},

		getState: (): TaskState | null => currentState,

		destroy: (): void => {
			isDestroyed = true
			taskQueue = []
			cancelScheduledRun()

			if (listensForUnload) {
				removeEventListener('visibilitychange', onVisibilityChange, true)

				if (needsBeforeUnload) {
					removeEventListener('beforeunload', runTasksImmediately, true)
				}
			}
		},
	}
}

type IdleQueue = ReturnType<typeof createIdleQueue>

export { createIdleQueue }
export type { IdleQueue, IdleQueueOptions, Task, TaskOptions, TaskState }
