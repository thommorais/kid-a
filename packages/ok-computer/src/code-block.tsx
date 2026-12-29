import { Code, Copy, CopyButton, Header, Language, Root, useCodeBlock, useCopyButton } from './code-block-parts'

const CodeBlock: {
	Root: typeof Root
	Header: typeof Header
	Language: typeof Language
	Copy: typeof Copy
	Code: typeof Code
} = { Root, Header, Language, Copy, Code }

export { CodeBlock, CopyButton, useCodeBlock, useCopyButton }
export type {
	CodeBlockContextValue,
	CopyButtonContextValue,
	CopyButtonProps,
	CopyStatus,
	RootProps as CodeBlockProps,
} from './code-block-parts'
