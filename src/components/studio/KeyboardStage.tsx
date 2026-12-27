import { OrbitControls, RoundedBox } from '@react-three/drei'
import { Canvas, useFrame } from '@react-three/fiber'
import { useCallback, useEffect, useMemo, useRef } from 'react'
import { Color, type Group, type MeshStandardMaterial } from 'three'
import { useI18n } from '../../lib/i18n/index.ts'
import { keycapFace } from '../../lib/qmk/keycodes.ts'
import { useAiStore } from '../../store/ai.ts'
import { useStudio } from '../../store/studio.ts'
import { silakkaCap } from './keycap-skin.ts'
import { disposeKeycapTextures, keycapTexture, type LegendInk } from './keycap-texture.ts'
import { casesFor, layoutToKeys, type Case3D, type Key3D } from './silakka-geometry.ts'
import type { StudioTheme } from './theme.ts'

const PRESS_YELLOW = new Color('#ffe14a')
const PREVIEW_EMERALD = new Color('#6ee7b7')
const RING_YELLOW = new Color('#fbbf24')
const RING_EMERALD = new Color('#10b981')
const EMISSIVE_AMBER = new Color('#f59e0b')
const EMISSIVE_EMERALD = new Color('#10b981')

const HOME = {
  position: [0, 8.4, 9.4] as const,
  target: [0, 0, 0] as const,
}

interface Rig {
  object: { position: { set: (x: number, y: number, z: number) => void } }
  target: { set: (x: number, y: number, z: number) => void }
  update: () => void
}

function KeycapMesh({ spec }: { spec: Key3D }) {
  const group = useRef<Group>(null)
  const body = useRef<MeshStandardMaterial>(null)
  const ring = useRef<MeshStandardMaterial>(null)
  const depth = useRef(0)
  const id = `${spec.row}:${spec.col}`
  const activeLayer = useStudio((state) => state.activeLayer)
  const rawCode = useStudio((state) => state.keymap[state.activeLayer]?.[spec.row]?.[spec.col] ?? 0)
  const pendingCode = useAiStore((state) => {
    const proposal = state.pendingAiChanges
    if (!proposal) return null
    const match = proposal.changes.find(
      (change) => change.layer === activeLayer && change.row === spec.row && change.col === spec.col,
    )
    return match ? match.nextCode : null
  })
  const hasPreview = pendingCode !== null
  const code = pendingCode ?? rawCode
  const selected = useStudio((state) => state.selected?.row === spec.row && state.selected?.col === spec.col)
  const pressed = useStudio((state) => (state.pressCounts[id] ?? 0) > 0)
  const selectKey = useStudio((state) => state.selectKey)
  const pressKey = useStudio((state) => state.pressKey)
  const engageKey = useStudio((state) => state.engageKey)
  const releaseKey = useStudio((state) => state.releaseKey)
  const face = keycapFace(code)
  const style = silakkaCap(spec.row, spec.col)
  const ink: LegendInk = pressed || selected || hasPreview ? 'dark' : style.ink
  const baseColor = useMemo(() => new Color(style.color), [style.color])
  const glowMix = useRef(0)
  const texture = useMemo(
    () => keycapTexture(face.primary, face.secondary, ink),
    [face.primary, face.secondary, ink],
  )

  useFrame((_, delta) => {
    const target = pressed ? 0.18 : 0
    depth.current += (target - depth.current) * Math.min(1, delta * 16)
    if (group.current) group.current.position.y = spec.position[1] - depth.current
    const active = pressed || selected
    const targetMix = active || hasPreview ? 1 : 0
    glowMix.current += (targetMix - glowMix.current) * Math.min(1, delta * 14)
    const tint = active ? PRESS_YELLOW : PREVIEW_EMERALD
    if (body.current) {
      body.current.color.copy(baseColor).lerp(tint, glowMix.current * 0.88)
      body.current.emissive.copy(active ? EMISSIVE_AMBER : EMISSIVE_EMERALD)
      body.current.emissiveIntensity = glowMix.current * (active ? 0.45 : 0.32)
    }
    if (ring.current) {
      ring.current.color.copy(active ? RING_YELLOW : RING_EMERALD)
      ring.current.opacity = glowMix.current
    }
  })

  return (
    <group
      ref={group}
      position={spec.position}
      rotation={spec.rotation}
      onPointerDown={(event) => {
        event.stopPropagation()
        selectKey({ row: spec.row, col: spec.col })
        pressKey(spec.row, spec.col, true)
        engageKey(spec.row, spec.col)
      }}
      onPointerUp={(event) => {
        event.stopPropagation()
        pressKey(spec.row, spec.col, false)
        releaseKey(spec.row, spec.col)
      }}
    >
      <RoundedBox args={[0.9, 0.4, 0.9]} radius={0.06} smoothness={3}>
        <meshStandardMaterial
          ref={body}
          color={style.color}
          emissive="#f59e0b"
          emissiveIntensity={0}
          roughness={0.58}
          metalness={0.02}
        />
      </RoundedBox>
      <mesh position={[0, 0.21, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.78, 0.5]} />
        <meshBasicMaterial map={texture} transparent toneMapped={false} />
      </mesh>
      <mesh position={[0, 0.23, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.34, 0.42, 28]} />
        <meshBasicMaterial ref={ring} color="#fbbf24" transparent opacity={0} toneMapped={false} />
      </mesh>
    </group>
  )
}

