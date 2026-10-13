import { Copied, Failed, Frame, Provider, Root, Trigger, Value } from './copy-field-parts'

const CopyField: {
	Provider: typeof Provider
	Root: typeof Root
	Frame: typeof Frame
	Value: typeof Value
	Trigger: typeof Trigger
	Copied: typeof Copied
	Failed: typeof Failed
} = { Provider, Root, Frame, Value, Trigger, Copied, Failed }

export { CopyField }
export { useCopyField } from './copy-field-parts'
export type { CopyFieldContextValue, CopyStatus, RootProps as CopyFieldProps } from './copy-field-parts'
export type { ClipboardPort, CopyError } from './lib/browser-clipboard'
