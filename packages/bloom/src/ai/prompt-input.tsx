import { Attach, Root, Stop, Submit, Textarea, Toolbar } from './prompt-input-parts'

const PromptInput: {
	Root: typeof Root
	Textarea: typeof Textarea
	Toolbar: typeof Toolbar
	Attach: typeof Attach
	Submit: typeof Submit
	Stop: typeof Stop
} = { Root, Textarea, Toolbar, Attach, Submit, Stop }

export { PromptInput }
export { usePromptInput } from '@journ/ok-computer/prompt-input'
export type { Prompt, PromptInputContextValue, PromptInputProps } from '@journ/ok-computer/prompt-input'
