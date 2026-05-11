import slugify from 'slugify'

export function toSlug(text) {
  return slugify(String(text || ''), { lower: true, strict: true, trim: true })
}
