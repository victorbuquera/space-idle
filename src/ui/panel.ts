import type { GameState } from '../types'
import { RESOURCES, RESOURCE_IDS } from '../data/resources'
import { getProductionRates } from '../engine/production'
import { updateState } from '../engine/state'
import { unlockSector, canUnlockSector } from '../systems/sectors'
import { renderProductionTab } from './tabs/production'
import { renderResearchTab } from './tabs/research'
import { renderShipsTab } from './tabs/ships'
import { renderEventsTab } from './tabs/events'

function formatNum(n: number): string {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + 'M'
  if (n >= 1_000) return (n / 1_000).toFixed(1) + 'k'
  return Math.floor(n).toString()
}

export function initPanel(): void {
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const tab = (btn as HTMLElement).dataset['tab'] as GameState['activeTab']
      updateState(s => ({ ...s, activeTab: tab }))
    })
  })
}

export function renderPanel(state: GameState): void {
  renderResources(state)
  renderTabs(state)
  renderContent(state)
}

function renderResources(state: GameState): void {
  const { perSecond, energyProduced, energyConsumed } = getProductionRates(state)
  const list = document.getElementById('resources-list')!
  let html = ''

  for (const rid of RESOURCE_IDS) {
    const def = RESOURCES[rid]
    const val = state.resources[rid] ?? 0
    const cap = state.resourceCaps[rid] ?? 0
    let rate = perSecond[rid] ?? 0
    if (rid === 'energy') rate = energyProduced - energyConsumed

    if (rid === 'energy') {
      const pct = Math.min(100, (val / cap) * 100)
      html += `
        <div class="resource-row energy-bar-wrap">
          <span class="resource-name" style="color:${def.color}">${def.icon} ${def.name}</span>
          <span class="resource-value">${formatNum(val)}/${formatNum(cap)}</span>
        </div>
        <div class="energy-bar-bg">
          <div class="energy-bar-fill" style="width:${pct}%;background:${def.color}"></div>
        </div>
      `
    } else {
      const rateClass = rate < 0 ? 'negative' : ''
      html += `
        <div class="resource-row">
          <span class="resource-name" style="color:${def.color}">${def.icon} ${def.name}</span>
          <span>
            <span class="resource-value">${formatNum(val)}</span>
            ${rate !== 0 ? `<span class="resource-rate ${rateClass}" style="margin-left:4px">${rate >= 0 ? '+' : ''}${rate.toFixed(1)}/s</span>` : ''}
          </span>
        </div>
      `
    }
  }

  list.innerHTML = html
}

function renderTabs(state: GameState): void {
  document.querySelectorAll('.tab-btn').forEach(btn => {
    const tab = (btn as HTMLElement).dataset['tab']
    btn.classList.toggle('active', tab === state.activeTab)
  })
}

function renderContent(state: GameState): void {
  const content = document.getElementById('panel-content')!

  switch (state.activeTab) {
    case 'production':
      renderProductionTab(state, content)
      break
    case 'research':
      renderResearchTab(state, content)
      break
    case 'ships':
      renderShipsTab(state, content)
      break
    case 'events':
      renderEventsTab(state, content)
      break
  }
}

export function renderSectorDetail(state: GameState, sectorId: string): void {
  const sector = state.sectors.find(s => s.id === sectorId)
  if (!sector) return

  if (sector.status === 'visible') {
    const canUnlock = canUnlockSector(state, sector)
    // Show unlock prompt via production tab
    updateState(s => ({ ...s, selectedSectorId: sectorId, activeTab: 'production' }))
  } else if (sector.status === 'unlocked') {
    updateState(s => ({ ...s, selectedSectorId: sectorId, activeTab: 'production' }))
  }
}
