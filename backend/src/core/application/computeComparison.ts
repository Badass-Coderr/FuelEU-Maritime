import { RoutesRepository } from '../ports/routesRepository'

export const TARGET_GHG_INTENSITY = 89.3368 // gCO2e/MJ
export const ENERGY_CONTENT_PER_TON = 41000 // MJ per ton of fuel

export type ComparisonRow = {
  routeId: string
  vesselType: string
  fuelType: string
  year: number
  ghgIntensity: number
  baselineGhgIntensity: number | null
  percentDiff: number | null
  compliant: boolean
  isBaseline: boolean
}

export class ComputeComparison {
  constructor(private repo: RoutesRepository) {}

  async execute(): Promise<ComparisonRow[]> {
    const routes = await this.repo.listAll()

    // Build baseline map by year (pick the first route with isBaseline true for that year)
    const baselineByYear: Record<number, number> = {}
    for (const r of routes) {
      if (r.isBaseline) baselineByYear[r.year] = r.ghgIntensity
    }

    const rows: ComparisonRow[] = routes.map((r) => {
      const baseline = baselineByYear[r.year] ?? null
  const percentDiff = baseline ? ((r.ghgIntensity / baseline) - 1) * 100 : null
  // If a baseline exists for the year, consider a route compliant when it improves (percentDiff <= 0).
  // Otherwise fall back to comparing against the TARGET_GHG_INTENSITY.
  const compliant = percentDiff !== null ? percentDiff <= 0 : r.ghgIntensity <= TARGET_GHG_INTENSITY
      return {
        routeId: r.routeId,
        vesselType: r.vesselType,
        fuelType: r.fuelType,
        year: r.year,
        ghgIntensity: r.ghgIntensity,
        baselineGhgIntensity: baseline,
        percentDiff,
        compliant,
        isBaseline: r.isBaseline,
      }
    })

    return rows
  }
}
