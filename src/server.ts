import 'dotenv/config'
import http from 'node:http'
import { neon } from '@neondatabase/serverless'
import { drizzle } from 'drizzle-orm/neon-http'
import process from 'process'
import { users } from './db/schema'

const sql = neon(process.env.DATABASE_URL!)
const db = drizzle({ client: sql })

const port = Number(process.env.PORT) || 3000

const server = http.createServer(async (request, response) => {
    const url = new URL(request.url ?? '/', `http://${request.headers.host}`)

    try {
        if (request.method === 'GET' && url.pathname === '/api/users') {
            const rows = await db.select().from(users)
            response.writeHead(200, {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': 'http://localhost:5173',
            })
            response.end(JSON.stringify(rows))
            return
        }

        response.writeHead(404)
        response.end('Not found')
    } catch (error) {
        console.error(error)
        response.writeHead(500, { 'Content-Type': 'application/json' })
        response.end(JSON.stringify({ error: 'Server error' }))
    }
})

server.listen(port, () => {
    console.log(`API http://localhost:${port}`)
})
