import type { GameState, Sector } from '../types'
import { GRID_COLS, GRID_ROWS } from '../data/sectors'

const SECTOR_ICONS: Record<string, string> = {
  asteroid: '⬡',
  planet: '◉',
  nebula: '✦',
  anomaly: '⚠',
}

let onSectorClick: ((sectorId: string) => void) | null = null

export function initMap(onClick: (sectorId: string) => void): void {
  onSectorClick = onClick
  const grid = document.getElementById('map-grid')!
  grid.style.gridTemplateColumns = `repeat(${GRID_COLS}, 80px)`
  grid.style.gridTemplateRows = `repeat(${GRID_ROWS}, 80px)`
}

export function renderMap(state: GameState): void {
  const grid = document.getElementById('map-grid')!

  for (let y = 0; y < GRID_ROWS; y++) {
    for (let x = 0; x < GRID_COLS; x++) {
      const idx = y * GRID_COLS + x
      const sector = state.sectors.find(s => s.position.x === x && s.position.y === y)

      let cell = grid.children[idx] as HTMLElement | undefined
      if (!cell) {
        cell = document.createElement('div')
        cell.className = 'sector-cell'
        cell.addEventListener('click', () => {
          if (!sector || sector.status === 'hidden') return
          onSectorClick?.(sector.id)
        })
        grid.appendChild(cell)
      }

      if (!sector) continue
      updateSectorCell(cell, sector, state.selectedSectorId === sector.id)
    }
  }
}

function updateSectorCell(cell: HTMLElement, sector: Sector, selected: boolean): void {
  cell.className = [
    'sector-cell',
    sector.status,
    `type-${sector.type}`,
    selected ? 'selected' : '',
  ].filter(Boolean).join(' ')

  if (sector.status === 'hidden') {
    cell.innerHTML = ''
    return
  }

  const icon = SECTOR_ICONS[sector.type] ?? '?'
  const buildingCount = sector.buildingIds.length

  cell.innerHTML = `
    <span class="sector-icon">${icon}</span>
    <span class="sector-name">${sector.type}</span>
    ${sector.status === 'unlocked' && buildingCount > 0
      ? `<span class="sector-status-label" style="color:var(--accent-green)">${buildingCount} edif.</span>`
      : sector.status === 'visible'
        ? `<span class="sector-status-label" style="color:var(--accent-yellow)">Explorar</span>`
        : ''
    }
  `
}
