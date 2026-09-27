import type { DriveConfig } from './types'
export const config: DriveConfig = { base: '/api/v1/storage', trash: '.trash', editors: [] }
export const configure = (next: Partial<DriveConfig>) => void Object.assign(config, next)
