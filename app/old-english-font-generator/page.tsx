import type { Metadata } from 'next'
import Link from 'next/link'
import EraCopywriterWidget from '@/components/ai/EraCopywriterWidget'
import FinishedWorkGallery from '@/components/studio/FinishedWorkGallery'
import FontGeneratorTool from '@/components/tools/FontGeneratorTool'
import UnicodeTextTool from '@/components/tools/UnicodeTextTool'
import { buildToolMetadata } from '@/lib/seo'
import { applicationSchema, breadcrumbSchema, faqSchema } from '@/lib/schema'
import { HOME_URL, pageUrl } from '@/lib/site'

const url = pageUrl('/old-english-font-generator')
const faqs = [
  { question: 'How do I copy and paste Old English text?', answer: 'Enter your text above, choose Old English, Bold Old English, or Gothic Cross Fraktur, and press Copy. Paste the result into Instagram, TikTok, Discord, or Word.' },
  { question: 'Can I use this old english font text generator copy and paste for bios and tattoos?', answer: 'Yes. Type your phrase once in the free old english font text generator copy and paste box above to copy Unicode Fraktur for Instagram, TikTok, or Discord, or use the outlined vector and 3D material studio at /ai-font-generator for print-ready Gold Foil artwork and true vector paths. No sign-up is required.' },
  { question: 'What is the best old english tattoo font?', answer: 'For an old english tattoo font, blackletter faces such as UnifrakturCook, Unifraktur Maguntia, Pirata One, and Texturina keep bold strokes that age well on forearms and chests. Try them on a real skin photo and export a 300DPI mirrored thermal stencil with the Tattoo Font Generator at /tattoo-font-generator.' },
  { question: 'Can I copy any blackletter font into my bio?', answer: 'Copyable styles use Unicode Fraktur characters. Fonts such as UnifrakturCook and Pirata One render exact calligraphy on this site—use the Blackletter Studio below to export PNG or true outlined Vector SVG.' },
  { question: 'Why do some characters stay the same or show as boxes?', answer: 'Unicode Fraktur covers Latin letters A–Z and a–z. Numbers, accented characters, and emoji remain unchanged. Missing boxes mean the receiving app lacks glyph support.' },
  { question: 'Can I translate modern English into medieval or Shakespearean phrasing?', answer: 'Yes. Use the AI Historical Copywriter on this page to rewrite modern phrases into medieval or Shakespearean English before styling.' },
  { question: 'Can I use the result for a tattoo or logo?', answer: 'Compare blackletter styles in the Studio below, try our dedicated Tattoo Font Generator skin try-on at /tattoo-font-generator, or open the AI Font Generator at /ai-font-generator for 3D gold foil, liquid chrome, and true outlined vector SVG.' }
]

function renderFaqAnswer(answer: string) {
  return answer.split(/(\/tattoo-font-generator|\/ai-font-generator)/).map((part, index) => {
    if (part === '/tattoo-font-generator') {
      return <Link key={index} href='/tattoo-font-generator' className='underline underline-offset-4'>{part}</Link>
    }
    if (part === '/ai-font-generator') {
      return <Link key={index} href='/ai-font-generator' className='underline underline-offset-4'>{part}</Link>
    }
    return part
  })
}

export const generateMetadata = (): Metadata => buildToolMetadata({
  title: 'Old English Font Generator – Copy & Paste (Free)',
  description: 'Free Old English font text generator to copy and paste Fraktur & blackletter lettering for Instagram, TikTok, Discord & Word, or export crisp blackletter PNGs. No sign-up.',
  url,
  keywords: [
    'old english font generator',
    'old english font text generator copy and paste',
    'olde english font generator',
    'old english text generator',
    'old english tattoo font',
    'blackletter font generator'
  ]
})

