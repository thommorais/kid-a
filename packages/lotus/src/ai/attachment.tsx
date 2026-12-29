import { Name, Remove, Root, Size } from './attachment-parts'

const Attachment: {
	Root: typeof Root
	Name: typeof Name
	Size: typeof Size
	Remove: typeof Remove
} = { Root, Name, Size, Remove }

export { Attachment }
export { formatBytes, useAttachment } from '@journ/ok-computer/attachment'
export type { AttachmentContextValue, AttachmentProps } from '@journ/ok-computer/attachment'
