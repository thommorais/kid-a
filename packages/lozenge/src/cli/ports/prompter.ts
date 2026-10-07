type Choice<T extends string> = {
	value: T
	label: string
	hint: string
}

type Prompter = {
	intro: (title: string) => void
	outro: (message: string) => void
	info: (message: string) => void
	chooseMany: <T extends string>(message: string, choices: Choice<T>[]) => Promise<T[] | undefined>
	askText: (message: string, initial: string) => Promise<string | undefined>
	confirm: (message: string, initial: boolean) => Promise<boolean | undefined>
}

export type { Choice, Prompter }
