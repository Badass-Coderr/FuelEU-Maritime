import { RoutesRepository } from '../ports/routesRepository'
import { Route } from '../domain/route'

export class SetBaseline {
  constructor(private repo: RoutesRepository) {}

  async execute(routeId: string): Promise<Route> {
    // Business rule: ensure route exists
    const route = await this.repo.findByRouteId(routeId)
    if (!route) throw new Error(`Route ${routeId} not found`)
    // Delegate to repository to update baseline flags
    return this.repo.setBaseline(routeId)
  }
}
