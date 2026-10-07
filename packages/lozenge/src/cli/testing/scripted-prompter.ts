import type { Prompter } from '../ports/prompter.ts'

type Script = {
	selections?: (string[] | undefined)[]
	texts?: (string | undefined)[]
	confirmations?: (boolean | undefined)[]
}

type ScriptedPrompter = {
	prompter: Prompter
	messages: () => string[]
}

const scriptedPrompter = (script: Script = {}): ScriptedPrompter => {
	const selections = [...(script.selections ?? [])]
	const texts = [...(script.texts ?? [])]
	const confirmations = [...(script.confirmations ?? [])]
	const messages: string[] = []
	const record = (message: string): void => {
		messages.push(message)
	}

	return {
		messages: () => messages,
		prompter: {
			intro: record,
			outro: record,
			info: record,
			chooseMany: async <T extends string>(message: string): Promise<T[] | undefined> => {
				record(message)
				return selections.shift() as T[] | undefined
			},
			askText: async (message, initial) => {
				record(message)
				return texts.length > 0 ? texts.shift() : initial
			},
			confirm: async (message, initial) => {
				record(message)
				return confirmations.length > 0 ? confirmations.shift() : initial
			},
		},
	}
}

export { scriptedPrompter }
export type { Script, ScriptedPrompter }
