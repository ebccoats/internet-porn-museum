import 'dotenv/config'
import fs from 'node:fs'
import path from 'node:path'
import http from 'node:http'
import process from 'node:process'
import { fileURLToPath} from 'node:url'
import { neon } from '@neondatabase/serverless'
import { drizzle } from 'drizzle-orm/neon-http'
import { users } from './db/schema'

const sql = neon(process.env.DATABASE_URL!)
const db = drizzle({ client: sql })

const port = Number(process.env.PORT) || 3000
const __dirname = path.dirname(fileURLToPath(import.meta.url))
const distDir = path.resolve(__dirname, '../dist')

const mimeTypes: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
}

function sendJson(
    response: http.ServerResponse,
    status: number,
    body: unknown,
    extraHeaders: Record<string, string> = {},
) {
        response.writeHead(status, {
            'Content-Type': 'application/json; charset=utf-8',
            // local Vite → API on another port
            'Access-Control-Allow-Origin': 'http://localhost:5173',
            ...extraHeaders,
        })
        response.end(JSON.stringify(body))
}

function sendFile(response: http.ServerResponse, filePath: string) {
    const ext = path.extname(filePath).toLowerCase()
    const type = mimeTypes[ext] ?? 'application/octet-stream'
    response.writeHead(200, { 'Content-Type': type })
    fs.createReadStream(filePath).pipe(response)
}

function resolveStaticPath(pathname: string): string | null {
    const requested = path.resolve(
        distDir,
        pathname === '/' ? 'index.html' : pathname.slice(1),
    )

    // block path traversal (../../etc/passwd)
    if (!requested.startsWith(distDir + path.sep) && requested !== distDir) {
        return null
    }

    if (fs.existsSync(requested) && fs.statSync(requested).isFile()) {
        return requested
    }

    // SPA fallback
    const indexHtml = path.join(distDir, 'index.html')
    if (fs.existsSync(indexHtml)) {
        return indexHtml
    }

    return null
}


const server = http.createServer(async (request, response) => {
    const url = new URL(request.url ?? '/', `http://${request.headers.host}`)

    try {
        if (request.method === 'GET' && url.pathname === '/api/users') {
            const rows = await db.select().from(users)
            sendJson(response, 200, rows)
            return
        }

        if (url.pathname.startsWith('/api/')) {
            sendJson(response, 404, { error: 'Not found' })
            return
        }

        // static React build (production npm run build then npm run server)
        if (!fs.existsSync(distDir)) {
            response.writeHead(503, { 'Content-Type': 'text/plain; charset=utf-8' })
            response.end(
                'No dist/ yet. Run `npm run build` for production, or use Vite (`npm run dev`) for the UI locally.',
            )
            return
        }

        const filePath = resolveStaticPath(url.pathname)
        if (!filePath) {
            response.writeHead(403)
            response.end('Forbidden')
            return
        }

        sendFile(response, filePath)
    } catch (error) {
        console.error(error)
        sendJson(response, 500, { error: 'Server error' })
    }
})

server.listen(port, () => {
    console.log(`Server http://localhost:${port}`)
})
