import './style.css'

/* =========================================================
   SEGURIDAD DIGITAL — Funcionalidades e interacciones
   ========================================================= */

/* ---------- Año footer ---------- */
document.getElementById('year').textContent = new Date().getFullYear()

/* ---------- Navegación móvil ---------- */
const navToggle = document.getElementById('navToggle')
const navMenu = document.getElementById('navMenu')

navToggle.addEventListener('click', () => {
  const open = navMenu.classList.toggle('open')
  navToggle.classList.toggle('open', open)
  navToggle.setAttribute('aria-expanded', String(open))
})

navMenu.querySelectorAll('.nav__link').forEach((link) => {
  link.addEventListener('click', () => {
    navMenu.classList.remove('open')
    navToggle.classList.remove('open')
    navToggle.setAttribute('aria-expanded', 'false')
  })
})

/* ---------- Header al hacer scroll ---------- */
const header = document.getElementById('header')
const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 30)
onScroll()
window.addEventListener('scroll', onScroll, { passive: true })

/* ---------- Resaltar enlace activo ---------- */
const sections = [...document.querySelectorAll('main section[id]')]
const navLinks = [...navMenu.querySelectorAll('.nav__link')]
const setActive = (id) => {
  navLinks.forEach((l) =>
    l.classList.toggle('active', l.getAttribute('href') === '#' + id)
  )
}
const linkObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) setActive(e.target.id)
    })
  },
  { rootMargin: '-45% 0px -50% 0px' }
)
sections.forEach((s) => linkObserver.observe(s))

/* ---------- Reveal on scroll ---------- */
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('in')
        revealObserver.unobserve(e.target)
      }
    })
  },
  { threshold: 0.12 }
)
document.querySelectorAll('.section, .why-box').forEach((el) => {
  el.classList.add('reveal')
  revealObserver.observe(el)
})

/* =========================================================
   Comprobador de contraseñas
   ========================================================= */
const pwInput = document.getElementById('pwInput')
const pwMeter = document.getElementById('pwMeter')
const pwLabel = document.getElementById('pwLabel')
const pwChecks = document.getElementById('pwChecks')

const rules = {
  len: (v) => v.length >= 12,
  upper: (v) => /[A-Z]/.test(v),
  lower: (v) => /[a-z]/.test(v),
  num: (v) => /\d/.test(v),
  sym: (v) => /[^A-Za-z0-9]/.test(v),
}

const common = ['123456', 'password', 'qwerty', 'abc123', '111111', 'admin', 'password123']

function scorePassword(v) {
  let score = 0
  const checks = {}
  for (const key in rules) {
    checks[key] = rules[key](v)
    if (checks[key]) score++
  }
  // penalizaciones
  if (common.some((c) => v.toLowerCase().includes(c))) score -= 2
  if (v.length >= 16) score++
  if (/^(.)\1+$/.test(v)) score = 0 // todo el mismo carácter
  return { score: Math.max(0, Math.min(score, 6)), checks }
}

function updatePw() {
  const v = pwInput.value
  const { score, checks } = scorePassword(v)

  const pct = (score / 6) * 100
  pwMeter.style.width = v.length ? pct + '%' : '0%'

  const labels = ['Muy débil', 'Débil', 'Regular', 'Aceptable', 'Buena', 'Fuerte', 'Excelente']
  const colors = ['#ef4444', '#ef4444', '#f59e0b', '#f59e0b', '#22c55e', '#22c55e', '#22d3ee']
  const idx = v.length ? Math.min(score, 6) : -1

  pwLabel.textContent = idx >= 0 ? labels[idx] : '—'
  pwMeter.style.background = idx >= 0 ? colors[idx] : '#ef4444'

  pwChecks.querySelectorAll('li').forEach((li) => {
    const key = li.dataset.check
    li.classList.toggle('done', !!checks[key])
  })
}
pwInput.addEventListener('input', updatePw)

/* ---------- Generador de contraseñas ---------- */
const pwGen = document.getElementById('pwGen')
const pwGenOut = document.getElementById('pwGenOut')

function generatePassword() {
  const lower = 'abcdefghijkmnpqrstuvwxyz'
  const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ'
  const num = '23456789'
  const sym = '!@#$%&*?-_=+'
  const all = lower + upper + num + sym
  const pick = (set) => set[Math.floor(Math.random() * set.length)]
  let chars = [pick(lower), pick(upper), pick(num), pick(sym)]
  for (let i = 0; i < 12; i++) chars.push(pick(all))
  // mezclar
  for (let i = chars.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[chars[i], chars[j]] = [chars[j], chars[i]]
  }
  return chars.join('')
}

pwGen.addEventListener('click', () => {
  const pw = generatePassword()
  pwInput.value = pw
  updatePw()
  pwGenOut.textContent = pw
  pwGenOut.classList.add('show')
  navigator.clipboard?.writeText(pw).catch(() => {})
})

/* =========================================================
   Juego: ¿Es phishing o es seguro?
   ========================================================= */
