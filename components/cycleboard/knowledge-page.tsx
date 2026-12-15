'use client'

import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { BookOpen, ShieldCheck } from 'lucide-react'
import { db } from '@/lib/cycleboard/db'
import { PageHeader } from './page-header'

const entries = [
  { title: 'سعة غرفة الزراعة', value: '6 طاولات × 6 فتحات', confidence: 'تقرير مجتمعي', note: 'قيمة ابتدائية قابلة للتعديل إذا تغيرت اللعبة.' },
  { title: 'المدة الأساسية للدورة', value: '60 دقيقة', confidence: 'تقرير مجتمعي', note: 'المدة قبل الترقيات؛ أدوات المجتمع تختلف في طريقة تطبيق النسب.' },
  { title: 'أكياس الحصاد لكل شجيرة', value: '2–4 أكياس', confidence: 'دليل مجتمع', note: 'المتوسط لا يفترض توزيعًا احتماليًا متساويًا.' },
  { title: 'سعر Fence للكيس', value: 'Uncommon $4,000 · Epic $6,000 · Legendary $8,000', confidence: 'مرجع مجتمع', note: 'ليست أسعارًا رسمية موثقة؛ قابلة للتحديث يدويًا.' },
  { title: 'Fan', value: '+12% سرعة نمو', confidence: 'تقرير مجتمعي', note: 'التأثير وطريقة تراكبه قابلة للتغيير.' },
  { title: 'Water Pump', value: '+14% سرعة نمو', confidence: 'تقرير مجتمعي', note: 'لا تدمج رسوم البحث مع سعر الشراء.' },
  { title: 'UV Lamp', value: '+24% سرعة نمو', confidence: 'تقرير مجتمعي', note: 'قد تختلف النتائج المرصودة عن الإرشادات المنشورة.' },
]
const confidenceOptions = ['موثق رسميًا', 'دليل مجتمع قوي', 'تقرير مجتمعي', 'قاسه المستخدم', 'تقديري', 'غير مؤكد', 'مصادر متضاربة']
type KnowledgeRecord = { value?: string; confidence?: string; source?: string; url?: string; notes?: string }

export function KnowledgePage() {
  const saved = useLiveQuery(() => db.settings.toArray(), []) ?? []
  const [drafts, setDrafts] = useState<Record<string, KnowledgeRecord>>({})
  function persistedFor(title: string): KnowledgeRecord {
    return (saved.find((record) => record.id === `knowledge:${title}`)?.value as KnowledgeRecord | undefined) ?? {}
  }
  function currentFor(title: string): KnowledgeRecord {
    return { ...persistedFor(title), ...drafts[title] }
  }
  function updateDraft(title: string, key: keyof KnowledgeRecord, value: string) {
    setDrafts((current) => ({ ...current, [title]: { ...currentFor(title), [key]: value } }))
  }
  async function save(title: string) {
    const record = currentFor(title)
    await db.settings.put({ id: `knowledge:${title}`, value: record })
  }
  return <div className="cb-page"><PageHeader kicker="GAME REFERENCE / TRANSPARENT ASSUMPTIONS" title="دليل" accent="اللعبة" description="مرجع قابل للتعديل. لا تُعرض تقارير المجتمع على أنها بيانات رسمية مؤكدة."/><div className="cb-notice cb-notice-gold"><BookOpen /><div><strong>قيم مرجعية أولية · قابلة للمراجعة</strong><span>أضف مصدرًا وتاريخًا في ملاحظات كل قيمة. CYCLEBOARD لا يجلب معلومات خارجية تلقائيًا.</span></div></div><div className="cb-knowledge-grid">{entries.map((entry, index) => { const current = currentFor(entry.title); return <article className="cb-knowledge-card" key={entry.title}><div className="cb-knowledge-top"><span className="cb-knowledge-num">REF / {String(index + 1).padStart(2, '0')}</span><span className="cb-confidence">{current.confidence ?? entry.confidence}</span></div><h2>{entry.title}</h2><label className="cb-field"><span>القيمة الحالية (قابلة للتعديل)</span><input value={current.value ?? entry.value} onChange={(event) => updateDraft(entry.title, 'value', event.target.value)} onBlur={() => save(entry.title)} /></label><p>{entry.note}</p><label className="cb-field"><span>الثقة / حالة التحقق</span><select value={current.confidence ?? entry.confidence} onChange={(event) => { updateDraft(entry.title, 'confidence', event.target.value); void db.settings.put({ id: `knowledge:${entry.title}`, value: { ...current, confidence: event.target.value } }) }}>{confidenceOptions.map((option) => <option key={option}>{option}</option>)}</select></label><label className="cb-source-input"><span>اسم المصدر</span><input value={current.source ?? ''} onChange={(event) => updateDraft(entry.title, 'source', event.target.value)} onBlur={() => save(entry.title)} placeholder="أدخل المصدر يدويًا" /></label><label className="cb-source-input"><span>رابط المصدر (اختياري)</span><input type="url" value={current.url ?? ''} onChange={(event) => updateDraft(entry.title, 'url', event.target.value)} onBlur={() => save(entry.title)} placeholder="https://…" /></label><label className="cb-source-input"><span>ملاحظات / آخر تحقق</span><input value={current.notes ?? ''} onChange={(event) => updateDraft(entry.title, 'notes', event.target.value)} onBlur={() => save(entry.title)} placeholder="إصدار اللعبة، تاريخ التحقق أو تعارض" /></label></article> })}</div><div className="cb-module-note"><ShieldCheck /> البيانات والمصادر التي تدخلها تبقى محليًا على هذا الجهاز.</div></div>
}
