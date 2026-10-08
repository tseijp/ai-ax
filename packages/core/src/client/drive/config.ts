import { BLANK } from './const'
export interface DriveConfig {
        blank: string
}
export const config: DriveConfig = { blank: BLANK }
export const configure = (next: Partial<DriveConfig>) => void Object.assign(config, next)
