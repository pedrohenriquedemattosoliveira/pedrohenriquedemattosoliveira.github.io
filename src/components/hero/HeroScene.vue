<script setup lang="ts">
import { useEventListener, useIntersectionObserver } from '@vueuse/core'
import {
  BufferAttribute,
  BufferGeometry,
  Color,
  PerspectiveCamera,
  Plane,
  Points,
  Raycaster,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three'
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useTheme } from '@/composables/useTheme'
import { fragmentShader, vertexShader } from './shaders'

const emit = defineEmits<{ failed: [] }>()
const canvas = ref<HTMLCanvasElement | null>(null)
const { theme } = useTheme()

const uniforms = {
  uTime: { value: 0 },
  uScroll: { value: 0 },
  uMouse: { value: new Vector2(100, 100) },
  uPixelRatio: { value: 1 },
  uBase: { value: new Color() },
  uPeak: { value: new Color() },
  uFocus: { value: new Color() },
}

function paint() {
  const css = getComputedStyle(document.documentElement)
  uniforms.uBase.value.set(css.getPropertyValue('--muted').trim())
  uniforms.uPeak.value.set(css.getPropertyValue('--accent').trim())
  uniforms.uFocus.value.set(css.getPropertyValue('--ember').trim())
}
watch(theme, paint, { flush: 'post' })

let renderer: WebGLRenderer | undefined
let frame = 0
let visible = true
let cleanup = () => {}
const pointer = new Vector2(10, 10)

onMounted(() => {
  const el = canvas.value!
  try {
    renderer = new WebGLRenderer({ canvas: el, alpha: true, antialias: false })
  } catch {
    return emit('failed')
  }
  const scene = new Scene()
  const camera = new PerspectiveCamera(50, 1, 0.1, 100)
  camera.position.set(0, 5.5, 11)
  camera.lookAt(0, 0, -1)

  const columns = window.innerWidth < 768 ? 90 : 190
  const rows = 100
  const positions = new Float32Array(columns * rows * 3)
  for (let i = 0; i < columns * rows; i++) {
    positions[i * 3] = ((i % columns) / (columns - 1) - 0.5) * 34
    positions[i * 3 + 2] = (Math.floor(i / columns) / (rows - 1) - 0.7) * 20
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(positions, 3))
  const material = new ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms,
    transparent: true,
    depthWrite: false,
  })
  const points = new Points(geometry, material)
  points.frustumCulled = false
  scene.add(points)
  paint()

  const resize = new ResizeObserver(() => {
    const { clientWidth: w, clientHeight: h } = el
    const ratio = Math.min(window.devicePixelRatio, 1.75)
    renderer!.setPixelRatio(ratio)
    renderer!.setSize(w, h, false)
    uniforms.uPixelRatio.value = ratio
    camera.aspect = w / h
    camera.updateProjectionMatrix()
  })
  resize.observe(el)

  const raycaster = new Raycaster()
  const ground = new Plane(new Vector3(0, 1, 0), 0)
  const hit = new Vector3()
  const start = performance.now()

  const tick = () => {
    frame = requestAnimationFrame(tick)
    if (!visible) return
    uniforms.uTime.value = (performance.now() - start) / 1000
    uniforms.uScroll.value = Math.min(window.scrollY / window.innerHeight, 1)
    raycaster.setFromCamera(pointer, camera)
    if (raycaster.ray.intersectPlane(ground, hit))
      uniforms.uMouse.value.lerp(new Vector2(hit.x, hit.z), 0.08)
    renderer!.render(scene, camera)
  }
  tick()

  cleanup = () => {
    resize.disconnect()
    geometry.dispose()
    material.dispose()
    renderer?.dispose()
  }
})

// pointermove cobre mouse e toque
useEventListener('pointermove', (e: PointerEvent) => {
  const box = canvas.value?.getBoundingClientRect()
  if (!box?.width) return
  pointer.set(
    ((e.clientX - box.left) / box.width) * 2 - 1,
    -((e.clientY - box.top) / box.height) * 2 + 1,
  )
})
useIntersectionObserver(canvas, ([entry]) => (visible = !!entry?.isIntersecting))

onBeforeUnmount(() => {
  cancelAnimationFrame(frame)
  cleanup()
})
</script>

<template>
  <canvas ref="canvas" aria-hidden="true" class="size-full" />
</template>
