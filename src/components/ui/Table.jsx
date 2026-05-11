export function Table({ children, className = '' }) {
  return (
    <div
      className={`overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-white/10 dark:bg-slate-900/80 ${className}`}
    >
      <div className="overflow-x-auto">
        <table className="min-w-full text-left text-sm">{children}</table>
      </div>
    </div>
  )
}

export function THead({ children }) {
  return (
    <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500 dark:border-white/10 dark:bg-white/5 dark:text-slate-400">
      {children}
    </thead>
  )
}

export function Th({ children, className = '' }) {
  return <th className={`px-4 py-3 font-medium ${className}`}>{children}</th>
}

export function TBody({ children }) {
  return <tbody className="divide-y divide-slate-100 dark:divide-white/10">{children}</tbody>
}

export function Tr({ children, className = '' }) {
  return <tr className={className}>{children}</tr>
}

export function Td({ children, className = '', ...rest }) {
  return (
    <td className={`px-4 py-2.5 text-slate-700 dark:text-slate-200 ${className}`} {...rest}>
      {children}
    </td>
  )
}
