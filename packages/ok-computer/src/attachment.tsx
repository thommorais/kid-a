import { Name, Remove, Root, Size, formatBytes, useAttachment } from './attachment-parts'

const Attachment: {
	Root: typeof Root
	Name: typeof Name
	Size: typeof Size
	Remove: typeof Remove
} = { Root, Name, Size, Remove }

export { Attachment, formatBytes, useAttachment }
export type { AttachmentContextValue, RootProps as AttachmentProps } from './attachment-parts'
