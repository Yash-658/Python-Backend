const controlClass = 'min-h-10 w-full rounded-md border border-line bg-app px-3 text-sm text-copy placeholder:text-subtle transition-colors focus:border-brand focus:outline-none disabled:cursor-not-allowed disabled:opacity-60'

export function Input({ className = '', ...props }) {
  return <input className={`${controlClass} ${className}`} {...props} />
}

export function Select({ className = '', children, ...props }) {
  return <select className={`${controlClass} ${className}`} {...props}>{children}</select>
}

export function Textarea({ className = '', ...props }) {
  return <textarea className={`${controlClass} min-h-24 py-2.5 ${className}`} {...props} />
}

export function FormField({ id, label, hint, error, required, children }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium text-copy">
        {label}{required && <span className="ml-1 text-brand" aria-hidden="true">*</span>}
      </label>
      {children}
      {error
        ? <p className="text-xs text-bad" role="alert">{error}</p>
        : hint && <p className="text-xs text-subtle">{hint}</p>}
    </div>
  )
}
