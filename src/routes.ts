export const homePath = import.meta.env.BASE_URL
export const courtyardPath = `${homePath}residences/the-courtyard-residence`

export function photoPath(filename: string) {
  return `${homePath}images/${filename}`
}
