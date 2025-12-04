import { Router } from 'express'
import { CreatePool } from '../../../core/application/createPool'
import { GetRoutes } from '../../../core/application/getRoutes'

export function createPoolingController(createPool: CreatePool, getRoutes: GetRoutes) {
  const router = Router()

  router.get('/compliance/adjusted-cb', async (req, res) => {
    try {
      const year = req.query.year ? Number(req.query.year) : new Date().getFullYear()
      const routes = await getRoutes.execute()
      const rows = routes.filter((r: any) => r.year === year).map((r: any) => ({ routeId: r.routeId, cb_before: r.ghgIntensity != null ? (/* TARGET imported dynamically */ 0) : 0, ghgIntensity: r.ghgIntensity, fuelConsumption: r.fuelConsumption }))
      // compute with TARGET and energy content factor
      const { TARGET_GHG_INTENSITY, ENERGY_CONTENT_PER_TON } = await import('../../../core/application/computeComparison')
      const adjusted = rows.map((r: any) => ({ routeId: r.routeId, cb_before: (TARGET_GHG_INTENSITY - r.ghgIntensity) * (r.fuelConsumption || 1) * ENERGY_CONTENT_PER_TON }))
      res.json(adjusted)
    } catch (err: any) {
      res.status(500).json({ error: err.message })
    }
  })

  router.post('/pools', async (req, res) => {
    try {
      const { year, members } = req.body
      const pool = await createPool.execute({ year: Number(year || new Date().getFullYear()), members })
      res.json(pool)
    } catch (err: any) {
      res.status(400).json({ error: err.message })
    }
  })

  return router
}
