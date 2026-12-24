'use client'

import { Component, ReactNode, ErrorInfo } from 'react'

interface Props {
  children: ReactNode
  fallback?: ReactNode
  onError?: (error: Error, errorInfo: ErrorInfo) => void
  resetKeys?: unknown[]
  resetOnError?: boolean
}

interface State {
  hasError: boolean
  error: Error | null
}

/**
 * Error boundary for 3D components to gracefully handle WebGL failures
 * Provides fallback UI and optional error reporting
 */
export class ThreeDErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, error: null }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('3D Component Error:', error, errorInfo)
    this.props.onError?.(error, errorInfo)
  }

  reset = () => {
    this.setState({ hasError: false, error: null })
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback
      }

      return (
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 48,
          minHeight: 300,
          background: 'rgba(10,12,16,0.8)',
          border: '1px solid rgba(148,163,184,0.2)',
          borderRadius: 16,
          color: 'var(--muted)',
          fontFamily: 'var(--font-mono)',
          textAlign: 'center',
          gap: 16,
        }}>
          <div style={{ fontSize: 14, color: 'var(--dim)' }}>
            3D visualization unavailable
          </div>
          <div style={{ fontSize: 12, color: 'var(--dim)', maxWidth: 300 }}>
            Your browser or device doesn't support the required WebGL features.
            The standard interface is available below.
          </div>
          {this.props.resetOnError && (
            <button
              onClick={this.reset}
              style={{
                marginTop: 16,
                padding: '10px 20px',
                background: 'var(--accent-soft)',
                border: '1px solid rgba(125,211,252,0.5)',
                borderRadius: 8,
                color: 'var(--accent)',
                fontFamily: 'var(--font-mono)',
                fontSize: 12,
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'all 0.2s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'rgba(125,211,252,0.2)'
                e.currentTarget.style.borderColor = 'var(--accent)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'var(--accent-soft)'
                e.currentTarget.style.borderColor = 'rgba(125,211,252,0.5)'
              }}
            >
              Retry 3D
            </button>
          )}
        </div>
      )
    }

    return this.props.children
  }
}

/** Lightweight fallback for 3D scenes */
export function ThreeDFallback({ 
  message = '3D visualization requires WebGL 2.0',
  actionLabel = 'Use standard view',
  actionHref = '#',
  onAction,
}: { 
  message?: string
  actionLabel?: string
  actionHref?: string
  onAction?: () => void
}) {
  const buttonStyle: React.CSSProperties = {
    marginTop: 8,
    padding: '10px 20px',
    background: 'var(--accent-soft)',
    border: '1px solid rgba(125,211,252,0.5)',
    borderRadius: 8,
    color: 'var(--accent)',
    fontFamily: 'var(--font-mono)',
    fontSize: 12,
    fontWeight: 600,
    textDecoration: 'none',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  }
  const handleEnter = (e: React.MouseEvent<HTMLElement>) => {
    e.currentTarget.style.background = 'rgba(125,211,252,0.2)'
    e.currentTarget.style.borderColor = 'var(--accent)'
  }
  const handleLeave = (e: React.MouseEvent<HTMLElement>) => {
    e.currentTarget.style.background = 'var(--accent-soft)'
    e.currentTarget.style.borderColor = 'rgba(125,211,252,0.5)'
  }
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: 300,
      height: '100%',
      padding: 48,
      background: 'rgba(10,12,16,0.6)',
      border: '1px solid rgba(148,163,184,0.15)',
      borderRadius: 16,
      color: 'var(--muted)',
      fontFamily: 'var(--font-mono)',
      textAlign: 'center',
      gap: 16,
    }}>
      <div style={{ fontSize: 20, color: 'var(--accent)' }} aria-hidden="true">◇</div>
      <div style={{ fontSize: 13, color: 'var(--dim)', maxWidth: 360, lineHeight: 1.7 }}>{message}</div>
      {onAction ? (
        <button type="button" onClick={onAction} style={buttonStyle} onMouseEnter={handleEnter} onMouseLeave={handleLeave}>
          {actionLabel}
        </button>
      ) : (
        <a href={actionHref} style={buttonStyle} onMouseEnter={handleEnter} onMouseLeave={handleLeave}>
          {actionLabel}
        </a>
      )}
    </div>
  )
}

/** Conditional 3D renderer with automatic fallback */
interface Conditional3DRendererProps {
  children: ReactNode
  fallback?: ReactNode
  shouldRender: boolean
  errorBoundaryProps?: Omit<Props, 'children'>
}

export function Conditional3DRenderer({ 
  children, 
  fallback, 
  shouldRender,
  errorBoundaryProps,
}: Conditional3DRendererProps) {
  if (!shouldRender) {
    return <>{fallback || <ThreeDFallback />}</>
  }

  return (
    <ThreeDErrorBoundary {...errorBoundaryProps}>
      {children}
    </ThreeDErrorBoundary>
  )
}

export default ThreeDErrorBoundary