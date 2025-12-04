import { Router } from 'express'
import { GetRoutes } from '../../../core/application/getRoutes'
import { SetBaseline } from '../../../core/application/setBaseline'

export function createRoutesController(getRoutes: GetRoutes, setBaseline: SetBaseline) {
  const router = Router()

  router.get('/routes', async (_req, res) => {
    try {
      const rows = await getRoutes.execute()
      res.json(rows)
    } catch (err: any) {
      res.status(500).json({ error: err.message })
    }
  })

  router.post('/routes/:routeId/baseline', async (req, res) => {
    const { routeId } = req.params
    try {
      const updated = await setBaseline.execute(routeId)
      res.json(updated)
    } catch (err: any) {
      res.status(400).json({ error: err.message })
    }
  })

  return router
}
