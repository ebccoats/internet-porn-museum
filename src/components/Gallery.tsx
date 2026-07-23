import { AsciiNude } from './AsciiNude'
import { useRef } from 'react'

export function Gallery({
    sessionId,
}: {
    sessionId: number,
}) {
    const windowRef = useRef<HTMLDivElement>(null)

    return (
        <>
            <div className="topbar">
                <div className="logo-title" id="logo-title">
                    Institute
                    <br />for Internet Pornography
                </div>
            </div>

            <div className="wall">
                <div className="museum-card"> <h1>Birth of the Digital Erotic</h1>
                    <p><span className="quote-text">
                        Listening to the voices of some of these consumers ... provides us with valuable information ... The first piece of [which] might simply be that users of pornography are able to be as articulate, intelligent and self-reflexive as other citizens.
                        <br />
                    </span>
                        <span className="quote-sayer">
                            -Alan McKee, <i>The Aesthetics of Pornography: the Insights of Consumers (2006)</i>
                        </span>
                    </p>
                    <p>
                        <span className="quote-text">
                            Variety, multiplicity are the two most powerful vehicles of lust.
                            <br />
                        </span>
                        <span className="quote-sayer">-Marquis de Sade <i>L'Histoire de Juliette, ou les Prospérités du Vice (1797)</i>
                        </span>
                    </p>
                    <p>Something about how cave paintings were undeniably horny</p>
                    <p>Abbreviated timeline of print pornography/early internet</p>
                    <dl>
                        <dt>1967</dt>
                        <dd>- Computers invented</dd>
                        <dt>1975 (for real)</dt>
                        <dd><a href="https://www.arcade-museum.com/Vending/compugraph-photo">Atari Compugraph</a> released (this is true)</dd>
                        <dt>1978</dt>
                        <dd>- 800 million copies of Hustler sold in a year</dd>
                        <dt>1991</dt>
                        <dd>- Internet made up at CERN in greater Geneva metro area</dd>
                        <dt>1992</dt>
                        <dd>- Other people can go on the internet</dd>
                        <dd>- First image file posted on the internet (not pornographic) </dd>
                    </dl>

                    <p>Blurb about CERN world wide web becoming available to others. Also here's the first image that was ever on the internet (Cernettes). Have it be a gif where it loads like images used to load (slow and in bands).</p>

                    <p>Explaining the historic work exhibited below, the very first porn on the internet</p>

            </div>
            <br/>

                <div className="crt-frame">
                    <div className="ascii-stage">
                        <AsciiNude sessionId={sessionId} boundsRef={windowRef}/>
                    </div>
                    <img
                        className="crt-frame-image"
                        src="/computer-placeholder-frame.png"
                        alt=""
                        draggable={false}
                    />
                </div>


            </div>
        </>
    )
}

