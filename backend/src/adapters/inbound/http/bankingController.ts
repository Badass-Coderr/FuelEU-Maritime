import { Router } from 'express'
import { BankCredits } from '../../../core/application/bankCredits'
import { ApplyBankCredits } from '../../../core/application/applyBankCredits'

import { GetRoutes } from '../../../core/application/getRoutes'

export function createBankingController(bankCredits: BankCredits, applyBankCredits: ApplyBankCredits, getRoutes: GetRoutes) {
  const router = Router()

  router.get('/banking', async (_req, res) => {
    try {
      // For simplicity, expose banking repo via bankCredits instance (not ideal but okay for small demo)
      // Access repo via (bankCredits as any).repo.listAll()
      const rows = await (bankCredits as any).repo.listAll()
      res.json(rows)
    } catch (err: any) {
      res.status(500).json({ error: err.message })
    }
  })

  // legacy endpoint: create bank record for a route (keeps backward compatibility)
  router.post('/banking', async (req, res) => {
    const { routeId, amount } = req.body
    try {
      const created = await bankCredits.execute(routeId, Number(amount))
      res.json(created)
    } catch (err: any) {
      res.status(400).json({ error: err.message })
    }
  })

  // New endpoint per spec: bank positive CB for a year
  router.post('/banking/bank', async (req, res) => {
    const { year, amount, routeId } = req.body
    try {
      // create a system-level bank record when routeId is not supplied
      const repo = (bankCredits as any).repo
      const created = await repo.create(routeId ?? null, Number(amount), year ? Number(year) : undefined)
      res.json(created)
    } catch (err: any) {
      res.status(400).json({ error: err.message })
    }
  })

  // apply via specific bank id (legacy)
  router.post('/banking/:bankId/apply', async (req, res) => {
    const { bankId } = req.params
    const { targetRouteId } = req.body
    try {
      const updated = await applyBankCredits.execute(Number(bankId), targetRouteId)
      res.json(updated)
    } catch (err: any) {
      res.status(400).json({ error: err.message })
    }
  })

  // New endpoint per spec: apply banked surplus to a deficit
  router.post('/banking/apply', async (req, res) => {
    const { bankId, targetRouteId } = req.body
    try {
      const updated = await applyBankCredits.execute(Number(bankId), targetRouteId)
      res.json(updated)
    } catch (err: any) {
      res.status(400).json({ error: err.message })
    }
  })

  // GET /compliance/cb?year=YYYY — compute KPIs: cb_before, applied, cb_after
  router.get('/compliance/cb', async (req, res) => {
    try {
      const year = req.query.year ? Number(req.query.year) : new Date().getFullYear()
      // compute cb_before from routes in the year
      const routes = await getRoutes.execute()
      const routesForYear = routes.filter((r: any) => r.year === year)
      // cb_before: sum of (TARGET - ghgIntensity) * fuelConsumption * 41,000 MJ/t
      const { TARGET_GHG_INTENSITY, ENERGY_CONTENT_PER_TON } = await import('../../../core/application/computeComparison')
      const cb_before = routesForYear.reduce((sum: number, r: any) => sum + (TARGET_GHG_INTENSITY - r.ghgIntensity) * (r.fuelConsumption || 1) * ENERGY_CONTENT_PER_TON, 0)

      const repo = (bankCredits as any).repo
      const banks: any[] = await repo.listAll()
      const banksForYear = banks.filter((b) => b.year === year)
      const applied = banksForYear.filter((b) => b.applied).reduce((s, b) => s + (b.amount || 0), 0)
      const totalBanked = banksForYear.reduce((s, b) => s + (b.amount || 0), 0)
      const cb_after = cb_before + totalBanked - applied

      res.json({ cb_before, applied, cb_after })
    } catch (err: any) {
      res.status(500).json({ error: err.message })
    }
  })

  return router
}