const gameSamples = [
  {
    sender: 'Banco Seguro <alertas@banc0-seguro.net>',
    msg: 'Su cuenta será bloqueada en 24 horas. Verifique sus datos aquí: http://banc0-seguro.net/verify',
    phishing: true,
    why: 'Dominio extraño (banc0 con cero), urgencia y enlace sospechoso. Tu banco nunca te pide datos por mensaje.',
  },
  {
    sender: 'Twitter <noreply@twitter.com>',
    msg: 'Nuevo inicio de sesión desde Madrid, España. Si fuiste tú, puedes ignorar este correo.',
    phishing: false,
    why: 'Alerta legítima de seguridad. No pide contraseñas ni incluye enlaces peligrosos.',
  },
  {
    sender: 'Premio! <ganaste@sorteo-millonario.xyz>',
    msg: '¡FELICIDADES! Ganaste un iPhone 15. Solo paga $5 de envío y recíbelo hoy: bit.ly/xyz12',
    phishing: true,
    why: 'Oferta demasiado buena para ser cierta, dominio raro y enlace acortado. Es una estafa.',
  },
  {
    sender: 'Google <no-reply@accounts.google.com>',
    msg: 'Alguien intentó acceder a tu cuenta. Revisa la actividad en tu dispositivo, no necesitas hacer clic en ningún enlace.',
    phishing: false,
    why: 'Notificación real de seguridad sin enlaces peligrosos ni petición de datos.',
  },
  {
    sender: 'Netflix <support@netfl1x-billing.com>',
    msg: 'Tu pago fue rechazado. Actualiza tu tarjeta para no perder tu suscripción: http://netfl1x-billing.com/pay',
    phishing: true,
    why: 'Dominio falso (netfl1x con 1), urgencia y enlace para robar tus datos bancarios.',
  },
  {
    sender: 'Profe García <garcia@escuela.edu.mx>',
    msg: 'Recuerden entregar el trabajo de investigación el viernes. Suban su archivo a la plataforma del curso.',
    phishing: false,
    why: 'Mensaje normal de un maestro conocido, sin enlaces sospechosos ni peticiones de datos personales.',
  },
]

let gameIndex = 0
let gameScore = 0
let gameTotal = 0

const gameSender = document.getElementById('gameSender')
const gameMsg = document.getElementById('gameMsg')
const gameFeedback = document.getElementById('gameFeedback')
const gameScoreEl = document.getElementById('gameScore')
const gameTotalEl = document.getElementById('gameTotal')
const gamePhishBtn = document.getElementById('gamePhish')
const gameSafeBtn = document.getElementById('gameSafe')

function renderGame() {
  if (gameIndex >= gameSamples.length) {
    gameSender.textContent = '— Fin del juego —'
    gameMsg.textContent = `Acertaste ${gameScore} de ${gameSamples.length} mensajes. ¡Vuelve a intentarlo!`
    gamePhishBtn.disabled = true
    gameSafeBtn.disabled = true
    gameFeedback.classList.remove('show', 'ok', 'no')
    return
  }
  const s = gameSamples[gameIndex]
  gameSender.textContent = s.sender
  gameMsg.textContent = s.msg
  gameFeedback.classList.remove('show', 'ok', 'no')
  gamePhishBtn.disabled = false
  gameSafeBtn.disabled = false
}

function answerGame(isPhish) {
  if (gameIndex >= gameSamples.length) return
  const s = gameSamples[gameIndex]
  const correct = isPhish === s.phishing
  gameTotal++
  if (correct) gameScore++
  gameScoreEl.textContent = gameScore
  gameTotalEl.textContent = gameTotal
  gameFeedback.textContent = (correct ? '✓ ¡Correcto! ' : '✕ Incorrecto. ') + s.why
  gameFeedback.classList.add('show', correct ? 'ok' : 'no')
  gamePhishBtn.disabled = true
  gameSafeBtn.disabled = true
  setTimeout(() => {
    gameIndex++
    renderGame()
  }, 2400)
}

gamePhishBtn.addEventListener('click', () => answerGame(true))
gameSafeBtn.addEventListener('click', () => answerGame(false))
renderGame()

/* =========================================================
   Quiz
   ========================================================= */
