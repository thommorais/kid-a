import { Decrement, Field, Increment, Root } from './quantity-input-parts'

const QuantityInput: {
	Root: typeof Root
	Decrement: typeof Decrement
	Field: typeof Field
	Increment: typeof Increment
} = { Root, Decrement, Field, Increment }

export { QuantityInput }
export type { RootProps as QuantityInputProps } from './quantity-input-parts'
