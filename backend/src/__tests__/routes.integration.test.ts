import request from 'supertest'
import { describe, it, expect } from 'vitest'
import { createApp } from '../app'

describe('routes HTTP endpoints (integration)', () => {
  const fakeRows = [
    { id: 1, routeId: 'R1', vesselType: 'Tanker', fuelType: 'HFO', year: 2023, ghgIntensity: 100, fuelConsumption: 1000, distance: 100, totalEmissions: 100000, isBaseline: true },
    { id: 2, routeId: 'R2', vesselType: 'Tanker', fuelType: 'HFO', year: 2023, ghgIntensity: 90, fuelConsumption: 800, distance: 90, totalEmissions: 72000, isBaseline: false },
  ]

  const fakeRepo = {
    listAll: async () => fakeRows,
    findByRouteId: async (routeId: string) => fakeRows.find((r) => r.routeId === routeId) ?? null,
    setBaseline: async (routeId: string) => {
      const target = fakeRows.find((r) => r.routeId === routeId)
      if (!target) throw new Error('not found')
      for (const r of fakeRows) if (r.year === target.year) r.isBaseline = false
      target.isBaseline = true
      return target
    },
  }

  const app = createApp(fakeRepo as any)

  it('GET /routes returns list', async () => {
    const res = await request(app).get('/routes').expect(200)
    expect(Array.isArray(res.body)).toBe(true)
    expect(res.body.length).toBe(2)
    expect(res.body[0].routeId).toBe('R1')
  })

  it('POST /routes/:routeId/baseline sets baseline and returns updated route', async () => {
    const res = await request(app).post('/routes/R2/baseline').expect(200)
    expect(res.body.routeId).toBe('R2')
    // ensure R2 is baseline now in our fake data
    expect(fakeRows.find((r) => r.routeId === 'R2')!.isBaseline).toBe(true)
    expect(fakeRows.find((r) => r.routeId === 'R1')!.isBaseline).toBe(false)
  })

  it('GET /routes/comparison returns computed rows', async () => {
    const res = await request(app).get('/routes/comparison').expect(200)
    expect(Array.isArray(res.body)).toBe(true)
    const r = res.body.find((x: any) => x.routeId === 'R2')
    expect(r).toBeDefined()
    expect(typeof r.percentDiff).toBe('number')
  })
})
