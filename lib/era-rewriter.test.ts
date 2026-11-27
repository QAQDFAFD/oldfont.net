import { describe, expect, it } from 'vitest'
import { rewriteForEraFallback } from './era-rewriter'

describe('era copywriter fallback engine', () => {
  it('rewrites modern English into Shakespearean, Medieval, and Wild West formats', () => {
    expect(rewriteForEraFallback('Hello you are my friend', 'shakespearean')).toContain('thou art')
    expect(rewriteForEraFallback('Enter the tavern', 'medieval')).toContain('BY ROYAL DECREE')
    expect(rewriteForEraFallback('Billy the Kid', 'wild-west')).toContain('WANTED')
    expect(rewriteForEraFallback('   ', 'noir-1940s')).toBe('')
  })
})
