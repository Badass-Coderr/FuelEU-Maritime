import { RoutesRepository } from '../../../core/ports/routesRepository'
import { Route } from '../../../core/domain/route'

// Import the generated Prisma client via default import to avoid editor mismatch
import pkg from '@prisma/client'
type PrismaClientType = any

export class PrismaRoutesRepository implements RoutesRepository {
  constructor(private prisma: PrismaClientType) {}

  async listAll(): Promise<Route[]> {
    const rows: any[] = await this.prisma.route.findMany({ orderBy: { id: 'asc' } })
    return rows.map((r: any) => mapRow(r))
  }

  async findByRouteId(routeId: string): Promise<Route | null> {
    const r: any = await this.prisma.route.findUnique({ where: { routeId } })
    return r ? mapRow(r) : null
  }

  async setBaseline(routeId: string): Promise<Route> {
    // Find the route to get its year
    const target: any = await this.prisma.route.findUnique({ where: { routeId } })
    if (!target) throw new Error(`Route ${routeId} not found`)
    const targetYear = target.year
    // Unset existing baseline(s) for the same year only
    await this.prisma.route.updateMany({ where: { isBaseline: true, year: targetYear }, data: { isBaseline: false } })
    // Set new baseline for the route
    const updated: any = await this.prisma.route.update({ where: { routeId }, data: { isBaseline: true } })
    return mapRow(updated)
  }
}

function mapRow(r: any): Route {
  return {
    id: r.id,
    routeId: r.routeId,
    vesselType: r.vesselType,
    fuelType: r.fuelType,
    year: r.year,
    ghgIntensity: r.ghgIntensity,
    fuelConsumption: r.fuelConsumption,
    distance: r.distance,
    totalEmissions: r.totalEmissions,
    isBaseline: r.isBaseline,
  }
}
