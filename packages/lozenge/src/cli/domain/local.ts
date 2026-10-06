import { iconId, isIconName } from './icon.ts'
import { fail, ok, type Result } from './result.ts'

type LocalFile = {
	id: string
	file: string
}

const PREFIX = 'local'
const EXTENSION = '.svg'

const nameOf = (file: string): string => file.slice(0, -EXTENSION.length)

const localFiles = (files: string[]): Result<LocalFile[]> => {
	const svgs = files.filter(file => file.endsWith(EXTENSION)).sort()
	const invalid = svgs.filter(file => !isIconName(nameOf(file)))
	if (invalid.length > 0) return fail(`"local" file names must be kebab-case, found ${invalid.join(', ')}`)
	return ok(svgs.map(file => ({ id: iconId(PREFIX, nameOf(file)), file })))
}

export { localFiles }
export type { LocalFile }
