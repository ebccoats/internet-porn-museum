import {
    forwardRef,
    useEffect,
    useImperativeHandle,
    useRef,
    type RefObject,
} from 'react'

export type Point = {
    x: number
    y: number
}

export type PixelDustHandle = {
    hydrate(xs: number[]): void
    emit(points: Point[]): void
}

export type FloorMode = 'nude' | 'window'

type Particle = Point & {
    vx: number
    vy: number
    size: number
    persist?: boolean
    resting: boolean 
}

type FloorBounds = {
    left: number
    right: number
    top: number
    floor: number
    width: number
}

type PixelDustProps = {
    floorMode?: FloorMode
    nudeRef: RefObject<HTMLElement | null>
    windowsRef: RefObject<HTMLElement | null>
}

function getFloorElement(
    floorMode: FloorMode,
    nudeRef: RefObject<HTMLElement | null>,
    windowsRef: RefObject<HTMLElement | null>,
) {
    return floorMode === 'nude' ? nudeRef.current : windowsRef.current
}

function getFloorBounds(el: HTMLElement | null): FloorBounds {
    if (!el) {
        const width = Math.max(
            document.body.scrollWidth,
            document.documentElement.scrollWidth,
        )
        const floor = Math.max(
            document.body.scrollHeight,
            document.documentElement.scrollHeight,
        )

        return { left: 0, right: width, top: 0, floor, width }
    }

    const rect = el.getBoundingClientRect()

    return {
        left: rect.left + window.scrollX,
        right: rect.right + window.scrollX,
        top: rect.top + window.scrollY,
        floor: rect.bottom + window.scrollY,
        width: Math.max(1, Math.floor(rect.width)),
    }
}

