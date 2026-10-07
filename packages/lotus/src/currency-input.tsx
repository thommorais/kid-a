import { Field, Root } from './currency-input-parts'

const CurrencyInput: {
	Root: typeof Root
	Field: typeof Field
} = { Root, Field }

export { CurrencyInput }
export type { RootProps as CurrencyInputProps } from './currency-input-parts'
