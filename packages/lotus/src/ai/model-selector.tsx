import { Root, Select } from './model-selector-parts'

const ModelSelector: {
	Root: typeof Root
	Select: typeof Select
} = { Root, Select }

export { ModelSelector }
export { defaultEfforts } from '@journ/ok-computer/model-selector'
export type { ModelOption, ModelSelectProps } from '@journ/ok-computer/model-selector'
