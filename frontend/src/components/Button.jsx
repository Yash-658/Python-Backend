const variants = {
  primary: 'bg-brand text-app hover:bg-brand-strong',
  secondary: 'border border-line bg-panel-raised text-copy hover:border-subtle hover:bg-panel',
  ghost: 'text-muted hover:bg-panel-raised hover:text-copy',
  danger: 'border border-bad/30 bg-bad/10 text-bad hover:bg-bad/15',
}

const sizes = {
  sm: 'min-h-9 px-3 text-xs',
  md: 'min-h-10 px-4 text-sm',
  lg: 'min-h-11 px-5 text-sm',
}

export default function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  children,
  ...props
}) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 rounded-md font-semibold transition-colors duration-150 disabled:pointer-events-none disabled:opacity-50 ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}
