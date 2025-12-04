import { RoutesRepository } from '../ports/routesRepository'
import { Route } from '../domain/route'

export class GetRoutes {
  constructor(private repo: RoutesRepository) {}

  async execute(): Promise<Route[]> {
    return this.repo.listAll()
  }
}
