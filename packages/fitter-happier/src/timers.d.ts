// Timers exist in every target runtime (browser, React Native, Node) but belong to no ES lib.
// Declared here so the package can compile without the DOM lib or @types/node.
declare function setTimeout(callback: () => void, ms?: number): unknown
declare function clearTimeout(id: unknown): void
