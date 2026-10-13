import { Decrement, Field, Increment, Root, Unit } from './quantity-input-parts'

const QuantityInput: {
	Root: typeof Root
	Decrement: typeof Decrement
	Field: typeof Field
	Increment: typeof Increment
	Unit: typeof Unit
} = { Root, Decrement, Field, Increment, Unit }

export { QuantityInput }
export type { RootProps as QuantityInputProps } from './quantity-input-parts'
