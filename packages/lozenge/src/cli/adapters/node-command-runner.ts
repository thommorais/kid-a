import { spawn } from 'node:child_process'
import { fail, ok } from '../domain/result.ts'
import type { RunCommand } from '../ports/command-runner.ts'

const runNodeCommand: RunCommand = (command, args, directory) =>
	new Promise(resolve => {
		const child = spawn(command, args, { cwd: directory, stdio: 'inherit', shell: process.platform === 'win32' })
		child.on('error', error => resolve(fail(`${command}: ${error.message}`)))
		child.on('close', code =>
			resolve(code === 0 ? ok(null) : fail(`\`${[command, ...args].join(' ')}\` exited with code ${code}`)),
		)
	})

export { runNodeCommand }
