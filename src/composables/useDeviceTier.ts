export interface DeviceSignals {
  reducedMotion: boolean
  cores?: number
  memory?: number
  saveData?: boolean
  webgl: boolean
}

/** A cena 3D só roda em aparelhos que aguentam e para quem não pediu menos movimento. */
export function canRun3d(s: DeviceSignals): boolean {
  return s.webgl && !s.reducedMotion && !s.saveData && (s.cores ?? 4) >= 4 && (s.memory ?? 4) >= 4
}

export function readDeviceSignals(): DeviceSignals {
  const nav = navigator as Navigator & {
    deviceMemory?: number
    connection?: { saveData?: boolean }
  }
  const gl = document
    .createElement('canvas')
    .getContext('webgl2', { failIfMajorPerformanceCaveat: true })
  // Renderização por software (sem GPU) conta como aparelho fraco.
  const info = gl?.getExtension('WEBGL_debug_renderer_info')
  const renderer = info ? String(gl!.getParameter(info.UNMASKED_RENDERER_WEBGL)) : ''
  const software = /swiftshader|llvmpipe|software/i.test(renderer)
  gl?.getExtension('WEBGL_lose_context')?.loseContext()
  return {
    reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    cores: nav.hardwareConcurrency,
    memory: nav.deviceMemory,
    saveData: nav.connection?.saveData,
    webgl: !!gl && !software,
  }
}
