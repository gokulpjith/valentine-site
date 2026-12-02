// Tiny event bus so React UI can talk to the imperative three.js scene.
const listeners = new Set()

export const sceneBus = {
  on(fn) {
    listeners.add(fn)
    return () => listeners.delete(fn)
  },
  emit(event) {
    listeners.forEach((fn) => fn(event))
  },
}
