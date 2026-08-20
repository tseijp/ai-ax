import { useEffect, useLayoutEffect, useRef } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import { boardGeometry, legGeometry, legPositions, pieceGeometry, standGeometry, cellToWorld, standCenter, handSlot, handWorld } from './model'
import { highlightMaterial, contactMaterial, lightRig } from './node'
import { fitCamera, modeOf } from './camera'
import { CameraSway } from './effect'
import { FpsStats } from './utils'
import { applyEnvironment, applyShadow, applyShadowMode, createRenderer, hourNow, pieceMat, tableAssets } from './setup'
import { gameAtom } from '../core/chat'
import { lastFrom } from '../core/tree'
import { useAtomValue } from '../core/share/atom'
import { hiAtom, selAtom, hoverAtom, boardHints, overCell, overHand, outPiece, pickCell, pickHand, pickBoard } from '../clicks'
import { BOARD_H, CELL_W, CELL_D, GRID_W, GRID_D, PIECE_SIZES } from './const'
import type { Piece, PieceType, Side } from '../game'
import type { LayoutMode } from './const'
const geoBoard = boardGeometry()
const geoLeg = legGeometry()
const geoStand = standGeometry()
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
        useLayoutEffect(() => applyShadowMode(gl, scene, modeOf(size.width)), [gl, scene, size])
        useEffect(() => applyEnvironment(gl, scene), [gl, scene])
        return null
}
const Lights = ({ mode }: { mode: LayoutMode }) => {
        const ref = useRef<any>(null)
        const pc = mode === 'pc'
        useLayoutEffect(() => applyShadow(ref.current, mode), [mode])
        return (
                <group>
                        <directionalLight ref={ref} position={rig.sunPosition} color={rig.sunColor} intensity={rig.sunIntensity} castShadow={pc} shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-bias={-0.0001} shadow-normalBias={0.0003} shadow-radius={7} shadow-blurSamples={16}>
                                <orthographicCamera attach="shadow-camera" args={[-0.7, 0.7, 0.7, -0.7, 0.5, 6.5]} />
                        </directionalLight>
                        {pc && <rectAreaLight position={[-1.5, 1.15, 0]} rotation={[0, -Math.PI / 2, 0]} color="#ffedd2" intensity={0.6} width={2.8} height={2.1} />}
                        <hemisphereLight args={[rig.skyColor, rig.groundColor, rig.hemiIntensity]} />
                        <ambientLight color={rig.ambientColor} intensity={rig.ambientIntensity} />
                </group>
        )
}
const Table = ({ mode }: { mode: LayoutMode }) => {
        const assets = tableAssets(mode)
        const pc = mode === 'pc'
        return (
                <group>
                        <mesh geometry={geoBoard} material={assets.matBoard} castShadow={pc} receiveShadow={pc} />
                        {legPositions().map((p, k) => (
                                <mesh key={k} geometry={geoLeg} material={assets.matBoard} position={p} castShadow={pc} />
                        ))}
                        <mesh geometry={geoStand} material={assets.matStand} position={standCenter('sente', mode)} castShadow={pc} receiveShadow={pc} />
                        <mesh geometry={geoStand} material={assets.matStand} position={standCenter('gote', mode)} castShadow={pc} receiveShadow={pc} />
                        <mesh geometry={assets.geoFloor} material={assets.matFloor} receiveShadow={pc} />
                </group>
        )
}
const PieceM = ({ p, seed, position, entry, onClick, onOver, mode }: any) => {
        const ref = useRef<any>(null)
        useEffect(() => {
                if (entry < -1) return
                const obj = ref.current
                void import('./anime').then((m) => (entry >= 0 ? m.animateMove(obj, entry) : m.animateDrop(obj)))
        }, [])
        const size = PIECE_SIZES[p.type as PieceType]
        return (
                <group ref={ref} position={position}>
                        <mesh geometry={pieceGeometry(p.type)} material={pieceMat(p.type, p.side, seed, mode)} rotation={rotationOf(p)} castShadow={mode === 'pc'} receiveShadow={mode === 'pc'} onClick={onClick} onPointerOver={onOver} onPointerOut={outPiece} />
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
                <group position={standCenter(side, mode)}>
                        {game.hands[side].map((t, n) => {
                                const k = (counts[t] = (counts[t] ?? 0) + 1)
                                const [x, y, z] = handSlot(n, side)
                                const piece = { type: t, side, promoted: false }
                                return <PieceM key={`${t}-${k}`} p={piece} seed={100 + n} position={[x, y + PIECE_SIZES[t].t / 2, z]} entry={-1} mode={mode} onClick={pickHand(t, side)} onOver={overHand(t, side)} />
                        })}
                </group>
        )
}
const Pieces = ({ mode }: { mode: LayoutMode }) => {
        const game = useAtomValue(gameAtom)
        return (
                <group>
                        {game.board.map((p, i) => {
                                if (!p) return null
                                const [x, y, z] = cellToWorld(i)
                                const entry = game.last === i ? lastFrom() : -2
                                return <PieceM key={`${i}-${p.side}-${p.type}-${p.promoted}`} p={p} seed={i} position={[x, y + PIECE_SIZES[p.type].t / 2, z]} entry={entry} mode={mode} onClick={pickCell(i)} onOver={overCell(i)} />
                        })}
                </group>
        )
}
const Highlights = ({ mode }: { mode: LayoutMode }) => {
        const hi = useAtomValue(hiAtom)
        const sel = useAtomValue(selAtom)
        const hover = useAtomValue(hoverAtom)
        const game = useAtomValue(gameAtom)
        const slot = typeof sel === 'string' ? game.hands[game.turn].indexOf(sel) : -1
        const spots = boardHints(game, sel, hi, hover).map((i) => cellToWorld(i))
        if (hover && slot >= 0) spots.push(handWorld(slot, game.turn, mode))
        return (
                <group>
                        {spots.map(([x, y, z], k) => (
                                <mesh key={k} material={matHi} position={[x, y + 0.0008, z]} rotation={[-Math.PI / 2, 0, 0]} scale={[CELL_W, CELL_D, 1]}>
                                        <planeGeometry args={[1, 1]} />
                                </mesh>
                        ))}
                </group>
        )
}
const Picker = () => (
        <mesh position={[0, BOARD_H + 0.0002, 0]} rotation={[-Math.PI / 2, 0, 0]} onClick={pickBoard}>
                <planeGeometry args={[GRID_W * 1.04, GRID_D * 1.04]} />
                <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
)
const Root = () => {
        const size = useThree((s) => s.size)
        const mode = modeOf(size.width)
        useEffect(() => void import('./anime'), [])
        return (
                <>
                        <Rig />
                        <CameraSway />
                        {/* <FpsStats /> */}
                        <Lights mode={mode} />
                        <Table mode={mode} />
                        <Pieces mode={mode} />
                        <Hand side="sente" mode={mode} />
                        <Hand side="gote" mode={mode} />
                        <Highlights mode={mode} />
                        <Picker />
                </>
        )
}
export const Scene = () => (
        <Canvas gl={createRenderer as any} camera={{ fov: 35 }}>
                <Root />
        </Canvas>
)
