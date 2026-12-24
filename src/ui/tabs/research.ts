import type { GameState } from '../../types'
import { startResearch, cancelResearch } from '../../systems/research'
import { updateState } from '../../engine/state'
import { canAfford } from '../../systems/resources'
import { RESOURCES } from '../../data/resources'

function formatNum(n: number): string {
  if (n >= 1000) return (n / 1000).toFixed(1) + 'k'
  return Math.floor(n).toString()
}

const CATEGORY_LABELS: Record<string, string> = {
  mining: 'Mineração',
  engineering: 'Engenharia',
  propulsion: 'Propulsão',
  energy: 'Energia',
  exploration: 'Exploração',
}

export function renderResearchTab(state: GameState, container: HTMLElement): void {
  const categories = ['mining', 'engineering', 'propulsion', 'energy', 'exploration'] as const
  let html = ''

  for (const cat of categories) {
    const nodes = state.research.filter(n => n.category === cat)
    if (nodes.length === 0) continue

    html += `<div class="panel-section-title">${CATEGORY_LABELS[cat]}</div>`

    for (const node of nodes) {
      const isActive = state.activeResearchId === node.id
      const affordable = node.status === 'available' && canAfford(state, node.cost)
      const progress = node.duration > 0 ? (node.progressSeconds / node.duration) * 100 : 0
      const costStr = Object.entries(node.cost)
        .map(([r, v]) => `${formatNum(v)} ${RESOURCES[r as keyof typeof RESOURCES]?.name ?? r}`)
        .join(', ')

      html += `
        <div class="research-node ${node.status}">
          <div class="research-node-info">
            <h4>${node.name}</h4>
            <p>${node.description}</p>
            ${node.status !== 'completed' && node.status !== 'locked'
              ? `<div class="cost" style="font-size:10px;color:var(--accent-yellow);margin-top:2px">Custo: ${costStr}</div>`
              : ''
            }
            ${isActive ? `
              <div class="progress-bar-bg">
                <div class="progress-bar-fill" style="width:${progress.toFixed(1)}%"></div>
              </div>
            ` : ''}
          </div>
          <div>
            ${node.status === 'completed'
              ? `<span style="color:var(--accent-green);font-size:11px">✓</span>`
              : node.status === 'locked'
                ? `<span style="color:var(--text-muted);font-size:11px">🔒</span>`
                : isActive
                  ? `<button class="btn" data-cancel="${node.id}">Cancelar</button>`
                  : `<button class="btn${affordable ? ' primary' : ''}" data-start="${node.id}" ${affordable && !state.activeResearchId ? '' : 'disabled'}>Iniciar</button>`
            }
          </div>
        </div>
      `
    }
  }

  container.innerHTML = html

  container.querySelectorAll('[data-start]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = (btn as HTMLElement).dataset['start']!
      updateState(s => startResearch(s, id))
    })
  })

  container.querySelectorAll('[data-cancel]').forEach(btn => {
    btn.addEventListener('click', () => {
      updateState(cancelResearch)
    })
  })
}