export default function OldEnglishFontGeneratorPage() {
  const schema = { '@context': 'https://schema.org', '@graph': [
    applicationSchema({ name: 'Old English Font Generator', url, description: 'Convert Latin letters to copyable Unicode Fraktur, or create PNG images with blackletter fonts.' }),
    breadcrumbSchema([{ name: 'Home', url: HOME_URL }, { name: 'Old English Font Generator', url }]),
    faqSchema(faqs)
  ] }

  return (
    <div className='space-y-8 pb-16'>
      <header className='space-y-3'>
        <nav aria-label='Breadcrumb' className='text-sm text-gray-600'><Link href='/' className='underline'>Home</Link> / Old English Font Generator</nav>
        <h1 className='text-3xl font-semibold text-ink sm:text-4xl'>Old English Font Generator – Copy &amp; Paste Text (Free)</h1>
        <p className='max-w-3xl text-lg text-gray-700'>Free Old English font text generator to copy and paste. Create copyable gothic lettering for a nickname or bio, or make an image with a real blackletter font. Free to use, with no account required.</p>
        <a href='#image-maker' className='inline-block text-sm font-semibold text-ink underline underline-offset-4'>Need a tattoo, logo or invitation? Jump to the image maker ↓</a>
      </header>
      <UnicodeTextTool
        heading='Copy & paste Old English text'
        description='Type once to copy regular Fraktur, bold Old English, or ornate gothic cross lettering.'
        styles={['fraktur', 'bold-fraktur', 'gothic-cross', 'medieval-crest', 'script', 'bold-script']}
      />
      <section id='image-maker' className='scroll-mt-6 space-y-4'>
        <h2 className='text-2xl font-semibold text-ink'>Blackletter font image &amp; SVG studio</h2>
        <p className='text-gray-700'>Preview your words in traditional UnifrakturCook, UnifrakturMaguntia, and classic blackletter faces, then export a free PNG. Looking for dark streetwear crests or tattoo skin previews? Try our dedicated <Link href='/gothic-font-generator' className='underline'>Gothic Font Generator</Link> or <Link href='/tattoo-font-generator' className='underline'>Tattoo Font Generator</Link>.</p>
        <FinishedWorkGallery showStudioLink={false} />
        <FontGeneratorTool pageTitle='Create blackletter lettering' pageDescription='Choose a blackletter font, adjust curve & ink, then export PNG or SVG.'
          primaryKeyword='old english font generator' defaultFontId='unifraktur' showTattooControls
          allowedFontIds={['unifraktur', 'unifraktur-maguntia', 'texturina', 'grenze-gotisch', 'astloch', 'bokor', 'germania-one', 'medieval', 'pirata']} />
      </section>
      <EraCopywriterWidget defaultEra='medieval' />
      <section className='space-y-4 text-gray-700'>
        <h2 className='text-2xl font-semibold text-ink'>Copyable text or a font image?</h2>
        <div className='grid gap-4 sm:grid-cols-2'>
          <div className='rounded-lg border border-brass/30 bg-white p-5'><h3 className='font-semibold text-ink'>For nicknames and short captions</h3><p className='mt-2'>Unicode Fraktur travels with the text when pasted. It does not require installing a font, but some platforms restrict special characters. Screen readers and search may handle these symbols differently from ordinary letters.</p></div>
          <div className='rounded-lg border border-brass/30 bg-white p-5'><h3 className='font-semibold text-ink'>For designs and printed lettering</h3><p className='mt-2'>Real fonts offer distinct letter shapes. Compare a short name or phrase in the image maker, then export at twice the preview resolution. Add a plain-text caption when sharing an image.</p></div>
        </div>
      </section>
      <section className='space-y-4 text-gray-700'>
        <h2 className='text-2xl font-semibold text-ink'>Old English copy &amp; paste vs. tattoo lettering vs. 3D material studio</h2>
        <div className='grid gap-4 sm:grid-cols-3'>
          <div className='rounded-lg border border-brass/30 bg-white p-5'>
            <h3 className='font-semibold text-ink'>Free copy &amp; paste Unicode</h3>
            <p className='mt-2 text-sm'>Use the old english font text generator copy and paste box above for Instagram, TikTok, Discord, and Word bios. No account, no install—just one-click copy.</p>
          </div>
          <div className='rounded-lg border border-brass/30 bg-white p-5'>
            <h3 className='font-semibold text-ink'>Old English tattoo lettering</h3>
            <p className='mt-2 text-sm'>Looking for an old english tattoo font? Preview UnifrakturCook, Pirata One, Texturina, and script styles on a real body photo, then export a 300DPI mirrored thermal stencil. <Link href='/tattoo-font-generator' className='font-semibold underline underline-offset-4'>Open Tattoo Font Generator →</Link></p>
          </div>
          <div className='rounded-lg border border-brass/30 bg-white p-5'>
            <h3 className='font-semibold text-ink'>3D material &amp; true outlined SVG</h3>
            <p className='mt-2 text-sm'>Need finished 3D antique gold foil, liquid chrome, or print-ready vector paths without missing fonts? Render glyph-locked material art and export outlined SVG and 4K transparent PNG from the <Link href='/ai-font-generator' className='font-semibold underline underline-offset-4'>AI Font Generator →</Link></p>
          </div>
        </div>
      </section>
      <section className='space-y-4'>
        <h2 className='text-2xl font-semibold text-ink'>Frequently asked questions</h2>
        {faqs.map(faq => <div key={faq.question} className='rounded-lg border border-brass/20 bg-white p-5'><h3 className='font-semibold text-ink'>{faq.question}</h3><p className='mt-2 text-gray-700'>{renderFaqAnswer(faq.answer)}</p></div>)}
      </section>
      <nav aria-label='Related tools' className='flex flex-wrap gap-4 text-sm font-semibold text-ink underline underline-offset-4'>
        <Link href='/gothic-font-generator'>Gothic &amp; dark display font generator</Link>
        <Link href='/tattoo-font-generator'>Tattoo skin try-on &amp; stencil studio</Link>
        <Link href='/free-old-fonts-download'>Download fonts and check licenses</Link>
        <Link href='/old-font-generator'>Vintage font image maker</Link>
        <Link href='/vintage-font-generator'>Vintage font generator</Link>
        <Link href='/retro-font-generator'>Retro font generator</Link>
        <Link href='/typewriter-font-generator'>Typewriter font image maker</Link>
      </nav>
      <script type='application/ld+json' dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
    </div>
  )
}
