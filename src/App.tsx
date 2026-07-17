import { useEffect, useRef, useState } from 'react'
import { AsciiNude } from './components/AsciiNude'
import './App.css'

function App() {
    const [sessionId, setSessionId] = useState<number | null>(null)
    const sessionStarted = useRef(false)

    useEffect(() => {
        // prevent React strictmode from creating two sessions in development
        if (sessionStarted.current) return
        sessionStarted.current = true

        fetch('/api/sessions', {
            method: 'POST',
        })
            .then(response => {
                if (!response.ok) throw new Error('Could not create session')
                return response.json()
            })
            .then((session: { id: number }) => {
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
        <AsciiNude sessionId={sessionId} />
    )
}

export default App
