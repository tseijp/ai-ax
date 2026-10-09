export interface DriveConfig {
        blank: string
}
// @TODO REMOVE config and configure function
export const config: DriveConfig = { blank: '無題のファイル' }
export const configure = (next: Partial<DriveConfig>) => void Object.assign(config, next)
