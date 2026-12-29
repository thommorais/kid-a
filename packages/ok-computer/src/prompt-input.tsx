import { Attach, Root, Stop, Submit, Textarea, usePromptInput } from './prompt-input-parts'

const PromptInput: {
	Root: typeof Root
	Textarea: typeof Textarea
	Attach: typeof Attach
	Submit: typeof Submit
	Stop: typeof Stop
} = { Root, Textarea, Attach, Submit, Stop }

export { PromptInput, usePromptInput }
export type { Prompt, PromptInputContextValue, RootProps as PromptInputProps } from './prompt-input-parts'
