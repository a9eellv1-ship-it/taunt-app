import { describe, expect, it } from 'vitest'
import { validateBackup } from './backup'

const legacyBackup = {
  formatVersion: 1,
  appVersion: '1.0.0',
  exportedAt: '2026-12-15T12:00:00.000Z',
  schemaVersion: 1,
  data: { tables: [], slots: [], cycles: [], harvests: [], sales: [], inventory: [], events: [], settings: [] },
}

describe('session-aware backup validation', () => {
  it('imports a version 1 backup without session collections as empty collections', () => {
    const data = validateBackup(legacyBackup)
    expect(data.sessions).toEqual([])
    expect(data.sessionEvents).toEqual([])
  })

  it('rejects activity that references an absent saved session', () => {
    expect(() => validateBackup({
      ...legacyBackup,
      schemaVersion: 2,
      data: { ...legacyBackup.data, sessionEvents: [{ id: 'event-1', sessionId: 'missing', kind: 'cycle', label: 'Cycle', createdAt: '2026-12-15T12:00:00.000Z' }] },
    })).toThrow('تحتوي النسخة على نشاط مرتبط بجلسة غير موجودة.')
  })
})
