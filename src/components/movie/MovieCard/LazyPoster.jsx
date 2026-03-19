import React from 'react'
import { useLazyImage } from '../../../hooks'


export function LazyPoster({ src, alt, className }) {
  const { imgRef, inView, loaded, setLoaded } = useLazyImage()

  return (
    <div ref={imgRef} className={`relative bg-noir-700 ${className}`}>
      {/* Shimmer fills the space until image is ready */}
      {!loaded && (
        <div className="absolute inset-0 shimmer" aria-hidden="true" />
      )}

      {inView && src && (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          onLoad={() => setLoaded(true)}
          className={`w-full h-full object-cover transition-opacity duration-500 ${
            loaded ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}

      {/* Fallback when no poster is available */}
      {inView && !src && (
        <div className="absolute inset-0 flex items-center justify-center bg-noir-700">
          <svg
            width="32" height="32"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
            className="text-white/20"
            aria-hidden="true"
          >
            <rect x="2" y="2" width="20" height="20" rx="2"/>
            <line x1="7"  y1="2"  x2="7"  y2="22"/>
            <line x1="17" y1="2"  x2="17" y2="22"/>
            <line x1="2"  y1="12" x2="22" y2="12"/>
          </svg>
        </div>
      )}
    </div>
  )
}
