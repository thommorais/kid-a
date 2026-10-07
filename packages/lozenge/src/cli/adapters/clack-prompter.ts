import { confirm, intro, isCancel, log, multiselect, outro, text } from '@clack/prompts'
import type { Choice, Prompter } from '../ports/prompter.ts'

const orCancelled = <T>(answer: unknown): T | undefined => (isCancel(answer) ? undefined : (answer as T))

const clackPrompter: Prompter = {
	intro,
	outro,
	info: message => log.info(message),
	chooseMany: async <T extends string>(message: string, choices: Choice<T>[]) =>
		orCancelled<T[]>(await multiselect<string>({ message, options: choices, required: true })),
	askText: async (message, initial) =>
		orCancelled<string>(await text({ message, placeholder: initial, defaultValue: initial })),
	confirm: async (message, initial) => orCancelled<boolean>(await confirm({ message, initialValue: initial })),
}

export { clackPrompter }
