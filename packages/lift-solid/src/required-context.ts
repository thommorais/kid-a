import { createContext, useContext } from 'solid-js'

export function createRequiredContext<T>(owner: string) {
	const context = createContext<T | null>(null, { name: owner })
	const read = () => {
		const value = useContext(context)
		if (value === null) throw new Error(`Must be rendered inside ${owner}`)
		return value
	}
	return [context, read] as const
}
