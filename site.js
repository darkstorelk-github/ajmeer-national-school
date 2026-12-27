// Shows what was published in DARKSTORE (PVT) LTD, and sends visitors' messages.
import { render } from './template.js'
const { server, code } = JSON.parse(document.getElementById('site').textContent), $ = (s) => document.querySelector(s)
const ask = async (action, body) => (await fetch(`${server}/${action}`, { method: 'POST', body: JSON.stringify({ code, ...body }), signal: AbortSignal.timeout(15000) })).json()

function draw(content) {
  const p = render(content)
  document.title = p.title
  $('meta[name=description]').content = p.description
  $('#look').textContent = p.css
  $('#page').innerHTML = p.html
  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView()
}
function message(title, text) {
  document.title = title
  $('#page').innerHTML = '<div style="min-height:100vh;display:grid;place-content:center;text-align:center;padding:24px;gap:12px"><h1></h1><p></p></div>'
  $('#page h1').textContent = title
  $('#page p').textContent = text
}
const baked = Number(document.body.dataset.version)
ask('view').then((a) => {
  if (a.ok && a.status === 'paused') message(a.name, 'This website is closed for now. Please come back later.')
  else if (a.ok && a.version !== baked) draw(a.content)
  else if (!a.ok && !baked) message('Coming soon', 'This website is being prepared.')
}).catch(() => { if (!baked) message('No connection', 'Please check your internet and open the page again.') }).finally(() => document.body.classList.remove('wait'))

document.addEventListener('click', (e) => { if (e.target.closest('.menu nav a')) $('.menu').open = false })
document.addEventListener('submit', async (e) => {
  if (e.target.id !== 'ask') return
  e.preventDefault()
  const form = e.target, say = form.querySelector('.say'), go = form.querySelector('button')
  go.disabled = true
  say.textContent = 'Sending…'
  try {
    const a = await ask('enquire', Object.fromEntries(new FormData(form)))
    say.textContent = a.ok ? 'Thank you. Your message was sent.' : a.message
    if (a.ok) form.reset()
  } catch { say.textContent = 'It could not be sent. Check your internet, or call the school.' }
  go.disabled = false
})
