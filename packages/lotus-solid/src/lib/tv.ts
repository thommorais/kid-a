export { recipe as tv } from '@journ/fitter-happier/tailwind'

export type Recipe<V> = (props?: V & { class?: string | undefined }) => string
