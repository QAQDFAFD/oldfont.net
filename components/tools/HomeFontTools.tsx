'use client'

import { useState } from 'react'
import LiveSpecimenStrip from '@/components/home/LiveSpecimenStrip'
import FontGeneratorTool from './FontGeneratorTool'
import UnicodeTextTool from './UnicodeTextTool'

export default function HomeFontTools({ middleSlot }: { middleSlot?: React.ReactNode }) {
  const [text, setText] = useState('Old English')
  const sharedText = { value: text, onChange: setText }

  return (
    <div className='space-y-6'>
      <div id='unicode-copy' className='scroll-mt-24 space-y-4'>
        <LiveSpecimenStrip activeText={text} onSelectSample={setText} />
        <UnicodeTextTool compact sharedText={sharedText} description='Type a name or phrase, then copy the style you like.' />
      </div>

      <nav aria-label='Other font outputs' className='flex flex-wrap items-center gap-x-6 text-sm font-semibold text-ink dark:text-ink-dark'>
        <a href='#font-image' className='inline-flex min-h-11 items-center underline decoration-brass/60 underline-offset-4 hover:text-brass'>
          Create a PNG or SVG →
        </a>
        <a href='/free-old-fonts-download' className='inline-flex min-h-11 items-center underline decoration-line-strong underline-offset-4 hover:text-brass'>
          Download 24 free TTF fonts
        </a>
      </nav>

      {middleSlot}

      <section id='font-image' className='scroll-mt-24 space-y-4' aria-labelledby='font-image-heading'>
        <div className='text-center'>
          <p className='font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-brass'>
            Interactive Type Studio
          </p>
          <h2 id='font-image-heading' className='font-typewriter mt-1 text-3xl font-semibold text-ink dark:text-ink-dark'>
            Create a font image
          </h2>
        </div>
        <FontGeneratorTool
          pageTitle='Font image maker'
          pageDescription='Preview real fonts and export your lettering as a PNG image.'
          primaryKeyword='old font generator'
          defaultFontId='unifraktur'
          sharedText={sharedText}
        />
      </section>
    </div>
  )
}
