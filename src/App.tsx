import { useEffect } from 'react'
import './App.css'

function App() {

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