export const PixelDust = forwardRef<PixelDustHandle, PixelDustProps>(
    function PixelDust(
        { floorMode = 'window', nudeRef, windowsRef },
            ref,
    ) {
        const canvasRef = useRef<HTMLCanvasElement>(null)
        const particles = useRef<Particle[]>([])
        const pileSurface = useRef<number[]>([])
        const MAX_PARTICLE_SIZE = 3

        const pendingXs = useRef<number[]>([])
        const saveTimer = useRef<number | null>(null)
        const X_SCALE = 1_000_000


        function commitForSave(x: number) {
            pendingXs.current.push(Math.round(x))

            if (saveTimer.current !== null) return

            saveTimer.current = window.setTimeout(() => {
                const xs = pendingXs.current.splice(0)
                saveTimer.current = null

                void fetch('/api/pixel_dust', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ xs }),
                })
            }, 500)
        }

        useImperativeHandle(ref, () => ({
            hydrate(xs) {
                const bounds = getFloorBounds(
                    getFloorElement(floorMode, nudeRef, windowsRef)
                )

                pileSurface.current = Array(bounds.width).fill(bounds.floor)

                for (const storedX of xs) {
                    let column = Math.max(
                        0,
                        Math.min(
                            bounds.width - 1,
                            Math.round((storedX / X_SCALE) * Math.max(0, bounds.width - 1)),
                        ),
                    )

                    const size = 1

                    while (true) {
                        const pileTop = pileSurface.current[column]
                        const left = pileSurface.current[column - 1] ?? -Infinity
                        const right = pileSurface.current[column + 1] ?? -Infinity
                        const lowerSide = Math.max(left,right)

                        if (lowerSide > pileTop + size) {
                            column +=
                                left > right
                                    ? -1
                                    : left < right
                                        ? 1
                                        : Math.random() < 0.5
                                            ? -1
                                            : 1
                            column = Math.max(0, Math.min(bounds.width - 1, column))
                            continue
                        }

                        const y = pileTop - size
                        pileSurface.current[column] = y

                        particles.current.push({
                            x: bounds.left + column,
                            y,
                            vx: 0,
                            vy: 0,
                            size,
                            resting: true,
                            persist: false,
                        })
                        break
                    }
                }
            },

            emit(points) {
                // prevent extremley large selections from overwhelming the browser
                const step = Math.max(1, Math.ceil(points.length / 1500))

                for (let index = 0; index < points.length; index += step) {
                    const point = points[index]
                    const size = Math.floor(Math.random() * MAX_PARTICLE_SIZE) + 1

                    particles.current.push({
                        ...point,
                        vx: (Math.random() - 0.5) * 50, 
                        vy: size * 20,
                        size,
                        resting: false,
                    })
                }
            },
        }), [floorMode, nudeRef, windowsRef])

    useEffect(() => {
        const canvas = canvasRef.current
        if (!canvas) return

        const context = canvas.getContext('2d')
        if (!context) return

        let previousTime = performance.now()
        let animationFrame = 0

        function animate(time: number) {
            const pixelRatio = window.devicePixelRatio || 1

            const nudeEl = nudeRef.current
            const viewEl = windowsRef.current 

            const width = viewEl?.clientWidth ?? window.innerWidth 
            const height = Math.max(
                1,
                Math.floor(nudeEl?.getBoundingClientRect().height ?? 64)
            )

            if (
                canvas!.width !== width * pixelRatio ||
                canvas!.height !== height * pixelRatio
            ) {
                canvas!.width = width * pixelRatio
                canvas!.height = height * pixelRatio
            }

            context!.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0)
            context!.clearRect(0, 0, width, height)

            const delta = Math.min((time - previousTime) / 1000, 0.033)
            previousTime = time

            const bounds = getFloorBounds(
                getFloorElement(floorMode, nudeRef, windowsRef),
            )

            const columnCount = bounds.width

            if (pileSurface.current.length !== columnCount) {
                pileSurface.current = Array(columnCount).fill(bounds.floor)
            }

            context!.fillStyle = '#000'

            for (const particle of particles.current) {
                if (!particle.resting) {
                    particle.vy += 900 * delta
                    particle.x += particle.vx * delta
                    particle.y += particle.vy * delta

                    particle.x = Math.max(
                        bounds.left,
                        Math.min(bounds.right - particle.size, particle.x),
                    )

                    const column = Math.max(
                        0,
                        Math.min(
                            columnCount - 1, 
                            Math.floor(particle.x - bounds.left),
                        ),
                    )

                    const pileTop = pileSurface.current[column]

                    if (particle.y + particle.size >= pileTop) {
                        const left = pileSurface.current[column - 1] ?? -Infinity
                        const right = pileSurface.current[column + 1] ?? -Infinity
                        const lowerSide = Math.max(left, right)

                        if (lowerSide > pileTop + particle.size) {
                            particle.x += 
                                left > right 
                                    ? -1 
                                    : left < right 
                                        ? 1 
                                        : Math.random() < 0.5 
                                            ? -1 
                                            : 1
                            particle.y = pileTop - particle.size
                            particle.vx = particle.vy = 0
                        } else {
                            particle.y = pileTop - particle.size
                            particle.x = bounds.left + column
                            particle.vx = particle.vy = 0
                            particle.resting = true
                            pileSurface.current[column] = particle.y
                            
                            const localX = particle.x - bounds.left
                            const normalizedX = Math.round(
                                (Math.max(0, Math.min(bounds.width -1, localX)) /
                                    Math.max(1, bounds.width - 1)) *
                                    X_SCALE,
                            )
                            commitForSave(normalizedX)
                        }
                    }
                }
                
                const stripTop = bounds.floor - height

                context!.fillRect(
                    particle.x - bounds.left + /* if needed */ 0,
                    particle.y - stripTop,
                    particle.size,
                    particle.size,
                )
            }

            animationFrame = requestAnimationFrame(animate)
        }

        animationFrame = requestAnimationFrame(animate)

        return () => cancelAnimationFrame(animationFrame)
    }, [floorMode, nudeRef, windowsRef])

    return (
        <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="pixel-dust-canvas"
            style={{
                pointerEvents: 'none',
            }}
        />
    )
    },
)

