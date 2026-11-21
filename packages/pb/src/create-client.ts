import PocketBase, { LocalAuthStore, normalizeUnknownQueryParams, type SendOptions } from 'pocketbase'

type ClientConfig = {
	readonly baseUrl: string
	readonly autoCancellation?: boolean
	readonly authStorageKey?: string
}

const requestKeyOf = (path: string, options: SendOptions): string => {
	const normalized: SendOptions = { ...options, query: { ...options.query } }
	normalizeUnknownQueryParams(normalized)
	const { method = 'GET', query = {} } = normalized
	const params = Object.keys(query)
		.sort()
		.map(name => `${name}=${JSON.stringify(query[name])}`)
		.join('&')

	return `${method} ${path}${params ? `?${params}` : ''}`
}

const choosesOwnKey = ({ requestKey, $autoCancel, $cancelKey, query }: SendOptions): boolean =>
	requestKey !== undefined ||
	$autoCancel === false ||
	query?.['$autoCancel'] === false ||
	Boolean($cancelKey ?? query?.['$cancelKey'])

const createClient = <TClient extends PocketBase = PocketBase>({
	baseUrl,
	autoCancellation = true,
	authStorageKey,
}: ClientConfig): TClient => {
	const client = new PocketBase(baseUrl, new LocalAuthStore(authStorageKey))
	const send = client.send.bind(client)

	client.send = <T>(path: string, options: SendOptions): Promise<T> =>
		send<T>(path, choosesOwnKey(options) ? options : { ...options, requestKey: requestKeyOf(path, options) })
	client.autoCancellation(autoCancellation)

	return client as TClient
}

export { createClient, requestKeyOf }
export type { ClientConfig }
