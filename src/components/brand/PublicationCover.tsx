import type { ImgHTMLAttributes } from 'react'
import islamicCover from '../../assets/islamic-cover.svg'
import { getImageUrl } from '../../lib/api'

export const defaultPublicationCoverSrc = islamicCover

export function publicationCoverSrc(imageId?: string | null) {
  return imageId ? getImageUrl(imageId) : islamicCover
}

type PublicationCoverProps = Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'alt'> & {
  imageId?: string | null
}

export function PublicationCover({
  imageId,
  className = 'size-full object-cover',
  loading = 'lazy',
  decoding = 'async',
  ...props
}: PublicationCoverProps) {
  return (
    <img
      src={publicationCoverSrc(imageId)}
      alt=""
      loading={loading}
      decoding={decoding}
      draggable={false}
      className={className}
      {...props}
    />
  )
}
