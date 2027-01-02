const study = document.querySelector('.endeavor')
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
const behavior = () => reducedMotion.matches ? 'instant' : 'smooth'

// Keep navigation inside the active project, including when it stacks below the list.
function jumpTo(target) {
  target.tabIndex = -1
  target.focus({preventScroll: true})
  target.scrollIntoView({block: 'start', behavior: behavior()})
}
study.querySelector('.ea-index').addEventListener('click', event => {
  const link = event.target.closest('a')
  if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  event.preventDefault()
  jumpTo(document.getElementById(link.hash.slice(1)))
})
study.querySelector('[data-top]').onclick = () => jumpTo(document.querySelector('.preview-bar'))
study.querySelector('[data-next]').onclick = () => {
  const next = document.querySelector('button[aria-controls="preview-shopping"]')
  next.focus({preventScroll: true})
  next.click()
}

for (const views of study.querySelectorAll('[data-views]')) {
  const choices = views.querySelectorAll('button[aria-controls]')
  for (const choice of choices) {
    choice.onclick = () => {
      for (const option of choices) {
        const selected = option === choice
        option.setAttribute('aria-pressed', String(selected))
        document.getElementById(option.getAttribute('aria-controls')).hidden = !selected
      }
    }
  }
}

// Native scroll snapping supports swipes as well as the two arrow controls.
const track = study.querySelector('.ea-track')
const counter = study.querySelector('.ea-slides [aria-live]')
const count = track.children.length
const page = () => Math.round(track.scrollLeft / track.clientWidth)
track.addEventListener('scroll', () => {
  if (track.clientWidth) counter.textContent = (page() + 1) + ' / ' + count
})
study.querySelectorAll('.ea-slides button').forEach((arrow, index) => {
  arrow.onclick = () => {
    const dest = (page() + (index ? 1 : -1) + count) % count
    track.scrollTo({left: dest * track.clientWidth, behavior: behavior()})
  }
})

// Enlarging a screenshot preserves the selected design and the reader's place.
const viewer = study.querySelector('dialog')
const viewport = viewer.querySelector('div')
const image = viewer.querySelector('img')
study.addEventListener('click', event => {
  const link = event.target.closest('.ea-media')
  if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  event.preventDefault()
  image.alt = link.querySelector('img').alt
  image.src = link.href
  viewer.showModal()
})
viewer.addEventListener('close', () => {
  image.classList.remove('expanded')
  image.removeAttribute('src')
})
viewport.onclick = event => {
  if (event.target !== image) {
    viewer.close()
    return
  }
  const x = event.offsetX / image.width
  const y = event.offsetY / image.height
  if (image.classList.toggle('expanded')) {
    viewport.scrollTo(image.width * x - viewport.clientWidth / 2, image.height * y - viewport.clientHeight / 2)
  }
}
