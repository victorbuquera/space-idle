import type { GameState, ShipType } from '../../types'
import { buildShip, canBuildShip, SHIP_COSTS } from '../../systems/ships'
import { updateState } from '../../engine/state'
import { RESOURCES } from '../../data/resources'

function formatNum(n: number): string {
  if (n >= 1000) return (n / 1000).toFixed(1) + 'k'
  return Math.floor(n).toString()
}

const SHIP_LABELS: Record<ShipType, { name: string; desc: string; icon: string }> = {
  miner:     { name: 'Nave Mineradora', desc: '+10% de mineração, capacidade 50', icon: '⬡' },
  explorer:  { name: 'Explorador',      desc: 'Velocidade x2, revela setores',   icon: '▲' },
  freighter: { name: 'Cargueiro',       desc: 'Alta capacidade (150), lento',    icon: '◈' },
}

export function renderShipsTab(state: GameState, container: HTMLElement): void {
  let html = ''

  html += `<div class="panel-section-title">Frota (${state.ships.length}/${state.resourceCaps.ships})</div>`

  if (state.ships.length === 0) {
    html += `<p class="empty-state">Nenhuma nave construída ainda.</p>`
  } else {
    const counts: Partial<Record<ShipType, number>> = {}
    for (const ship of state.ships) {
      counts[ship.type] = (counts[ship.type] ?? 0) + 1
    }
    for (const [type, count] of Object.entries(counts) as [ShipType, number][]) {
      const info = SHIP_LABELS[type]
      html += `
        <div class="card">
          <h4>${info.icon} ${info.name} ×${count}</h4>
          <p>${info.desc}</p>
        </div>
      `
    }
  }

  html += `<div class="panel-section-title">Construir Nave</div>`

  for (const type of ['miner', 'explorer', 'freighter'] as ShipType[]) {
    const info = SHIP_LABELS[type]
    const cost = SHIP_COSTS[type]
    const affordable = canBuildShip(state, type)
    const costStr = Object.entries(cost)
      .map(([r, v]) => `${formatNum(v)} ${RESOURCES[r as keyof typeof RESOURCES]?.name ?? r}`)
      .join(', ')

    html += `
      <div class="card">
        <h4>${info.icon} ${info.name}</h4>
        <p>${info.desc}</p>
        <div class="cost">Custo: ${costStr}</div>
        <button class="btn${affordable ? ' primary' : ''}" data-build="${type}" ${affordable ? '' : 'disabled'}>Construir</button>
      </div>
    `
  }

  container.innerHTML = html

  container.querySelectorAll('[data-build]').forEach(btn => {
    btn.addEventListener('click', () => {
      const type = (btn as HTMLElement).dataset['build'] as ShipType
      updateState(s => buildShip(s, type))
    })
  })
}
