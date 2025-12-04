import { PrismaClient } from '@prisma/client'
import { PoolingRepository, Pool, PoolMember } from '../../../core/ports/poolingRepository'

export class PoolingRepositoryPrisma implements PoolingRepository {
  constructor(private prisma: PrismaClient) {}

  async create(pool: { year: number; members: PoolMember[]; poolSum: number }): Promise<Pool> {
    const poolId = `pool-${Date.now()}-${Math.random().toString(36).substring(7)}`
    
    const created = await this.prisma.pool.create({
      data: {
        poolId,
        year: pool.year,
        poolSum: pool.poolSum,
        members: {
          create: pool.members.map((m) => ({
            routeId: m.routeId,
            cb_before: m.cb_before,
            cb_after: m.cb_after,
          })),
        },
      },
      include: {
        members: true,
      },
    })

    return {
      id: poolId,
      year: created.year,
      members: created.members.map((m) => ({
        routeId: m.routeId,
        cb_before: m.cb_before,
        cb_after: m.cb_after,
      })),
      poolSum: created.poolSum,
    }
  }

  async listAll(): Promise<Pool[]> {
    const pools = await this.prisma.pool.findMany({
      include: {
        members: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    })

    return pools.map((p: any) => ({
      id: p.poolId,
      year: p.year,
      members: p.members.map((m: any) => ({
        routeId: m.routeId,
        cb_before: m.cb_before,
        cb_after: m.cb_after,
      })),
      poolSum: p.poolSum,
    }))
  }

  async findById(id: string): Promise<Pool | null> {
    const pool = await this.prisma.pool.findUnique({
      where: { poolId: id },
      include: {
        members: true,
      },
    })

    if (!pool) return null

    return {
      id: pool.poolId,
      year: pool.year,
      members: pool.members.map((m: any) => ({
        routeId: m.routeId,
        cb_before: m.cb_before,
        cb_after: m.cb_after,
      })),
      poolSum: pool.poolSum,
    }
  }
}
