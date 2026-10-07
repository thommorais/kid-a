import { fail, ok, type Result } from './result.ts'

const parseJson = (text: string): Result<unknown> => {
	try {
		return ok(JSON.parse(text))
	} catch {
		return fail('is not valid JSON')
	}
}

export { parseJson }
