
// ===== Согласие на cookie: сторонние виджеты (Яндекс Карты) — только после согласия или по кнопке =====
;(() => {
  const KEY = 'orto-cookie'
  const get = () => { try { return localStorage.getItem(KEY) } catch (e) { return null } }
  const loadFrame = (box) => {
    const f = document.createElement('iframe')
    f.src = box.dataset.src; f.title = box.dataset.title || ''; f.loading = 'lazy'
    box.replaceWith(f)
  }
  const loadAll = () => document.querySelectorAll('.consent-frame').forEach(loadFrame)
  document.querySelectorAll('.consent-frame button').forEach((b) => b.addEventListener('click', () => loadFrame(b.closest('.consent-frame'))))
  if (get() === 'all') loadAll()
  const banner = document.querySelector('.cookie')
  if (!banner) return
  if (!get()) banner.hidden = false
  banner.querySelectorAll('[data-cookie]').forEach((b) => b.addEventListener('click', () => {
    try { localStorage.setItem(KEY, b.dataset.cookie) } catch (e) { /* без хранилища спросим снова */ }
    banner.hidden = true
    if (b.dataset.cookie === 'all') loadAll()
  }))
})()

// ===== Виджет отзывов ПроДокторов: только по кнопке (ч. 3 ст. 24 38-ФЗ, cookie площадки) =====
;(() => {
  const PAGE = 'https://prodoctorov.ru/mahachkala/lpu/90155-orto-rekaveri/#otzivi'
  document.querySelectorAll('[data-pd]').forEach((b) => b.addEventListener('click', () => {
    const slot = b.closest('.pd-slot')
    const el = document.createElement('div')
    el.id = 'pd_widget_big'; el.dataset.lpu = b.dataset.pd; el.hidden = true
    // скрипт берёт домен API из первой ссылки внутри блока
    el.innerHTML = '<a target="_blank" rel="noreferrer" href="' + PAGE + '">Отзывы о клинике «Орто-Рекавери»</a>'
    const wait = document.createElement('div'); wait.className = 'pd-wait'; wait.setAttribute('aria-label', 'Загружаем отзывы')
    const fail = () => { if (el.hidden) wait.outerHTML = '<p class="pd-fail">Не удалось загрузить виджет. <a href="' + PAGE + '" target="_blank" rel="noreferrer">Открыть отзывы на ПроДокторов</a></p>' }
    slot.replaceChildren(el, wait)
    new MutationObserver((m, o) => { if (!el.hidden) { wait.remove(); o.disconnect() } }).observe(el, { attributes: true, attributeFilter: ['hidden'] })
    setTimeout(fail, 10000)
    const s = document.createElement('script')
    s.src = 'https://prodoctorov.ru/static/js/widget_big.js?v07'; s.async = true; s.onerror = fail
    document.body.appendChild(s)
  }))
})()

// Версия для слабовидящих: переключатель в шапке и подвале, выбор запоминается
;(() => {
  const root = document.documentElement
  let on = false
  try { on = localStorage.getItem('a11y') === '1' } catch (e) {}
  const apply = () => {
    root.classList.toggle('a11y', on)
    document.querySelectorAll('[data-a11y]').forEach((b) => {
      b.setAttribute('aria-pressed', String(on))
      if (b.classList.contains('a11y-link')) b.textContent = on ? 'Обычная версия сайта' : 'Версия для слабовидящих'
    })
  }
  apply()
  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('[data-a11y]')
    if (!b) return
    on = !on
    try { localStorage.setItem('a11y', on ? '1' : '0') } catch (e2) {}
    apply()
  })
})()
// ===== Просмотр подписанных сканов: клик по странице открывает её крупно, стрелки листают =====
;(() => {
  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('.scanset-strip a, .doc-diplomas a')
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return
    e.preventDefault()
    const all = [...a.closest('.scanset-strip, .doc-diplomas').querySelectorAll('a')]
    let i = all.indexOf(a)
    const box = document.createElement('div')
    box.className = 'scan-lb'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Просмотр документа')
    box.innerHTML = '<img alt=""><button class="lb-x" aria-label="Закрыть">×</button><button class="lb-p" aria-label="Предыдущая страница">‹</button><button class="lb-n" aria-label="Следующая страница">›</button><span class="lb-c"></span>'
    const img = box.querySelector('img'), cnt = box.querySelector('.lb-c')
    const show = () => {
      img.src = all[i].href; img.alt = (all[i].querySelector('img') || {}).alt || ''
      cnt.textContent = all.length > 1 ? (i + 1) + ' / ' + all.length : ''
      box.querySelector('.lb-p').hidden = box.querySelector('.lb-n').hidden = all.length < 2
    }
    const go = (d) => { i = (i + d + all.length) % all.length; show() }
    const close = () => { box.remove(); document.removeEventListener('keydown', key); document.documentElement.style.overflow = ''; a.focus() }
    const key = (ev) => { if (ev.key === 'Escape') close(); if (ev.key === 'ArrowRight') go(1); if (ev.key === 'ArrowLeft') go(-1) }
    box.addEventListener('click', (ev) => { if (ev.target === box) close() })
    box.querySelector('.lb-x').onclick = close
    box.querySelector('.lb-p').onclick = () => go(-1)
    box.querySelector('.lb-n').onclick = () => go(1)
    let x0 = null
    box.addEventListener('touchstart', (ev) => { x0 = ev.touches[0].clientX }, { passive: true })
    box.addEventListener('touchend', (ev) => { if (x0 === null) return; const dx = ev.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1); x0 = null })
    document.addEventListener('keydown', key)
    document.body.appendChild(box); document.documentElement.style.overflow = 'hidden'
    show(); box.querySelector('.lb-x').focus()
  })
})()
