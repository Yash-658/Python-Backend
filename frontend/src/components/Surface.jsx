export function Card({ className = '', children, ...props }) {
  return (
    <section className={`rounded-lg border border-line bg-panel shadow-[0_12px_35px_-28px_rgba(0,0,0,0.8)] ${className}`} {...props}>
      {children}
    </section>
  )
}

export function PageHeader({ eyebrow, title, description, actions, className = '' }) {
  return (
    <div className={`mb-7 flex flex-wrap items-end justify-between gap-4 ${className}`}>
      <div className="max-w-2xl">
        {eyebrow && <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-brand">{eyebrow}</p>}
        <h1 className="text-2xl font-semibold tracking-tight text-copy sm:text-3xl">{title}</h1>
        {description && <p className="mt-2 text-sm leading-6 text-muted">{description}</p>}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  )
}

const badgeTones = {
  neutral: 'border-line bg-panel-raised text-muted',
  brand: 'border-brand/25 bg-brand/10 text-brand',
  success: 'border-good/25 bg-good/10 text-good',
  warning: 'border-warn/25 bg-warn/10 text-warn',
  danger: 'border-bad/25 bg-bad/10 text-bad',
  info: 'border-info/25 bg-info/10 text-info',
}

export function Badge({ tone = 'neutral', children, className = '' }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded px-2 py-1 text-[11px] font-semibold leading-none ${badgeTones[tone] || badgeTones.neutral} ${className}`}>
      {children}
    </span>
  )
}
