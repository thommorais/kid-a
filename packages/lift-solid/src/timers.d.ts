// Timers exist in browsers, React Native and Node but belong to no ES lib.
// Declared here so the package compiles without the DOM lib or @types/node.
declare function setTimeout(callback: () => void, ms?: number): unknown
declare function clearTimeout(id: unknown): void