const quizData = [
  {
    q: '¿Cuál de estas contraseñas es la más segura?',
    opts: ['123456', 'mascota2010', 'Tigre#Azul_92mX', 'tu_nombre123'],
    a: 2,
    why: 'Combina mayúsculas, minúsculas, números y símbolos, y no usa datos personales.',
  },
  {
    q: 'Recibes un correo que dice "Tu cuenta se cerrará en 2 horas, haz clic aquí". ¿Qué haces?',
    opts: [
      'Hacer clic rápido para salvar mi cuenta',
      'Ignorar y, si tengo dudas, entrar directamente a la web oficial',
      'Reenviarlo a todos mis contactos',
      'Responder con mis datos',
    ],
    a: 1,
    why: 'La urgencia es una señal típica de phishing. Ve al sitio oficial por tu cuenta.',
  },
  {
    q: '¿Qué es el phishing?',
    opts: [
      'Un antivirus',
      'Un tipo de red social',
      'Suplantación de identidad para robar datos',
      'Un sistema de copias de seguridad',
    ],
    a: 2,
    why: 'El phishing engaña con mensajes falsos para que entregues contraseñas o datos bancarios.',
  },
  {
    q: 'Para proteger tu privacidad en redes sociales, lo mejor es...',
    opts: [
      'Compartir mi ubicación en tiempo real',
      'Aceptar a todos los que me envíen solicitud',
      'Configurar quién puede ver mis publicaciones',
      'Usar la misma contraseña en todas',
    ],
    a: 2,
    why: 'Revisar la configuración de privacidad te da control sobre quién ve tu información.',
  },
  {
    q: 'Si sufres ciberacoso, lo más recomendable es...',
    opts: [
      'Quedarse callado y aguantar',
      'Responder con más insultos',
      'Guardar pruebas y avisar a un adulto de confianza',
      'Borrar todas tus redes para siempre',
    ],
    a: 2,
    why: 'Guardar capturas y pedir ayuda es el primer paso. No estás solo y no es tu culpa.',
  },
  {
    q: '¿Cuál es una buena práctica de seguridad digital?',
    opts: [
      'Usar la misma contraseña en todo',
      'Activar la verificación en dos pasos (2FA)',
      'Descargar apps de sitios desconocidos',
      'Compartir mi contraseña con mi mejor amigo',
    ],
    a: 1,
    why: 'El 2FA añade una capa extra: aunque alguien tenga tu contraseña, no podrá entrar sin el segundo paso.',
  },
]

let quizIndex = 0
let quizScore = 0
let quizAnswered = false

const quizBox = document.getElementById('quizBox')
const quizResult = document.getElementById('quizResult')
const quizCount = document.getElementById('quizCount')
const quizBarFill = document.getElementById('quizBarFill')
const quizQ = document.getElementById('quizQ')
const quizOpts = document.getElementById('quizOpts')
const quizFb = document.getElementById('quizFb')
const quizNext = document.getElementById('quizNext')

function renderQuiz() {
  quizAnswered = false
  const item = quizData[quizIndex]
  quizCount.textContent = `Pregunta ${quizIndex + 1} de ${quizData.length}`
  quizBarFill.style.width = ((quizIndex) / quizData.length) * 100 + '%'
  quizQ.textContent = item.q
  quizOpts.innerHTML = ''
  quizFb.classList.remove('show', 'ok', 'no')
  quizNext.disabled = true
  item.opts.forEach((opt, i) => {
    const btn = document.createElement('button')
    btn.className = 'quiz__opt'
    btn.textContent = opt
    btn.addEventListener('click', () => answerQuiz(i, btn))
    quizOpts.appendChild(btn)
  })
}

function answerQuiz(i, btn) {
  if (quizAnswered) return
  quizAnswered = true
  const item = quizData[quizIndex]
  const correct = i === item.a
  if (correct) quizScore++
  const allBtns = quizOpts.querySelectorAll('.quiz__opt')
  allBtns.forEach((b, idx) => {
    b.classList.add('disabled')
    if (idx === item.a) b.classList.add('correct')
    if (idx === i && !correct) b.classList.add('wrong')
  })
  quizFb.textContent = (correct ? '✓ ¡Correcto! ' : '✕ ' ) + item.why
  quizFb.classList.add('show', correct ? 'ok' : 'no')
  quizNext.disabled = false
}

quizNext.addEventListener('click', () => {
  quizIndex++
  if (quizIndex >= quizData.length) {
    showQuizResult()
  } else {
    renderQuiz()
  }
})

function showQuizResult() {
  quizBox.hidden = true
  quizResult.hidden = false
  const total = quizData.length
  const pct = Math.round((quizScore / total) * 100)
  const title = quizResultTitle
  const text = quizResultText
  const ring = quizRing

  let label, msg
  if (pct === 100) { label = '¡Experto!'; msg = 'Dominas la seguridad digital. Comparte estos consejos con tus amigos.' }
  else if (pct >= 70) { label = 'Muy bien'; msg = 'Tienes buenos conocimientos. Repasa lo que falló y sigue mejorando.' }
  else if (pct >= 40) { label = 'Vas por buen camino'; msg = 'Conoces lo básico, pero hay riesgos que debes repasar.' }
  else { label = 'A practicar más'; msg = 'Vuelve a leer las secciones y vuelve a intentarlo. ¡Tú puedes!' }

  title.textContent = `${label} — ${quizScore}/${total}`
  text.textContent = msg
  ring.innerHTML = `<span>${pct}%</span>`
  const deg = (pct / 100) * 360
  ring.style.background = `conic-gradient(var(--blue) 0deg, var(--purple) ${deg}deg, rgba(255,255,255,.06) ${deg}deg)`
}

document.getElementById('quizRestart').addEventListener('click', () => {
  quizIndex = 0
  quizScore = 0
  quizBox.hidden = false
  quizResult.hidden = true
  renderQuiz()
})

renderQuiz()
