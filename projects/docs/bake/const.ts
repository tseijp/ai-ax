import { resolve } from 'node:path'

export const SITE = process.cwd()

export const REPO = resolve(SITE, '../../..')

export const OUT = resolve(SITE, 'static/shot')

export const PAIR = resolve(SITE, 'bake/pair')

export const CELL = 4

export const LUMA = 0.72

export const CHROMA = 0.025

export const FLOOR = 0.75

export const SHOTS = [
        { name: 'folder', rect: [248, 150, 1280, 800] },
        { name: 'folder2', rect: [12, 96, 388, 680] },
        { name: 'designer', rect: [262, 300, 1244, 800] },
        { name: 'designer2', rect: [262, 300, 1244, 800] },
        { name: 'planner', rect: [262, 308, 1244, 800] },
        { name: 'planner2', rect: [262, 308, 1244, 800] },
        { name: 'player', rect: [248, 150, 1280, 800] },
        { name: 'player2', rect: [248, 200, 1280, 800] },
        { name: 'recorder', rect: [248, 320, 1280, 800] },
        { name: 'recorder2', rect: [262, 330, 1244, 800] },
        { name: 'reporter', rect: [262, 384, 1244, 800] },
        { name: 'reporter2', rect: [262, 384, 1244, 800] },
]

export const sourceOf = (name: string) => resolve(REPO, name.replace(/2$/, ''), 'public', name + '.png')
