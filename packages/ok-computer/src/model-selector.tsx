import { Root, Select, defaultEfforts } from './model-selector-parts'

const ModelSelector: {
	Root: typeof Root
	Select: typeof Select
} = { Root, Select }

export { ModelSelector, defaultEfforts }
export type { ModelOption, SelectProps as ModelSelectProps } from './model-selector-parts'
