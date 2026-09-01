import * as THREE from 'three'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js'
import { coverFragmentShader, fullscreenVertexShader, videoEffectShader } from './videoShader.js'

// CONFIGURAÇÃO RÁPIDA: altere somente este objeto para personalizar o efeito.
const settings = {
  gridSize: 12,
  dotSize: 0.76,
  contrast: 1.25,
  brightness: 1.04,
  effectStrength: 0.34
}

export function startShaderVideo() {
  const container = document.querySelector('#shader-video')
  const canvas = document.querySelector('#video-canvas')
  const video = document.querySelector('#source-video')
  const strengthInput = document.querySelector('#effect-strength')
  const strengthOutput = document.querySelector('#effect-value')

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: false,
    alpha: true,
    premultipliedAlpha: false
  })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.setClearColor(0x000000, 0)

  const scene = new THREE.Scene()
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  video.muted = true
  video.loop = true
  video.playsInline = true

  const videoTexture = new THREE.VideoTexture(video)
  videoTexture.minFilter = THREE.LinearFilter
  videoTexture.magFilter = THREE.LinearFilter
  videoTexture.generateMipmaps = false

  const sourceMaterial = new THREE.ShaderMaterial({
    uniforms: {
      uVideo: { value: videoTexture },
      uResolution: { value: new THREE.Vector2(1, 1) },
      uVideoResolution: { value: new THREE.Vector2(16, 9) }
    },
    vertexShader: fullscreenVertexShader,
    fragmentShader: coverFragmentShader
  })

  const geometry = new THREE.PlaneGeometry(2, 2)
  scene.add(new THREE.Mesh(geometry, sourceMaterial))

  // VideoTexture → RenderPass → ShaderPass → WebGLRenderer → canvas.
  const composer = new EffectComposer(renderer)
  composer.addPass(new RenderPass(scene, camera))

  const effectPass = new ShaderPass(videoEffectShader)
  effectPass.uniforms.uGridSize.value = settings.gridSize
  effectPass.uniforms.uDotSize.value = settings.dotSize
  effectPass.uniforms.uContrast.value = settings.contrast
  effectPass.uniforms.uBrightness.value = settings.brightness
  effectPass.uniforms.uEffectStrength.value = settings.effectStrength
  effectPass.uniforms.uResolution.value = new THREE.Vector2(1, 1)
  effectPass.uniforms.uMouse.value = new THREE.Vector2(0.5, 0.5)
  composer.addPass(effectPass)

  const drawingBufferSize = new THREE.Vector2()

  function resize() {
    const width = Math.max(container.clientWidth, 1)
    const height = Math.max(container.clientHeight, 1)
    renderer.setSize(width, height, false)
    composer.setSize(width, height)
    renderer.getDrawingBufferSize(drawingBufferSize)
    sourceMaterial.uniforms.uResolution.value.copy(drawingBufferSize)
    effectPass.uniforms.uResolution.value.copy(drawingBufferSize)
  }

  function updateVideoSize() {
    sourceMaterial.uniforms.uVideoResolution.value.set(video.videoWidth || 16, video.videoHeight || 9)
  }

  function updateMouse(event) {
    const bounds = canvas.getBoundingClientRect()
    effectPass.uniforms.uMouse.value.set(
      (event.clientX - bounds.left) / bounds.width,
      1 - (event.clientY - bounds.top) / bounds.height
    )
  }

  strengthInput.addEventListener('input', () => {
    const strength = Number(strengthInput.value)
    effectPass.uniforms.uEffectStrength.value = strength
    strengthOutput.value = `${Math.round(strength * 100)}%`
  })

  const resizeObserver = new ResizeObserver(resize)
  resizeObserver.observe(container)
  video.addEventListener('loadedmetadata', updateVideoSize)
  canvas.addEventListener('pointermove', updateMouse)
  resize()

  video.play().catch(() => {
    window.addEventListener('pointerdown', () => video.play(), { once: true })
  })

  const clock = new THREE.Clock()
  function animate() {
    effectPass.uniforms.uTime.value = clock.getElapsedTime()
    composer.render()
    requestAnimationFrame(animate)
  }
  animate()
}
