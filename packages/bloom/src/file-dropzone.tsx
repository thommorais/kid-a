import { Description, Icon, Root, Title } from './file-dropzone-parts'

const FileDropzone: {
	Root: typeof Root
	Icon: typeof Icon
	Title: typeof Title
	Description: typeof Description
} = { Root, Icon, Title, Description }

export { FileDropzone }
export type { FileRejection, RejectionReason } from './file-dropzone-parts'
