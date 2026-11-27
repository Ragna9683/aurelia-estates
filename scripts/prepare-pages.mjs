import { copyFile, mkdir } from 'node:fs/promises'

const house = new URL('../dist/residences/the-courtyard-residence/', import.meta.url)
await mkdir(house, { recursive: true })
await copyFile(new URL('../dist/index.html', import.meta.url), new URL('index.html', house))
