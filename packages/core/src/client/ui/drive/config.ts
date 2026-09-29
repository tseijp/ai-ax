import type { DriveConfig } from './types'
export const config: DriveConfig = { base: '/api/v1/storage', trash: '.trash', editors: [], self: '' }
export const configure = (next: Partial<DriveConfig>) => void Object.assign(config, next)
