import { PoolingRepository } from '../ports/poolingRepository'
import { RoutesRepository } from '../ports/routesRepository'
import { TARGET_GHG_INTENSITY, ENERGY_CONTENT_PER_TON } from './computeComparison'

type CreatePoolInput = {
  year: number
  members: string[] // routeIds
}

export class CreatePool {
  constructor(private poolingRepo: PoolingRepository, private routesRepo: RoutesRepository) {}

  async execute(input: CreatePoolInput) {
    const { year, members } = input
    // get routes for year
    const routes = await this.routesRepo.listAll()
    const routesForYear = routes.filter((r) => r.year === year && members.includes(r.routeId))
    if (routesForYear.length !== members.length) throw new Error('one or more routeIds not found for year')

    // compute cb_before per ship: (TARGET - ghgIntensity) * fuelConsumption * 41,000 MJ/t
    const memberRows = routesForYear.map((r) => ({ routeId: r.routeId, cb_before: (TARGET_GHG_INTENSITY - r.ghgIntensity) * (r.fuelConsumption || 1) * ENERGY_CONTENT_PER_TON }))

    const poolSum = memberRows.reduce((s, m) => s + m.cb_before, 0)
    if (poolSum < 0) throw new Error('Pool sum must be non-negative')

    // Distribute surpluses to deficits
    const membersWith = memberRows.map((m) => ({ ...m, cb_after: m.cb_before }))
    const surpluses = membersWith.filter((m) => m.cb_before > 0).map((m) => ({ ...m }))
    const deficits = membersWith.filter((m) => m.cb_before < 0).map((m) => ({ ...m }))

    // allocate
    for (const deficit of deficits) {
      let need = -deficit.cb_after
      for (const surplus of surpluses) {
        if (need <= 0) break
        const give = Math.min(surplus.cb_after, need)
        if (give <= 0) continue
        surplus.cb_after -= give
        deficit.cb_after += give
        need -= give
      }
      if (need > 1e-6) {
        // couldn't cover deficit — should not happen when poolSum >=0
        throw new Error('Insufficient surplus to cover deficits')
      }
    }

    // assemble final members preserving original order
    const membersFinal = membersWith.map((m) => {
      const s = surpluses.find((x) => x.routeId === m.routeId)
      const d = deficits.find((x) => x.routeId === m.routeId)
      return { routeId: m.routeId, cb_before: m.cb_before, cb_after: s ? s.cb_after : d ? d.cb_after : m.cb_after }
    })

    // Validation rules
    for (const m of membersFinal) {
      // deficit ship cannot exit worse (cb_after >= cb_before)
      if (m.cb_after < m.cb_before - 1e-9) throw new Error('Deficit ship worsened')
      // surplus ship cannot exit negative
      if (m.cb_before > 0 && m.cb_after < -1e-9) throw new Error('Surplus ship exited negative')
    }

    const pool = { year, members: membersFinal, poolSum }
    return this.poolingRepo.create(pool)
  }
}
