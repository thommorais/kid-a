import { fail, ok, type Result } from './result'

type RecorderError = 'unsupported' | 'denied' | 'failed'
type RecorderSession = { stop: () => Promise<Result<Blob, RecorderError>>; cancel: () => void }
type RecorderPort = (onLevel: (level: number) => void) => Promise<Result<RecorderSession, RecorderError>>

const METER_INTERVAL = 100

const levelOf = (samples: Uint8Array): number =>
	Math.sqrt(samples.reduce((total, sample) => total + ((sample - 128) / 128) ** 2, 0) / samples.length)

const release = (stream: MediaStream): void => {
	for (const track of stream.getTracks()) track.stop()
}

const meter = (stream: MediaStream, onLevel: (level: number) => void): (() => void) => {
	if (typeof AudioContext === 'undefined') return () => undefined

	const context = new AudioContext()
	const analyser = context.createAnalyser()
	const samples = new Uint8Array(analyser.fftSize)
	context.createMediaStreamSource(stream).connect(analyser)
	const interval = setInterval(() => {
		analyser.getByteTimeDomainData(samples)
		onLevel(levelOf(samples))
	}, METER_INTERVAL)

	return () => {
		clearInterval(interval)
		void context.close()
	}
}

const record = (stream: MediaStream, onLevel: (level: number) => void): Result<RecorderSession, RecorderError> => {
	try {
		const media = new MediaRecorder(stream)
		const chunks: Blob[] = []
		const stopMeter = meter(stream, onLevel)
		const finish = () => {
			stopMeter()
			release(stream)
		}

		media.addEventListener('dataavailable', event => {
			if (event.data.size > 0) chunks.push(event.data)
		})
		media.start()

		return ok({
			stop: () =>
				new Promise(resolve => {
					media.addEventListener(
						'stop',
						() => {
							finish()
							resolve(ok(new Blob(chunks, { type: media.mimeType })))
						},
						{ once: true },
					)
					media.addEventListener(
						'error',
						() => {
							finish()
							resolve(fail('failed'))
						},
						{ once: true },
					)
					media.stop()
				}),
			cancel: () => {
				if (media.state !== 'inactive') media.stop()
				finish()
			},
		})
	} catch {
		release(stream)
		return fail('failed')
	}
}

const browserRecorder: RecorderPort = async onLevel => {
	if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined')
		return fail('unsupported')

	const stream = await navigator.mediaDevices.getUserMedia({ audio: true }).catch(() => null)

	return stream ? record(stream, onLevel) : fail('denied')
}

export { browserRecorder }
export type { RecorderError, RecorderPort, RecorderSession }
