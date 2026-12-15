import { describe, expect, it } from 'vitest'
import { activeModule, enabledModules, moduleNavigationItems } from './module-registry'

describe('CYCLEBOARD module registry', () => {
  it('registers Grow Room as the only enabled module', () => {
    expect(enabledModules.map((module) => module.id)).toEqual(['grow-room'])
    expect(activeModule.accentColor).toBe('#B8E58E')
    expect(activeModule.entryRoute).toBe('/dashboard')
    expect(activeModule.domainPackage).toBe('lib/cycleboard')
  })

  it('provides registered routes without future-module placeholders', () => {
    expect(moduleNavigationItems.some((item) => item.href === '/sessions')).toBe(true)
    expect(moduleNavigationItems.some((item) => item.href.includes('chemical'))).toBe(false)
    expect(new Set(moduleNavigationItems.map((item) => item.id)).size).toBe(moduleNavigationItems.length)
  })
})
