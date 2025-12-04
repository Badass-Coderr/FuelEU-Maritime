import { describe, it, expect } from 'vitest'
import { ComputeComparison, TARGET_GHG_INTENSITY } from '../computeComparison'
import { RoutesRepository } from '../../ports/routesRepository'

// In-memory fake repository
class FakeRepo implements RoutesRepository {
  rows: any[]
  constructor(rows: any[]) {
    this.rows = rows
  }
  async listAll() {
    return this.rows
  }
  async findByRouteId(routeId: string) {
    return this.rows.find((r) => r.routeId === routeId) ?? null
  }
  async setBaseline(routeId: string) {
    // not needed for this test
    const target = this.rows.find((r) => r.routeId === routeId)
    if (!target) throw new Error('not found')
    // unset others in same year
    for (const r of this.rows) if (r.year === target.year) r.isBaseline = false
    target.isBaseline = true
    return target
  }
}

describe('ComputeComparison', () => {
  it('computes percentDiff and compliance when baseline exists', async () => {
    const data = [
      { routeId: 'R1', vesselType: 'Tanker', fuelType: 'HFO', year: 2024, ghgIntensity: 100, isBaseline: true },
      { routeId: 'R2', vesselType: 'Tanker', fuelType: 'HFO', year: 2024, ghgIntensity: 90, isBaseline: false },
      { routeId: 'R3', vesselType: 'Bulk', fuelType: 'HFO', year: 2025, ghgIntensity: 80, isBaseline: false },
    ]
    const repo = new FakeRepo(data)
    const cc = new ComputeComparison(repo)
    const rows = await cc.execute()

    // For year 2024 baseline is 100, R2 percentDiff = (90/100 -1)*100 = -10
    const r2 = rows.find((r) => r.routeId === 'R2')!
    expect(r2.percentDiff).toBeCloseTo(-10)
    expect(r2.compliant).toBe(true) // improved vs baseline

    // For R1 (baseline itself) percentDiff is 0
    const r1 = rows.find((r) => r.routeId === 'R1')!
    expect(r1.percentDiff).toBeCloseTo(0)
    expect(r1.compliant).toBe(true)

    // For year 2025 no baseline -> compare to TARGET
    const r3 = rows.find((r) => r.routeId === 'R3')!
    expect(r3.baselineGhgIntensity).toBeNull()
    expect(r3.compliant).toBe(r3.ghgIntensity <= TARGET_GHG_INTENSITY)
  })
})
