import { Field, Root, Tag, Tags, useTagInput } from './tag-input-parts'

const TagInput: {
	Root: typeof Root
	Tags: typeof Tags
	Tag: typeof Tag
	Field: typeof Field
} = { Root, Tags, Tag, Field }

export { TagInput, useTagInput }
export type { RootProps as TagInputProps } from './tag-input-parts'
