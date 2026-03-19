import React from 'react'


export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  // Pure — only updates state, no side effects
  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  // Side effects (logging) belong here, not in getDerivedStateFromError
  componentDidCatch(error, info) {
    // TODO: forward to error tracking service in production
    // Sentry.captureException(error, { extra: info })
    console.error('[ErrorBoundary]', error, info.componentStack)
  }

  render() {
    if (this.state.hasError) {
      // Render prop pattern — consumers can provide their own fallback UI
      if (this.props.fallback) {
        return this.props.fallback(this.state.error)
      }

      return (
        <div
          role="alert"
          style={{
            display:        'flex',
            flexDirection:  'column',
            alignItems:     'center',
            justifyContent: 'center',
            minHeight:      '60vh',
            width:          '100%',
            padding:        '2rem',
            textAlign:      'center',
            gap:            '1.5rem',
          }}
        >
          <div
            style={{
              width:           '64px',
              height:          '64px',
              borderRadius:    '50%',
              background:      'rgba(230,51,80,0.1)',
              border:          '1px solid rgba(230,51,80,0.25)',
              display:         'flex',
              alignItems:      'center',
              justifyContent:  'center',
              flexShrink:       0,
            }}
          >
            <svg
              width="28" height="28"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#ff4d6d"
              strokeWidth="1.5"
            >
              <path
                d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          <div>
            <p style={{ fontFamily: '"Playfair Display", serif', fontSize: '1.25rem', fontWeight: 700, color: '#fff', marginBottom: '0.5rem' }}>
              Something went wrong
            </p>
            <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.875rem', maxWidth: '28rem', lineHeight: 1.6 }}>
              {this.state.error?.message || 'An unexpected error occurred'}
            </p>
          </div>

          <button
            onClick={() => this.setState({ hasError: false, error: null })}
            style={{
              display:      'inline-flex',
              alignItems:   'center',
              gap:          '0.5rem',
              padding:      '0.5rem 1.25rem',
              borderRadius: '0.5rem',
              border:       '1px solid rgba(255,255,255,0.2)',
              background:   'transparent',
              color:        'rgba(255,255,255,0.8)',
              fontSize:     '0.875rem',
              fontWeight:    500,
              cursor:       'pointer',
            }}
            onMouseOver={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.05)' }}
            onMouseOut={(e)  => { e.currentTarget.style.background = 'transparent' }}
          >
            Try again
          </button>
        </div>
      )
    }

    return this.props.children
  }
}
