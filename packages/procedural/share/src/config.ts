export const configure = <T extends { settings: Record<string, any> }>(ai: T, config: Record<string, any> = {}): T => {
        Object.assign(ai.settings, config)
        return ai
}
