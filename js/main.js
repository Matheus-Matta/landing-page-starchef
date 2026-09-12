import { startShaderVideo } from './shaderVideo.js'
import { startAmbientCanvas } from './ambientCanvas.js'

const iconPaths = {
  'arrow-right': '<path d="M5 12h14M13 6l6 6-6 6"/>',
  'arrow-down': '<path d="M12 5v14M6 13l6 6 6-6"/>',
  'monitor-smartphone': '<rect x="2" y="3" width="15" height="12" rx="2"/><path d="M8 21h8M12 15v6"/><rect x="17" y="8" width="5" height="10" rx="1"/>',
  'chef-hat': '<path d="M6 13.9A4 4 0 0 1 7.3 6 5 5 0 0 1 17 6a4 4 0 0 1 1 7.9V21H6Z"/><path d="M6 17h12"/>',
  'credit-card': '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>',
  'bar-chart': '<path d="M3 3v18h18"/><path d="M7 16v-5M12 16V7M17 16V4"/>',
  'cooking-pot': '<path d="M5 12h14M6 12v5a3 3 0 0 0 3 3h6a3 3 0 0 0 3-3v-5M4 8h16M8 4v2M12 3v3M16 4v2"/>',
  'utensils': '<path d="M7 3v8M4 3v5a3 3 0 0 0 6 0V3M7 11v10M16 3v18M16 3c3 2 4 5 4 8h-4"/>',
  'printer': '<path d="M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 14h12v7H6z"/>',
  'boxes': '<path d="m12 2 8 4-8 4-8-4 8-4ZM4 6v8l8 4 8-4V6M12 10v8M4 14l8 4 8-4v4l-8 4-8-4v-4"/>',
  'shield': '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/>',
  'wifi': '<path d="M5 12.6a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0M12 20h.01M2 9a15 15 0 0 1 20 0"/>',
  'check': '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
  'cloud': '<path d="M17.5 19H6a4 4 0 0 1-.5-8 7 7 0 0 1 13.7-2A5 5 0 0 1 17.5 19Z"/><path d="M12 12v7M9 15l3-3 3 3"/>',
  'sparkles': '<path d="m12 3-1.5 4.5L6 9l4.5 1.5L12 15l1.5-4.5L18 9l-4.5-1.5L12 3ZM5 16l-.7 2.3L2 19l2.3.7L5 22l.7-2.3L8 19l-2.3-.7L5 16ZM19 14l-.6 1.7-1.7.6 1.7.6.6 1.7.6-1.7 1.7-.6-1.7-.6L19 14Z"/>',
  'truck': '<path d="M3 6h11v10H3zM14 10h4l3 3v3h-7z"/><circle cx="7" cy="18" r="2"/><circle cx="18" cy="18" r="2"/><path d="M3 13h11M16 10v3h5"/>',
  'store': '<path d="M4 10v10h16V10M3 4h18l-1 6a3 3 0 0 1-5 1 3 3 0 0 1-6 0 3 3 0 0 1-5-1L3 4Z"/><path d="M8 20v-5h8v5"/>',
  'plus': '<path d="M12 5v14M5 12h14"/>'
}

document.querySelectorAll('[data-icon]').forEach((icon) => {
  const name = icon.dataset.icon
  icon.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${iconPaths[name]}</svg>`
})

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) entry.target.classList.add('is-visible')
  })
}, { threshold: 0.14 })

document.querySelectorAll('.reveal').forEach((item) => observer.observe(item))

document.querySelector('#site').addEventListener('pointermove', (event) => {
  document.documentElement.style.setProperty('--mouse-x', `${event.clientX}px`)
  document.documentElement.style.setProperty('--mouse-y', `${event.clientY}px`)
})

document.querySelector('#current-year').textContent = new Date().getFullYear()

const setBillingCycle = (cycle) => {
  document.querySelectorAll('[data-monthly][data-yearly]').forEach((item) => {
    item.textContent = item.dataset[cycle]
  })

  document.querySelectorAll('[data-billing]').forEach((button) => {
    const isActive = button.dataset.billing === cycle
    button.classList.toggle('is-active', isActive)
    button.setAttribute('aria-pressed', String(isActive))
  })
}

document.querySelectorAll('[data-billing]').forEach((button) => {
  button.addEventListener('click', () => setBillingCycle(button.dataset.billing))
})

try {
  startAmbientCanvas()
} catch (error) {
  console.warn('O canvas ambiente não pôde ser iniciado.', error)
}

document.querySelector('#contact-form').addEventListener('submit', (event) => {
  event.preventDefault()
  const data = new FormData(event.currentTarget)
  const subject = `Demonstração StarChef — ${data.get('company') || data.get('name')}`
  const body = [
    `Nome: ${data.get('name')}`,
    `E-mail: ${data.get('email')}`,
    `Restaurante/empresa: ${data.get('company') || 'Não informado'}`,
    '',
    data.get('message')
  ].join('\n')

  window.location.href = `mailto:stardev.sistemas@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
})

try {
  startShaderVideo()
} catch (error) {
  // O vídeo HTML continua visível caso o navegador não suporte WebGL.
  console.warn('O efeito WebGL não pôde ser iniciado.', error)
}
