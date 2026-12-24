import type { GameState } from '../../types'
import { RESOURCES, RESOURCE_IDS } from '../../data/resources'
import { BUILDING_DEFINITIONS } from '../../data/buildings'
import { getProductionRates } from '../../engine/production'
import { buildBuilding } from '../../systems/buildings'
import { canAfford } from '../../systems/resources'
import { updateState } from '../../engine/state'

function formatNum(n: number): string {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + 'M'
  if (n >= 1_000) return (n / 1_000).toFixed(1) + 'k'
  return Math.floor(n).toString()
}

function formatRate(rate: number): string {
  return (rate >= 0 ? '+' : '') + rate.toFixed(1) + '/s'
}

export function renderProductionTab(state: GameState, container: HTMLElement): void {
  const { perSecond, energyProduced, energyConsumed } = getProductionRates(state)
  const selectedSector = state.sectors.find(s => s.id === state.selectedSectorId)

  let html = ''

  // Resources overview
  html += `<div class="panel-section-title">Recursos</div>`
  for (const rid of RESOURCE_IDS) {
    const def = RESOURCES[rid]
    const val = state.resources[rid] ?? 0
    const cap = state.resourceCaps[rid] ?? 0
    let rate = perSecond[rid] ?? 0
    if (rid === 'energy') rate = energyProduced - energyConsumed
    const rateClass = rate < 0 ? 'negative' : ''
    html += `
      <div class="resource-row">
        <span class="resource-name">${def.icon} ${def.name}</span>
        <span>
          <span class="resource-value">${formatNum(val)}</span>
          <span class="resource-name" style="font-size:10px">/${formatNum(cap)}</span>
          ${rate !== 0 ? `<span class="resource-rate ${rateClass}" style="margin-left:4px">${formatRate(rate)}</span>` : ''}
        </span>
      </div>
    `
  }

  // Buildings in selected sector
  if (selectedSector?.status === 'unlocked') {
    html += `<div class="panel-section-title">Edifícios — ${selectedSector.type}</div>`

    if (selectedSector.buildingIds.length === 0) {
      html += `<p class="empty-state">Nenhum edifício construído.</p>`
    } else {
      for (const bldId of selectedSector.buildingIds) {
        const bld = state.buildings.find(b => b.id === bldId)
        if (!bld) continue
        const def = BUILDING_DEFINITIONS[bld.definitionId]
        if (!def) continue
        html += `
          <div class="card">
            <h4>${def.name} ${bld.active ? '' : '<span style="color:var(--accent-red)">[inativo]</span>'}</h4>
            <p>${def.description}</p>
            <button class="btn" data-toggle="${bld.id}">${bld.active ? 'Desativar' : 'Ativar'}</button>
          </div>
        `
      }
    }

    html += `<div class="panel-section-title">Construir</div>`
    for (const [defId, def] of Object.entries(BUILDING_DEFINITIONS)) {
      const affordable = canAfford(state, def.baseCost)
      const costStr = Object.entries(def.baseCost).map(([r, v]) => `${formatNum(v)} ${RESOURCES[r as keyof typeof RESOURCES]?.name ?? r}`).join(', ')
      html += `
        <div class="card">
          <h4>${def.name}</h4>
          <p>${def.description}</p>
          <div class="cost">Custo: ${costStr}</div>
          <button class="btn${affordable ? ' primary' : ''}" data-build="${defId}" ${affordable ? '' : 'disabled'}>Construir</button>
        </div>
      `
    }
  } else if (selectedSector?.status === 'visible') {
    html += `<div class="panel-section-title">Setor visível</div>`
    html += `<div class="card"><p>Explore este setor para construir aqui.</p></div>`
  } else {
    html += `<p class="empty-state" style="margin-top:16px">Selecione um setor desbloqueado para gerenciar edifícios.</p>`
  }

  container.innerHTML = html

  container.querySelectorAll('[data-toggle]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = (btn as HTMLElement).dataset['toggle']!
      updateState(s => ({
        ...s,
        buildings: s.buildings.map(b => b.id === id ? { ...b, active: !b.active } : b),
      }))
    })
  })

  container.querySelectorAll('[data-build]').forEach(btn => {
    btn.addEventListener('click', () => {
      const defId = (btn as HTMLElement).dataset['build']!
      if (!selectedSector) return
      updateState(s => buildBuilding(s, defId, selectedSector.id))
    })
  })
}
