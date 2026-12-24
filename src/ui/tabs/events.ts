import type { GameState } from '../../types'
import { resolveEvent } from '../../systems/events'
import { updateState } from '../../engine/state'

const CATEGORY_COLORS: Record<string, string> = {
  common: 'var(--text-muted)',
  negative: 'var(--accent-red)',
  rare: 'var(--accent-purple)',
}

export function renderEventsTab(state: GameState, container: HTMLElement): void {
  const unresolved = state.events.filter(e => !e.resolved)
  const resolved = state.events.filter(e => e.resolved).slice(-5).reverse()

  let html = ''

  html += `<div class="panel-section-title">Eventos Ativos (${unresolved.length})</div>`

  if (unresolved.length === 0) {
    html += `<p class="empty-state">Nenhum evento pendente.</p>`
  } else {
    for (const event of unresolved) {
      const color = CATEGORY_COLORS[event.category] ?? 'var(--text)'
      html += `
        <div class="card">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px">
            <h4>${event.title}</h4>
            <span class="badge ${event.category}">${event.category}</span>
          </div>
          <p>${event.description}</p>
          <div style="margin-top:8px;display:flex;gap:6px;flex-wrap:wrap">
            ${event.choices
              ? event.choices.map(c => `
                  <button class="btn primary" data-resolve="${event.id}" data-choice="${c.id}">${c.label}</button>
                `).join('')
              : `<button class="btn primary" data-resolve="${event.id}">OK</button>`
            }
          </div>
        </div>
      `
    }
  }

  if (resolved.length > 0) {
    html += `<div class="panel-section-title">Histórico Recente</div>`
    for (const event of resolved) {
      html += `
        <div class="card" style="opacity:0.5">
          <h4 style="font-size:11px">${event.title}</h4>
          <p>${event.description}</p>
        </div>
      `
    }
  }

  container.innerHTML = html

  container.querySelectorAll('[data-resolve]').forEach(btn => {
    btn.addEventListener('click', () => {
      const eventId = (btn as HTMLElement).dataset['resolve']!
      const choiceId = (btn as HTMLElement).dataset['choice']
      updateState(s => resolveEvent(s, eventId, choiceId))
    })
  })
}
