import { tv, type VariantProps } from 'tailwind-variants'

type Recipe<V> = (props?: V & { class?: string | undefined }) => string

export { tv }
export type { Recipe, VariantProps }
