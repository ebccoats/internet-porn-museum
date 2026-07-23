import { useEffect, useRef, useState } from 'react'
import { Gallery } from './components/Gallery'
import './App.css'

function App() {
    const [sessionId, setSessionId] = useState<number | null>(null)
    const sessionStarted = useRef(false)

    async function createSession(attempt = 0): Promise<{ id: number }> {
        try {
            const response = await fetch('/api/sessions', { method: 'POST' })
            if (!response.ok) throw new Error('Could not create session')
            return response.json()
        } catch (error) {
            if (attempt >= 10) throw error
            await new Promise(resolve => setTimeout(resolve, 300))
            return createSession(attempt + 1)
        }
    }

    useEffect(() => {
        // prevent React strictmode from creating two sessions in development
        if (sessionStarted.current) return
        sessionStarted.current = true
        
        createSession()
            .then(session => {
                setSessionId(session.id)
            })
            .catch(error => {
                sessionStarted.current = false
                console.error(error)
            })
        
    }, [])

    if (sessionId === null) {
        return null
    }

    return (
        <>
            <Gallery sessionId={sessionId}/>
            </>
    )
}

export default App
