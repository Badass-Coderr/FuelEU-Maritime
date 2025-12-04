import { describe, it, expect } from 'vitest'
import { SetBaseline } from '../setBaseline'
import { RoutesRepository } from '../../ports/routesRepository'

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
    const target = this.rows.find((r) => r.routeId === routeId)
    if (!target) throw new Error('not found')
    // unset existing baseline(s) for same year
    for (const r of this.rows) if (r.year === target.year) r.isBaseline = false
    target.isBaseline = true
    return target
  }
}

describe('SetBaseline', () => {
  it('throws when route missing', async () => {
    const repo = new FakeRepo([])
    const sb = new SetBaseline(repo)
    await expect(sb.execute('MISSING' as any)).rejects.toThrow()
  })

  it('sets baseline and unsets others in same year', async () => {
    const data = [
      { routeId: 'A', year: 2023, isBaseline: true },
      { routeId: 'B', year: 2023, isBaseline: false },
      { routeId: 'C', year: 2024, isBaseline: false },
    ]
    const repo = new FakeRepo(data)
    const sb = new SetBaseline(repo)
    const updated = await sb.execute('B')
    expect(updated.routeId).toBe('B')
    // only B should be baseline for 2023
    expect(data.find((r) => r.routeId === 'A')!.isBaseline).toBe(false)
    expect(data.find((r) => r.routeId === 'B')!.isBaseline).toBe(true)
    // C (other year) unchanged
    expect(data.find((r) => r.routeId === 'C')!.isBaseline).toBe(false)
  })
})
