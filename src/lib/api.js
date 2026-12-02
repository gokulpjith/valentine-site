export function notifyYes() {
  const base = import.meta.env.VITE_API_URL
  if (!base) return
  fetch(`${base}/api/response`, { method: 'POST', keepalive: true }).catch(() => {})
}
