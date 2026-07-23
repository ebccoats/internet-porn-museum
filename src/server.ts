import 'dotenv/config'
import fs from 'node:fs'
import path from 'node:path'
import http from 'node:http'
import process from 'node:process'
import { fileURLToPath} from 'node:url'
import { neon } from '@neondatabase/serverless'
import { drizzle } from 'drizzle-orm/neon-http'
import { asc, desc, eq, gt } from 'drizzle-orm'
import { highlights, sessions, pixel_dust, events } from './db/schema'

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

async function latestResetTime() {
    const [row] = await db
        .select({ time: events.time })
        .from(events)
        .where(eq(events.type, 'reset'))
        .orderBy(desc(events.time))
        .limit(1)

    return row?.time ?? null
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
        if (request.method === 'GET' && url.pathname === '/api/pixel_dust') {
            const rows = await db
                .select({ x: pixel_dust.x })
                .from(pixel_dust)
                .orderBy(asc(pixel_dust.id))
                // only grab dust that is more recent than the latest "restoration" event
            sendJson(response, 200, rows)
            return
        }

        if (request.method === 'POST' && url.pathname === '/api/pixel_dust') {
            let body = ''

            for await (const chunk of request) {
                body += chunk
            }

            const { xs } = JSON.parse(body)

            if (
                !Array.isArray(xs) ||
                xs.length === 0 ||
                xs.length > 1500 ||
                !xs.every(
                    x => 
                        Number.isInteger(x) &&
                        x >= 0 &&
                        x <= 1_000_000,
                )
            ) {
                sendJson(response, 400, { error: 'Invalid coordinates' })
                return
            }

            await db.insert(pixel_dust).values(xs.map(x => ({ x })))
            sendJson(response, 201, { saved: xs.length })
            return
        }

        if (request.method === 'POST' && url.pathname === '/api/sessions') {
            const [session] = await db
                .insert(sessions)
                .values({})
                .returning({
                    id: sessions.id,
                })

                sendJson(response, 201, session)
                return
        }

        if (request.method === 'POST' && url.pathname === '/api/reset') {
        }

        if (request.method === 'GET' && url.pathname === '/api/highlights') {
            const resetAt = await latestResetTime()
            const rows =  resetAt
                ? await db
                    .select({
                        startIndex: highlights.startIndex,
                        endIndex: highlights.endIndex,
                    })
                    .from(highlights)
                    .where(gt(highlights.createdAt, resetAt))
                    .orderBy(asc(highlights.id))
                : await db
                    .select({
                        startIndex: highlights.startIndex,
                        endIndex: highlights.endIndex,
                    })
                    .from(highlights)
                    .orderBy(asc(highlights.id))


            sendJson(response, 200, rows)
            return
        }

        if (request.method === 'POST' && url.pathname === '/api/highlights') {
            let body = ''

            for await (const chunk of request) {
                body += chunk
            }

            const { sessionId, startIndex, endIndex } = JSON.parse(body)

            if (
                !Number.isInteger(sessionId) ||
                sessionId <= 0 ||
                !Number.isInteger(startIndex) ||
                !Number.isInteger(endIndex) ||
                startIndex < 0 ||
                endIndex <= startIndex ||
                endIndex > 1_000_000
            ) {
                sendJson(response, 400, { error: 'Invalid highlight' })
                return
            }

            await db.insert(highlights).values({
                sessionId,
                startIndex,
                endIndex,
            })

            sendJson(response, 201, { saved: true })
            return
        }

        if (request.method === 'POST' && url.pathname === '/api/reset') {
            const [event] = await db
                .insert(events)
                .values({ type: 'reset' })
                .returning({
                    id: events.id,
                    type: events.type,
                    time: events.time,
                })
            
            sendJson(response, 201, event)
            return
        }

        if (request.method  === 'GET' && url.pathname === '/api/reset') {
            const resetAt = await latestResetTime()
            sendJson(response, 200, { resetAt })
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
