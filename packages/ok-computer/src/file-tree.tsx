import {
	File,
	Folder,
	FolderContent,
	FolderTrigger,
	List,
	Root,
	fileName,
	useFileNode,
	useFileTree,
} from './file-tree-parts'

const FileTree: {
	Root: typeof Root
	List: typeof List
	Folder: typeof Folder
	FolderTrigger: typeof FolderTrigger
	FolderContent: typeof FolderContent
	File: typeof File
} = { Root, List, Folder, FolderTrigger, FolderContent, File }

export { FileTree, fileName, useFileNode, useFileTree }
export type {
	FileNode,
	FileNodeContextValue,
	FileTreeContextValue,
	RootProps as FileTreeProps,
} from './file-tree-parts'