function HalfCase({ spec, onClear }: { spec: Case3D; onClear: () => void }) {
  return (
    <group
      position={spec.position}
      onPointerDown={(event) => {
        event.stopPropagation()
        onClear()
      }}
    >
      <RoundedBox args={spec.size} radius={0.14} smoothness={4}>
        <meshStandardMaterial color="#1a1a1c" roughness={0.72} metalness={0.08} />
      </RoundedBox>
      <RoundedBox
        args={[spec.size[0] - 0.16, 0.05, spec.size[2] - 0.16]}
        radius={0.08}
        smoothness={3}
        position={[0, spec.size[1] / 2 + 0.015, 0]}
      >
        <meshStandardMaterial color="#f4f4f5" roughness={0.4} metalness={0.04} />
      </RoundedBox>
    </group>
  )
}

function Scene({
  keys,
  theme,
  onRig,
}: {
  keys: Key3D[]
  theme: StudioTheme
  onRig: (rig: Rig | null) => void
}) {
  const controls = useRef<Rig | null>(null)
  const selectKey = useStudio((state) => state.selectKey)
  const cases = useMemo(() => casesFor(keys), [keys])
  const clearSelection = useCallback(() => selectKey(null), [selectKey])
  useEffect(() => {
    onRig(controls.current)
    return () => onRig(null)
  }, [onRig])
  return (
    <>
      <color attach="background" args={[theme === 'light' ? '#d5dbe3' : '#8b939f']} />
      <hemisphereLight args={['#fff6ea', '#c5c8d0', 0.72]} />
      <directionalLight position={[4, 8, 5]} intensity={1.15} />
      <directionalLight position={[-5, 3, -2]} intensity={0.35} />
      <group scale={0.56}>
        {cases.map((spec) => (
          <HalfCase key={`${spec.half}:${spec.part}`} spec={spec} onClear={clearSelection} />
        ))}
        {keys.map((spec) => (
          <KeycapMesh key={`${spec.row}:${spec.col}`} spec={spec} />
        ))}
      </group>
      <OrbitControls
        ref={controls as never}
        makeDefault
        enableDamping
        dampingFactor={0.12}
        target={[...HOME.target]}
        minPolarAngle={0.35}
        maxPolarAngle={1.2}
        minDistance={3.4}
        maxDistance={12}
      />
    </>
  )
}

export function KeyboardStage({ theme }: { theme: StudioTheme }) {
  const { t } = useI18n()
  const layout = useStudio((state) => state.layout)
  const selectKey = useStudio((state) => state.selectKey)
  const keys = useMemo(() => layoutToKeys(layout), [layout])
  const rig = useRef<Rig | null>(null)
  const bindRig = useCallback((next: Rig | null) => {
    rig.current = next
  }, [])

  useEffect(() => () => disposeKeycapTextures(), [])

  function resetCamera() {
    const controls = rig.current
    if (!controls) return
    controls.object.position.set(HOME.position[0], HOME.position[1], HOME.position[2])
    controls.target.set(HOME.target[0], HOME.target[1], HOME.target[2])
    controls.update()
  }

  return (
    <div className="relative h-full min-h-[28rem] w-full">
      <Canvas
        camera={{ position: [HOME.position[0], HOME.position[1], HOME.position[2]], fov: 32 }}
        dpr={[1, 1.75]}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
        onPointerMissed={() => selectKey(null)}
      >
        <Scene keys={keys} theme={theme} onRig={bindRig} />
      </Canvas>
      <button type="button" className="studio-btn absolute bottom-3 left-3" onClick={resetCamera}>
        {t.stage.resetCamera}
      </button>
    </div>
  )
}
