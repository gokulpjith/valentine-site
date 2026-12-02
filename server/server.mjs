// Optional, dependency-free logger: node server/server.mjs
// Frontend posts here only when VITE_API_URL is set (e.g. http://localhost:5000).
import { createServer } from 'node:http'

const PORT = process.env.PORT || 5000
const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
}

createServer((req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, cors).end()
    return
  }
  if (req.method === 'POST' && req.url === '/api/response') {
    console.log(`SHE SAID YES! ❤️  ${new Date().toLocaleString()}`)
    res.writeHead(200, { ...cors, 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ status: 'Success', message: 'Recorded!' }))
    return
  }
  res.writeHead(404, cors).end()
}).listen(PORT, () => console.log(`Backend running at http://localhost:${PORT}`))
