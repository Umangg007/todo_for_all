import React from 'react';

export default function TextInput({ as, className = '', ...props }) {
  const Comp = as || 'input';
  return (
    <Comp
      className={
        'w-full rounded-xl border border-slate-900/10 bg-white/70 px-3 py-2 text-slate-800 shadow-sm outline-none ring-sky-300/40 focus:ring-4 ' +
        className
      }
      {...props}
    />
  );
}
