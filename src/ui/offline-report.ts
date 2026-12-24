import type { OfflineResult } from '../engine/offline'
import { resolveEvent } from '../systems/events'
import { updateState, getState } from '../engine/state'
import { RESOURCES } from '../data/resources'

function formatDuration(seconds: number): string {
  if (seconds < 60) return `${seconds}s`
  if (seconds < 3600) return `${Math.floor(seconds / 60)}min`
  return `${(seconds / 3600).toFixed(1)}h`
}

function formatNum(n: number): string {
  if (n >= 1000) return (n / 1000).toFixed(1) + 'k'
  return Math.floor(n).toString()
}

let pendingEventIndex = 0
let onDismiss: (() => void) | null = null

export function showOfflineReport(result: OfflineResult, onClose: () => void): void {
  if (result.deltaSeconds < 10) {
    onClose()
    return
  }

  onDismiss = onClose
  pendingEventIndex = 0

  const overlay = document.getElementById('offline-report')!
  const durationEl = document.getElementById('offline-duration')!
  const btn = document.getElementById('offline-next-btn')!

  durationEl.textContent = `Ausente por ${formatDuration(result.deltaSeconds)}`

  renderOfflineBody(result)
  overlay.classList.remove('hidden')

  btn.onclick = () => handleNext(result)
}

function renderOfflineBody(result: OfflineResult): void {
  const body = document.getElementById('offline-body')!
  let html = ''

  // Resources gained
  const gained = Object.entries(result.resourcesGained)
  if (gained.length > 0) {
    html += `<div style="margin-bottom:12px"><strong style="color:var(--accent-green)">Recursos ganhos</strong>`
    for (const [rid, amount] of gained as [string, number][]) {
      const def = RESOURCES[rid as keyof typeof RESOURCES]
      html += `<div class="resource-row" style="padding:3px 0">
        <span class="resource-name">${def?.icon ?? ''} ${def?.name ?? rid}</span>
        <span class="resource-value" style="color:var(--accent-green)">+${formatNum(amount)}</span>
      </div>`
    }
    html += `</div>`
  }

  if (result.eventsGenerated.length > 0) {
    html += `<p style="color:var(--text-muted);font-size:11px">${result.eventsGenerated.length} evento(s) ocorreram durante sua ausência.</p>`
  } else {
    html += `<p style="color:var(--text-muted);font-size:11px">Nenhum evento durante a ausência.</p>`
  }

  body.innerHTML = html

  const btn = document.getElementById('offline-next-btn')!
  btn.textContent = result.eventsGenerated.length > 0 ? 'Ver Eventos' : 'Continuar'
}

function handleNext(result: OfflineResult): void {
  const unresolvedEvents = result.eventsGenerated.filter(e => !e.resolved)

  if (pendingEventIndex < unresolvedEvents.length) {
    showEventInReport(result, pendingEventIndex)
    pendingEventIndex++
    return
  }

  // All events handled — close
  document.getElementById('offline-report')!.classList.add('hidden')
  onDismiss?.()
}

function showEventInReport(result: OfflineResult, index: number): void {
  const event = result.eventsGenerated[index]
  if (!event) return

  const body = document.getElementById('offline-body')!
  const btn = document.getElementById('offline-next-btn')!

  let html = `
    <div style="margin-bottom:8px">
      <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px">
        <strong>${event.title}</strong>
        <span class="badge ${event.category}">${event.category}</span>
      </div>
      <p style="color:var(--text-muted);font-size:12px">${event.description}</p>
    </div>
  `

  if (event.choices) {
    html += `<div class="offline-event-choices">`
    for (const choice of event.choices) {
      html += `<button class="btn primary" data-event="${event.id}" data-choice="${choice.id}">${choice.label}</button>`
    }
    html += `</div>`
    body.innerHTML = html
    btn.textContent = index + 1 < result.eventsGenerated.length ? 'Próximo' : 'Continuar'

    body.querySelectorAll('[data-event]').forEach(b => {
      b.addEventListener('click', () => {
        const choiceId = (b as HTMLElement).dataset['choice']!
        updateState(s => resolveEvent(s, event.id, choiceId))
        handleNext(result)
      })
    })
  } else {
    updateState(s => resolveEvent(s, event.id))
    body.innerHTML = html
    btn.textContent = index + 1 < result.eventsGenerated.length ? 'Próximo' : 'Continuar'
  }
}
