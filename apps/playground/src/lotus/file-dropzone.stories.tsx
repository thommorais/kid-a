import { FileDropzone, type FileRejection } from '@journ/lotus/file-dropzone'
import { FileUp } from 'lucide-react'
import { useState } from 'react'
import { Column } from './frame'

const reasons = { type: 'wrong type', size: 'too large' } as const

export const Default = ({ maxSize }: { maxSize: number }) => {
	const [files, setFiles] = useState<File[]>([])
	const [rejected, setRejected] = useState<FileRejection[]>([])
	return (
		<Column>
			<FileDropzone.Root
				aria-label='Upload statements'
				accept='image/*,.pdf'
				maxSize={maxSize}
				onFilesAccepted={accepted => setFiles(current => [...current, ...accepted])}
				onFilesRejected={setRejected}
			>
				<FileDropzone.Icon>
					<FileUp />
				</FileDropzone.Icon>
				<FileDropzone.Title>Drop statements here</FileDropzone.Title>
				<FileDropzone.Description>Images or PDF, up to {maxSize / 1_000_000} MB each.</FileDropzone.Description>
			</FileDropzone.Root>
			{files.map(file => (
				<p key={file.name + file.size} className='text-sm/5'>
					{file.name}
				</p>
			))}
			{rejected.map(({ file, reason }) => (
				<p key={file.name + file.size} className='text-journ-coral text-sm/5'>
					{file.name}: {reasons[reason as keyof typeof reasons] ?? 'one file only'}
				</p>
			))}
		</Column>
	)
}
Default.args = { maxSize: 2_000_000 }

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Lotus / components / File Dropzone' }
