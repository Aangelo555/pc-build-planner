// ===== IMPORTS =====
import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useGLTF, useAnimations, Center } from '@react-three/drei'
import { MathUtils } from 'three'

// ===== SETTINGS =====
const INTRO_TIME = 1.8          // how long the intro spin takes, in seconds
const START_TURN = -Math.PI     // starts half a turn away, then spins into place
const FAN_SPEED = 1.5           // how fast the fans spin when the button is hovered
const FLOAT_HEIGHT = 0.1        // how far it bobs up and down
const FLOOR_Y = -1.25           // the "floor" the reflection sits on
const REFLECTION_OPACITY = 0.14

// turn off the motion if the user has "reduce motion" on
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

// ===== GPU MESH =====
// same rotations for the real GPU and its reflection
function GPUMesh({ object, spinRef }) {
  return (
    <Center>
      {/* Spins on the spot during the intro */}
      <group ref={spinRef} rotation={[0, reduceMotion ? 0 : START_TURN, 0]}>
        {/* Lays the GPU almost flat with a slight tilt, like a product photo */}
        <group rotation={[0.2, -0.3, 1.32]} scale={0.01}>
          {/* Turns the GPU so the fan faces us */}
          <primitive object={object} rotation={[0, -Math.PI / 2, 0]} />
        </group>
      </group>
    </Center>
  )
}

// ===== COMPONENT =====
function GPUModel({ spinning }) {

  // ----- Load the model -----
  // compressed version, 1MB instead of 14MB
  const { scene, animations } = useGLTF('/models/gpu-opt.glb')

  // ----- Reflection copy -----
  // see-through copy of the GPU, flipped under the floor
  const reflection = useMemo(() => {
    const copy = scene.clone(true)
    copy.traverse((child) => {
      if (child.isMesh) {
        child.material = child.material.clone()
        child.material.transparent = true
        child.material.opacity = REFLECTION_OPACITY
        child.material.depthWrite = false
      }
    })
    return copy
  }, [scene])

  // fans in both, so the reflection's fans can copy the real ones
  const realFans = useMemo(() => [scene.getObjectByName('Fan_Back'), scene.getObjectByName('Fan_Front')], [scene])
  const copyFans = useMemo(() => [reflection.getObjectByName('Fan_Back'), reflection.getObjectByName('Fan_Front')], [reflection])

  // ----- Fans -----
  // "Takeoff Mode" is the fan animation that came with the model
  const { actions } = useAnimations(animations, scene)
  const fans = actions['Takeoff Mode']

  useEffect(() => {
    if (!fans) return
    fans.play()
    fans.timeScale = 0   // still until the button is hovered
  }, [fans])

  // ----- Every frame -----
  const floatRef = useRef()
  const reflectRef = useRef()
  const spinRef = useRef()
  const reflectSpinRef = useRef()
  const elapsed = useRef(0)

  useFrame((state, delta) => {

    // fans speed up and slow down smoothly
    if (fans) {
      const target = spinning && !reduceMotion ? FAN_SPEED : 0
      fans.timeScale = MathUtils.damp(fans.timeScale, target, 2, delta)
    }

    // slow bob up and down, the reflection moves the opposite way like a real mirror
    const bob = reduceMotion ? 0 : Math.sin(state.clock.elapsedTime * 1.2) * FLOAT_HEIGHT
    floatRef.current.position.y = bob
    reflectRef.current.position.y = FLOOR_Y * 2 - bob

    // intro spin, eases out as it settles
    if (!reduceMotion && elapsed.current < INTRO_TIME) {
      elapsed.current = Math.min(elapsed.current + delta, INTRO_TIME)
      const progress = elapsed.current / INTRO_TIME
      const eased = 1 - Math.pow(1 - progress, 3)
      spinRef.current.rotation.y = START_TURN * (1 - eased)
    }

    // reflection copies the real GPU
    reflectSpinRef.current.rotation.copy(spinRef.current.rotation)
    realFans.forEach((fan, i) => {
      if (fan && copyFans[i]) copyFans[i].quaternion.copy(fan.quaternion)
    })
  })

  // ----- Layout -----
  return (
    <>
      <group ref={floatRef}>
        <GPUMesh object={scene} spinRef={spinRef} />
      </group>

      {/* upside down copy under the floor */}
      <group ref={reflectRef} scale={[1, -1, 1]}>
        <GPUMesh object={reflection} spinRef={reflectSpinRef} />
      </group>
    </>
  )
}

useGLTF.preload('/models/gpu-opt.glb')

export default GPUModel
