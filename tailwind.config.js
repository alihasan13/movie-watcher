import plugin from 'tailwindcss/plugin'

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        body:    ['"DM Sans"', 'sans-serif'],
      },
      colors: {
        noir:    { 950: '#080808', 900: '#0f0f0f', 800: '#1a1a1a', 700: '#252525', 600: '#333333' },
        gold:    { 400: '#f5c842', 500: '#e8b800', 600: '#cc9f00' },
        crimson: { 400: '#ff4d6d', 500: '#e63350', 600: '#c71f3b' },
      },

      // ── Animation utilities (animate-* classes) 
      // Keyframes for these are declared in the plugin via addBase so they
      // are unconditionally emitted — Tailwind's JIT cannot scan plugin
      // utility bodies for keyframe dependencies.
      animation: {
        shimmer:      'shimmer 1.6s infinite linear',
        'fade-up':    'fadeUp 0.5s ease forwards',
        'fade-in':    'fadeIn 0.4s ease forwards',
        'slide-down': 'slideDown 0.35s ease forwards',
        'scale-in':   'scaleIn 0.3s ease forwards',
      },

      opacity: {
        '3': '0.03', '4': '0.04', '6': '0.06',
        '8': '0.08', '12': '0.12', '15': '0.15',
      },
    },
  },

  plugins: [
    plugin(({ addBase, addComponents, addUtilities, theme }) => {

     
      addBase({
        '@keyframes shimmer': {
          '0%':   { backgroundPosition: '-600px 0' },
          '100%': { backgroundPosition: '600px 0' },
        },
        '@keyframes fadeUp': {
          '0%':   { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        '@keyframes fadeIn': {
          '0%':   { opacity: '0' },
          '100%': { opacity: '1' },
        },
        '@keyframes slideDown': {
          '0%':   { opacity: '0', transform: 'translateY(-10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        '@keyframes scaleIn': {
          '0%':   { opacity: '0', transform: 'scale(0.95)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        // Prefixed to avoid collision with Tailwind's built-in spin keyframe
        '@keyframes cv-spin': {
          'to': { transform: 'rotate(360deg)' },
        },
      })

      //  Plugin utilities 
      addUtilities({
        // Shimmer — sweeping gradient for skeleton loading states
        '.shimmer': {
          background:     'linear-gradient(90deg, #1a1a1a 25%, #252525 50%, #1a1a1a 75%)',
          backgroundSize: '600px 100%',
          animation:      'shimmer 1.6s infinite linear',
        },

        // Spinner — references cv-spin (guaranteed present via addBase above)
        '.spinner': {
          display:        'inline-block',
          width:          '24px',
          height:         '24px',
          flexShrink:     '0',
          border:         '2px solid rgba(245,200,66,0.2)',
          borderTopColor: '#f5c842',
          borderRadius:   '50%',
          animation:      'cv-spin 0.7s linear infinite',
        },

        // Page transition on every route root element
        '.page-enter': {
          animation: 'fadeUp 0.45s ease forwards',
        },
      })

      //  Component classes 
      addComponents({
        // Nav link — needs ::after pseudo-element for active underline
        '.nav-link': {
          position:   'relative',
          padding:    '0.125rem 0.25rem',
          fontSize:   '0.875rem',
          fontWeight: '500',
          color:      'rgba(255,255,255,0.6)',
          transition: 'color 0.2s',
          '&:hover':  { color: '#ffffff' },
          '&.active': {
            color: theme('colors.gold.400'),
            '&::after': {
              content:         '""',
              position:        'absolute',
              bottom:          '-0.25rem',
              left:            '0',
              right:           '0',
              height:          '0.125rem',
              backgroundColor: theme('colors.gold.500'),
              borderRadius:    '9999px',
            },
          },
        },

        // Film grain overlay — ::before with SVG noise data URI
        '.grain-overlay': {
          position: 'relative',
          '&::before': {
            content:         '""',
            position:        'fixed',
            inset:           '0',
            pointerEvents:   'none',
            zIndex:          '50',
            opacity:         '0.03',
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
            backgroundSize:  '200px 200px',
          },
        },

        // Custom scrollbar — webkit only, references design tokens via theme()
        '::-webkit-scrollbar':       { width: '6px' },
        '::-webkit-scrollbar-track': { backgroundColor: theme('colors.noir.900') },
        '::-webkit-scrollbar-thumb': {
          backgroundColor: theme('colors.noir.600'),
          borderRadius:    '9999px',
          '&:hover': { backgroundColor: theme('colors.gold.500') },
        },
      })
    }),
  ],
}
