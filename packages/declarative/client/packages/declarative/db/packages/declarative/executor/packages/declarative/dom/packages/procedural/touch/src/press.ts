const _NAMES = ['pointerdown', 'pointerup', 'pointercancel', 'keydown', 'pagehide']

let _isDown = false

export const released = (): Promise<unknown> => (_isDown ? Promise.race(_NAMES.slice(1).map((name) => new Promise((done) => addEventListener(name, done, { once: true, capture: true })))) : Promise.resolve())

_NAMES.forEach((name) => globalThis.document?.addEventListener(name, (e: any) => (_isDown = e.type === _NAMES[0] && e.button === 0), true))
