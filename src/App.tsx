import { useState, useEffect } from 'react'
import './App.css'

function App() {
    const [count, setCount] = useState(0)

    useEffect(() => {
        fetch('http://localhost:3000/api/users')
            .then((response) => response.json())
            .then(console.log)
    }, [])

    return (
        <p>HELLO WORLD</p>
    )
}

export default App
