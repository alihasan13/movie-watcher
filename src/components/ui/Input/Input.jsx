import React from 'react'
import { cva } from 'class-variance-authority'
import { clsx } from 'clsx'


const inputVariants = cva(
  'w-full font-body transition-all duration-200 focus:outline-none placeholder-white/30',
  {
    variants: {
      variant: {
        default: 'bg-noir-800 border border-white/10 rounded-xl text-white focus:border-gold-500/60 focus:bg-noir-700',
        ghost:   'bg-transparent border-b border-white/20 rounded-none text-white focus:border-gold-500',
      },
      size: {
        sm: 'px-3 py-2 text-sm',
        md: 'px-4 py-3 text-base',
        lg: 'px-4 py-4 text-base',
      },
    },
    defaultVariants: {
      variant: 'default',
      size:    'md',
    },
  }
)

export function Input({ variant, size, className, ...props }) {
  return (
    <input
      className={clsx(inputVariants({ variant, size }), className)}
      {...props}
    />
  )
}
