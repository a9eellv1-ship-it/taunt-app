'use client'

import { Check, X } from 'lucide-react'
import type { GrowTable } from '@/lib/cycleboard/db'

export function SessionEditForm({ name, notes, tableIds, tables, onNameChange, onNotesChange, onTableIdsChange, onSubmit, onCancel }: {
  name: string
  notes: string
  tableIds: string[]
  tables: GrowTable[]
  onNameChange: (value: string) => void
  onNotesChange: (value: string) => void
  onTableIdsChange: (value: string[]) => void
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void
  onCancel: () => void
}) {
  return <form className="cb-session-edit-form" onSubmit={onSubmit}>
    <span className="cb-panel-index">EDIT SESSION / SAVED LOCALLY</span>
    <label className="cb-field"><span>اسم الجلسة</span><input value={name} onChange={(event) => onNameChange(event.target.value)} maxLength={80} required /></label>
    <fieldset className="cb-session-fieldset"><legend>الطاولات المشمولة في التقرير</legend><div className="cb-session-table-picker">{tables.map((table) => <label className="cb-session-check" key={table.id}><input type="checkbox" checked={tableIds.includes(table.id)} onChange={(event) => onTableIdsChange(event.target.checked ? [...tableIds, table.id] : tableIds.filter((id) => id !== table.id))} /><span>طاولة {table.number}</span></label>)}</div></fieldset>
    <label className="cb-field"><span>ملاحظات</span><textarea value={notes} onChange={(event) => onNotesChange(event.target.value)} maxLength={1000} rows={2} /></label>
    <div className="cb-session-edit-actions"><button className="cb-button cb-button-primary" type="submit"><Check /> حفظ التعديلات</button><button className="cb-button cb-button-ghost" type="button" onClick={onCancel}><X /> إلغاء</button></div>
  </form>
}
