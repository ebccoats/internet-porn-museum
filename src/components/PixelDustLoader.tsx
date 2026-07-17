import { useEffect, useRef, type RefObject } from 'react'
import type { PixelDustHandle } from './PixelDust'

export function PixelDustLoader({
    dustRef,
}: {
    dustRef: RefObject<PixelDustHandle | null>
}) {
    const loaded = useRef(false)

    useEffect(() => {
        if (loaded.current) return
        loaded.current = true

        fetch('/api/pixel_dust')
            .then(response => response.json())
            .then((rows: Array<{ x: number }>) => {
                dustRef.current?.hydrate(rows.map(row => row.x))
            }) 
    }, [dustRef])
    
    return null
}
