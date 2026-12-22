import { File, Folder, FolderContent, FolderTrigger, List, Nodes, Root } from './file-tree-parts'

const FileTree: {
	Root: typeof Root
	List: typeof List
	Folder: typeof Folder
	FolderTrigger: typeof FolderTrigger
	FolderContent: typeof FolderContent
	File: typeof File
	Nodes: typeof Nodes
} = { Root, List, Folder, FolderTrigger, FolderContent, File, Nodes }

export { FileTree }
export { fileName, useFileNode, useFileTree } from '@journ/ok-computer/file-tree'
export type { FileNode, FileNodeContextValue, FileTreeContextValue, FileTreeProps } from '@journ/ok-computer/file-tree'
