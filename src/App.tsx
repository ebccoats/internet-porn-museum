import { useState, useEffect } from 'react'
import './App.css'

function App() {
    const [count, setCount] = useState(0)

    useEffect(() => {
        fetch('/api/users')
            .then((response) => response.json())
            .then(console.log)
    }, [])

    return (
        <p>HELLO WORLD</p>
    )
}

export default App
