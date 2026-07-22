const COLOR_MAP = {
  amber: 'bg-amber-400/10 text-amber-400',
  teal: 'bg-teal-400/10 text-teal-400',
  rose: 'bg-rose-400/10 text-rose-400',
  paper: 'bg-paper-100/10 text-paper-100',
}

export default function IconBadge({ icon: Icon, color = 'amber', size = 'md' }) {
  const dim = size === 'sm' ? 'w-6 h-6' : 'w-7 h-7'
  const iconDim = size === 'sm' ? 'w-3 h-3' : 'w-3.5 h-3.5'
  return (
    <span className={`inline-flex items-center justify-center shrink-0 ${dim} rounded-lg ${COLOR_MAP[color]}`}>
      <Icon className={iconDim} strokeWidth={2} />
    </span>
  )
}
