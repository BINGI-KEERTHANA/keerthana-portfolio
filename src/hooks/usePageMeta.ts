import { useEffect } from 'react'

type PageMeta = {
  title: string
  description?: string
}

const SITE_NAME = 'Keerthana Bingi'
const DEFAULT_DESCRIPTION =
  'Keerthana Bingi — Software Developer building secure, intelligent software across full-stack, applied AI, and open-source projects.'

function upsertMeta(name: string, content: string) {
  let el = document.querySelector(`meta[name="${name}"]`) as HTMLMetaElement | null
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute('name', name)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

function upsertProperty(property: string, content: string) {
  let el = document.querySelector(`meta[property="${property}"]`) as HTMLMetaElement | null
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute('property', property)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

export function usePageMeta({ title, description }: PageMeta) {
  useEffect(() => {
    const fullTitle = title.includes(SITE_NAME) ? title : `${title} | ${SITE_NAME}`
    document.title = fullTitle
    const desc = description || DEFAULT_DESCRIPTION
    upsertMeta('description', desc)
    upsertProperty('og:title', fullTitle)
    upsertProperty('og:description', desc)
    upsertMeta('twitter:title', fullTitle)
    upsertMeta('twitter:description', desc)
  }, [title, description])
}
