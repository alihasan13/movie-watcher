import React from 'react'
import { cva } from 'class-variance-authority'
import { clsx } from 'clsx'


const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 rounded-lg font-body font-medium transition-all duration-200 active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed disabled:scale-100',
  {
    variants: {
      variant: {
        gold:    'bg-gold-500 text-noir-950 hover:bg-gold-400 hover:scale-105',
        ghost:   'border border-white/20 text-white/80 bg-transparent hover:border-white/40 hover:text-white hover:bg-white/5',
        crimson: 'bg-crimson-500/10 text-crimson-400 border border-crimson-500/20 hover:bg-crimson-500/20 hover:border-crimson-400/40',
      },
      size: {
        xs:   'px-3 py-1.5 text-xs',
        sm:   'px-3 py-1.5 text-sm',
        md:   'px-4 py-2 text-sm',
        lg:   'px-6 py-3 text-base',
        full: 'w-full px-4 py-3 text-base',
      },
    },
    defaultVariants: {
      variant: 'ghost',
      size:    'md',
    },
  }
)

export function Button({ variant, size, className, children, ...props }) {
  return (
    <button className={clsx(buttonVariants({ variant, size }), className)} {...props}>
      {children}
    </button>
  )
}

export { buttonVariants }
