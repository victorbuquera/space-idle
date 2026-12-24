import type { Sector, SectorType } from '../types'

const GRID_COLS = 6
const GRID_ROWS = 5

type SectorTemplate = {
  type: SectorType
  deposits: { resourceId: 'ore' | 'metal' | 'components' | 'ships' | 'energy'; baseRate: number }[]
  unlockCost: Sector['unlockCost']
}

function sectorId(x: number, y: number): string {
  return `sector_${x}_${y}`
}

const SECTOR_TEMPLATES: SectorTemplate[] = [
  { type: 'asteroid', deposits: [{ resourceId: 'ore', baseRate: 2 }],                            unlockCost: { resources: { ore: 80 } } },
  { type: 'asteroid', deposits: [{ resourceId: 'ore', baseRate: 3 }],                            unlockCost: { resources: { ore: 120, metal: 20 } } },
  { type: 'planet',   deposits: [{ resourceId: 'ore', baseRate: 2 }, { resourceId: 'metal', baseRate: 1 }], unlockCost: { ships: { type: 'miner', quantity: 1 } } },
  { type: 'planet',   deposits: [{ resourceId: 'ore', baseRate: 3 }, { resourceId: 'metal', baseRate: 2 }], unlockCost: { ships: { type: 'miner', quantity: 2 } } },
  { type: 'nebula',   deposits: [{ resourceId: 'energy', baseRate: 4 }],                         unlockCost: { ships: { type: 'explorer', quantity: 1 } } },
  { type: 'nebula',   deposits: [{ resourceId: 'energy', baseRate: 6 }],                         unlockCost: { ships: { type: 'explorer', quantity: 1 }, resources: { components: 30 } } },
  { type: 'anomaly',  deposits: [{ resourceId: 'ore', baseRate: 1 }, { resourceId: 'energy', baseRate: 2 }], unlockCost: { ships: { type: 'explorer', quantity: 2 } } },
]

export function generateSectors(): Sector[] {
  const sectors: Sector[] = []

  for (let y = 0; y < GRID_ROWS; y++) {
    for (let x = 0; x < GRID_COLS; x++) {
      const isOrigin = x === 0 && y === 2

      if (isOrigin) {
        sectors.push({
          id: sectorId(x, y),
          position: { x, y },
          status: 'unlocked',
          type: 'planet',
          deposits: [{ resourceId: 'ore', baseRate: 1 }],
          buildingIds: [],
          unlockCost: {},
        })
        continue
      }

      const templateIndex = (x + y * GRID_COLS) % SECTOR_TEMPLATES.length
      const template = SECTOR_TEMPLATES[templateIndex]!

      // Sector adjacent to origin starts visible
      const adjacentToOrigin = (x === 1 && y === 2) || (x === 0 && y === 1) || (x === 0 && y === 3)

      sectors.push({
        id: sectorId(x, y),
        position: { x, y },
        status: adjacentToOrigin ? 'visible' : 'hidden',
        type: template.type,
        deposits: template.deposits,
        buildingIds: [],
        unlockCost: template.unlockCost,
      })
    }
  }

  return sectors
}

export { GRID_COLS, GRID_ROWS, sectorId }
