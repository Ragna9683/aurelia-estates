import { useState, type ComponentPropsWithoutRef } from 'react'
import { photoPath } from '../routes'

type SafeImageProps = ComponentPropsWithoutRef<'img'> & { src: string; alt: string }

export default function SafeImage(props: SafeImageProps) {
  return <ResilientImage key={props.src} {...props} />
}

function ResilientImage({ alt, className, src, loading = 'lazy', decoding = 'async', onError, onLoad, ...props }: SafeImageProps) {
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading')
  const [useOriginal, setUseOriginal] = useState(false)
  const photo = src.startsWith('/images/') ? src.slice('/images/'.length) : null
  const original = photo ? photoPath(photo) : src
  const optimized = photo?.endsWith('.jpg')
    ? photoPath(`optimized/${photo.replace(/\.jpg$/, '.webp')}`)
    : undefined

  return (
    <img
      {...props}
      src={!useOriginal && optimized ? optimized : original}
      alt={alt}
      loading={loading}
      decoding={decoding}
      className={`safe-image${className ? ` ${className}` : ''}`}
      data-image-status={status}
      onLoad={(event) => {
        setStatus('ready')
        onLoad?.(event)
      }}
      onError={(event) => {
        if (optimized && !useOriginal) {
          setUseOriginal(true)
          return
        }
        setStatus('failed')
        onError?.(event)
      }}
    />
  )
}
