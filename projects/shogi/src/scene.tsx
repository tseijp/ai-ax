import { useEffect, useLayoutEffect, useRef } from 'react'
import { useThree } from '@react-three/fiber'
import { boardGeometry, legGeometry, legPositions, pieceGeometry, standGeometry, floorGeometry, cellToWorld, standCenter, handSlot } from './model'
import { boardMaterial, standMaterial, tatamiMaterial, highlightMaterial, contactMaterial, lightRig } from './node'
import { fitCamera, modeOf } from './camera'
import { CameraSway } from './effect'
import { applyEnvironment, hourNow, pieceMat } from './setup'
import { animateMove, animateDrop } from './anim'
import { gameAtom } from './utils/chat'
import { lastFrom } from './utils/shogi'
import { useAtomValue } from './utils/share/atom'
import { hiAtom, pickCell, pickHand, pickBoard } from './store'
import { BOARD_H, CELL_W, CELL_D, GRID_W, GRID_D, PIECE_SIZES } from './const'
import type { Piece } from './game'
import type { PieceType, Side, LayoutMode } from './const'
const geoBoard = boardGeometry()
const geoLeg = legGeometry()
const geoStand = standGeometry()
const geoFloor = floorGeometry()
const matBoard = boardMaterial()
const matStand = standMaterial()
const matTatami = tatamiMaterial()
const matHi = highlightMaterial()
const matContact = contactMaterial()
const rig = lightRig(hourNow())
const rotationOf = (p: Piece): [number, number, number] => {
        if (p.side === 'gote') return p.promoted ? [Math.PI, 0, 0] : [0, Math.PI, 0]
        return p.promoted ? [0, 0, Math.PI] : [0, 0, 0]
}
const Rig = () => {
        const camera = useThree((s) => s.camera)
        const gl = useThree((s) => s.gl)
        const scene = useThree((s) => s.scene)
        const size = useThree((s) => s.size)
        useLayoutEffect(() => fitCamera(camera, size.width, size.height), [camera, size])
        useEffect(() => applyEnvironment(gl, scene), [gl, scene])
        return null
}
const Lights = () => (
        <group>
                <directionalLight position={rig.sunPosition} color={rig.sunColor} intensity={rig.sunIntensity} castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-bias={-0.0003} shadow-normalBias={0.002} shadow-radius={8}>
                        <orthographicCamera attach="shadow-camera" args={[-0.7, 0.7, 0.7, -0.7, 0.2, 4]} />
                </directionalLight>
                <hemisphereLight args={[rig.skyColor, rig.groundColor, rig.hemiIntensity]} />
                <ambientLight color={rig.ambientColor} intensity={rig.ambientIntensity} />
        </group>
)
const Table = ({ mode }: { mode: LayoutMode }) => (
        <group>
                <mesh geometry={geoBoard} material={matBoard} castShadow receiveShadow />
                {legPositions().map((p, k) => (
                        <mesh key={k} geometry={geoLeg} material={matBoard} position={p as any} castShadow />
                ))}
                <mesh geometry={geoStand} material={matStand} position={standCenter('sente', mode) as any} castShadow receiveShadow />
                <mesh geometry={geoStand} material={matStand} position={standCenter('gote', mode) as any} castShadow receiveShadow />
                <mesh geometry={geoFloor} material={matTatami} receiveShadow />
        </group>
)
const PieceM = ({ p, seed, position, entry, onClick }: any) => {
        const ref = useRef<any>(null)
        useEffect(() => {
                if (entry >= 0) return animateMove(ref.current, entry)
                if (entry === -1) animateDrop(ref.current)
        }, [])
        const size = PIECE_SIZES[p.type as PieceType]
        return (
                <group ref={ref} position={position}>
                        <mesh geometry={pieceGeometry(p.type)} material={pieceMat(p.type, p.side, seed)} rotation={rotationOf(p)} castShadow receiveShadow onClick={onClick} />
                        <mesh material={matContact} position={[0, -size.t / 2 + 0.0004, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[size.w * 1.6, size.h * 1.6, 1]}>
                                <planeGeometry args={[1, 1]} />
                        </mesh>
                </group>
        )
}
const Hand = ({ side, mode }: { side: Side; mode: LayoutMode }) => {
        const game = useAtomValue(gameAtom)
        const counts: Record<string, number> = {}
        return (
                <group position={standCenter(side, mode) as any}>
                        {game.hands[side].map((t, n) => {
                                const k = (counts[t] = (counts[t] ?? 0) + 1)
                                const [x, y, z] = handSlot(n)
                                const piece = { type: t, side, promoted: false }
                                return <PieceM key={`${t}-${k}`} p={piece} seed={100 + n} position={[x, y + PIECE_SIZES[t].t / 2, z]} entry={-1} onClick={side === 'sente' ? pickHand(t) : undefined} />
                        })}
                </group>
        )
}
const Pieces = () => {
        const game = useAtomValue(gameAtom)
        return (
                <group>
                        {game.board.map((p, i) => {
                                if (!p) return null
                                const [x, y, z] = cellToWorld(i)
                                const entry = game.last === i ? lastFrom() : -2
                                return <PieceM key={`${i}-${p.side}-${p.type}-${p.promoted}`} p={p} seed={i} position={[x, y + PIECE_SIZES[p.type].t / 2, z]} entry={entry} onClick={pickCell(i)} />
                        })}
                </group>
        )
}
const Highlights = () => {
        const hi = useAtomValue(hiAtom)
        return (
                <group>
                        {hi.map((i) => {
                                const [x, y, z] = cellToWorld(i)
                                return (
                                        <mesh key={i} material={matHi} position={[x, y + 0.0008, z]} rotation={[-Math.PI / 2, 0, 0]} scale={[CELL_W, CELL_D, 1]}>
                                                <planeGeometry args={[1, 1]} />
                                        </mesh>
                                )
                        })}
                </group>
        )
}
const Picker = () => (
        <mesh position={[0, BOARD_H + 0.0002, 0]} rotation={[-Math.PI / 2, 0, 0]} onClick={pickBoard}>
                <planeGeometry args={[GRID_W * 1.04, GRID_D * 1.04]} />
                <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
)
export const Scene = () => {
        const size = useThree((s) => s.size)
        const mode = modeOf(size.width, size.height)
        return (
                <group>
                        <Rig />
                        <CameraSway />
                        <Lights />
                        <Table mode={mode} />
                        <Pieces />
                        <Hand side="sente" mode={mode} />
                        <Hand side="gote" mode={mode} />
                        <Highlights />
                        <Picker />
                </group>
        )
}
