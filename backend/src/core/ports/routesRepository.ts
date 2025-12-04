import { Route } from '../domain/route'

export interface RoutesRepository {
  listAll(): Promise<Route[]>
  findByRouteId(routeId: string): Promise<Route | null>
  setBaseline(routeId: string): Promise<Route>
}
