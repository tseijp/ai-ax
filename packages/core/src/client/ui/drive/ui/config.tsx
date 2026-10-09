export interface DriveConfig {
        blank: string
}
export const config: DriveConfig = { blank: '無題のファイル' }
export const configure = (next: Partial<DriveConfig>) => void Object.assign(config, next)
