export function PageHeader({ kicker, title, accent, description }: { kicker: string; title: string; accent: string; description: string }) {
  return <div className="cb-page-heading"><div><div className="cb-eyebrow"><span className="cb-eyebrow-line" /> {kicker}</div><h1>{title} <em>{accent}</em></h1><p className="cb-lede">{description}</p></div></div>
}
