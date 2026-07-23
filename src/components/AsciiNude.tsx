import { useRef, useState, useEffect, type RefObject } from "react"
import { gradient, pristineNude } from '../assets/nude'
import {
    PixelDust,
    type PixelDustHandle,
    type Point,
    type FloorMode,
} from './PixelDust'
import { PixelDustLoader } from './PixelDustLoader'


type Highlight = {
    startIndex: number
    endIndex: number
}

function applyHighlights(text: string, highlights: Highlight[]) {
    const changes = new Int32Array(text.length + 1)

    for (const highlight of highlights) {
        const start = Math.max(0, Math.min(text.length, highlight.startIndex))
        const end = Math.max(start, Math.min(text.length, highlight.endIndex))

        changes[start]++
        changes[end]--
    }

    let degradation = 0
    let result = ''

    for (let index = 0; index < text.length; index++) {
        degradation += changes[index]

        const character = text[index]
        const gradientIndex = gradient.indexOf(character)

        result +=
            gradientIndex === -1
                ? character
                : gradient[
                    Math.min(gradient.length - 1, gradientIndex + degradation)
                ]
    }

    return result
}


function getCharacterPoints(
    textNode: Text,
    start: number,
    end: number,
): Point[] {
    const points: Array<{ x: number; y: number }> = []
    const range = document.createRange()

    for (let offset = start; offset < end; offset++) {
        const character = textNode.data[offset]

        if (character === '\n' || character === ' ') continue

        range.setStart(textNode, offset)
        range.setEnd(textNode, offset + 1)

        const rect = range.getBoundingClientRect()

        if (rect.width === 0 && rect.height === 0) continue

        points.push({
            x: rect.left + window.scrollX + rect.width / 2,
            y: rect.top + window.scrollY + rect.height / 2,
        })
    }

    range.detach()
    return points
}

function lightenCharacter(character: string) {
    const index = gradient.indexOf(character)

    if (index === -1 || index === gradient.length -1) {
        return character
    }

    return gradient[index + 1]
}

function degradeRange(text: string, start: number, end: number) {
    return (
        text.slice(0, start) + 
        text
            .slice(start, end)
            .replace(/[@#%*+=\-:. ]/g, lightenCharacter) +
        text.slice(end)
    )
}

export function AsciiNude({
    sessionId,
    boundsRef,
    floorMode = 'window',
}: {
    sessionId: number
    boundsRef: RefObject<HTMLDivElement | null>
    floorMode?: FloorMode
}) {
    const [ascii, setAscii] = useState<string | null>(null)
    const preRef = useRef<HTMLPreElement>(null)
    const dustRef = useRef<PixelDustHandle>(null)

    useEffect(() => {
        fetch('/api/highlights')
            .then(response => response.json())
            .then((highlights: Highlight[]) => {
                setAscii(applyHighlights(pristineNude, highlights))
            })
    }, [])



    function degradeSelection() {
        const selection = window.getSelection()
        const pre = preRef.current

        if (!selection || selection.isCollapsed || !pre) return

        const range = selection.getRangeAt(0)
        if (!pre.contains(range.commonAncestorContainer)) return

        const start = range.startOffset
        const end = range.endOffset

        const textNode = pre.firstChild

        if (!(textNode instanceof Text)) return

        const points = getCharacterPoints(textNode, start, end)
        dustRef.current?.emit(points)

        setAscii(current => current === null ? current : degradeRange(current, start, end))

        void fetch('/api/highlights', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                sessionId,
                startIndex: start,
                endIndex: end,
            }),
        })

        selection.removeAllRanges()
    }

    if (ascii === null) {
        return null
    }

    return (
        <>
            <div className="ascii-window" ref={boundsRef}>
                <pre
                ref={preRef}
                className="ascii-nude"
                onPointerUp={degradeSelection}
                onKeyUp={degradeSelection}
                >{ascii}</pre>

                <div className="pixel-dust-anchor">
                    <PixelDust 
                        ref={dustRef}
                        floorMode={floorMode}
                        nudeRef={preRef}
                        windowsRef={boundsRef}
                    />
                    <PixelDustLoader dustRef={dustRef} />
                </div>
            </div>

    </>
    )
}
