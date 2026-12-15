import Link from 'next/link'

export default function NotFound() {
  return <main dir="rtl" className="cb-app" style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 24 }}><section style={{ maxWidth: 440, textAlign: 'center' }}><p style={{ color: '#b8e58e', fontFamily: 'monospace' }}>CYCLEBOARD / 404</p><h1>هذه الصفحة غير موجودة</h1><p style={{ color: '#a0aea0' }}>استخدم التنقل للوصول إلى إحدى وحدات غرفة الزراعة.</p><Link className="cb-button cb-button-primary" href="/dashboard">العودة إلى النظرة العامة</Link></section></main>
}
