const TAU = Math.PI * 2

export function startAmbientCanvas() {
  const canvas = document.querySelector('#ambient-canvas')
  const context = canvas?.getContext('2d')
  if (!canvas || !context) return

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  const pointer = { x: window.innerWidth * 0.72, y: window.innerHeight * 0.45 }
  let particles = []
  let frameId = 0
  let width = 0
  let height = 0
  let pixelRatio = 1

  const makeParticle = () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    radius: .7 + Math.random() * 1.5,
    vx: (Math.random() - .5) * .18,
    vy: (Math.random() - .5) * .18,
    phase: Math.random() * TAU
  })

  const resize = () => {
    width = window.innerWidth
    height = window.innerHeight
    pixelRatio = Math.min(window.devicePixelRatio || 1, 1.75)
    canvas.width = Math.round(width * pixelRatio)
    canvas.height = Math.round(height * pixelRatio)
    canvas.style.width = `${width}px`
    canvas.style.height = `${height}px`
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0)
    const particleCount = Math.max(24, Math.min(48, Math.round(width / 30)))
    particles = Array.from({ length: particleCount }, makeParticle)
  }

  const drawGlow = (x, y, radius, alpha) => {
    const gradient = context.createRadialGradient(x, y, 0, x, y, radius)
    gradient.addColorStop(0, `rgba(253,121,2,${alpha})`)
    gradient.addColorStop(.32, `rgba(253,121,2,${alpha * .45})`)
    gradient.addColorStop(1, 'rgba(253,121,2,0)')
    context.fillStyle = gradient
    context.fillRect(x - radius, y - radius, radius * 2, radius * 2)
  }

  const render = (time = 0, animate = true) => {
    context.clearRect(0, 0, width, height)
    const seconds = time * .001

    drawGlow(pointer.x, pointer.y, Math.min(width, height) * .4, .1)
    drawGlow(width * (.2 + Math.sin(seconds * .22) * .08), height * .28, 330, .075)
    drawGlow(width * (.8 + Math.cos(seconds * .18) * .06), height * .72, 390, .065)

    context.globalCompositeOperation = 'lighter'
    particles.forEach((particle, index) => {
      if (animate) {
        particle.x += particle.vx
        particle.y += particle.vy
        if (particle.x < -10) particle.x = width + 10
        if (particle.x > width + 10) particle.x = -10
        if (particle.y < -10) particle.y = height + 10
        if (particle.y > height + 10) particle.y = -10
      }

      const pulse = .45 + Math.sin(seconds * .8 + particle.phase) * .25
      context.beginPath()
      context.arc(particle.x, particle.y, particle.radius, 0, TAU)
      context.fillStyle = `rgba(255,157,46,${pulse})`
      context.fill()

      for (let next = index + 1; next < particles.length; next += 1) {
        const other = particles[next]
        const dx = particle.x - other.x
        const dy = particle.y - other.y
        const distance = Math.hypot(dx, dy)
        if (distance < 125) {
          context.beginPath()
          context.moveTo(particle.x, particle.y)
          context.lineTo(other.x, other.y)
          context.strokeStyle = `rgba(253,121,2,${(1 - distance / 125) * .16})`
          context.lineWidth = .6
          context.stroke()
        }
      }
    })
    context.globalCompositeOperation = 'source-over'

    if (animate && !document.hidden) frameId = requestAnimationFrame(render)
  }

  const restart = () => {
    cancelAnimationFrame(frameId)
    if (reducedMotion.matches) render(0, false)
    else frameId = requestAnimationFrame(render)
  }

  window.addEventListener('resize', () => {
    resize()
    restart()
  }, { passive: true })

  window.addEventListener('pointermove', (event) => {
    pointer.x += (event.clientX - pointer.x) * .18
    pointer.y += (event.clientY - pointer.y) * .18
  }, { passive: true })

  document.addEventListener('visibilitychange', restart)
  reducedMotion.addEventListener?.('change', restart)
  resize()
  restart()
}
