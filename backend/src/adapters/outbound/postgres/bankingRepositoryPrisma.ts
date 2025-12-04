import { PrismaClient } from '@prisma/client'
import { BankingRepository } from '../../../core/ports/bankingRepository'
import { BankRecord } from '../../../core/domain/bankRecord'

export class BankingRepositoryPrisma implements BankingRepository {
  constructor(private prisma: PrismaClient) {}

  async create(routeId: string | null, amount: number, year?: number): Promise<BankRecord> {
    const entry = await this.prisma.bankEntry.create({
      data: {
        routeId,
        year: year || new Date().getFullYear(),
        amount,
        applied: false,
        reason: routeId ? `Banking for route ${routeId}` : 'System banking',
      },
    })
    return {
      id: entry.id,
      routeId: entry.routeId || '',
      amount: entry.amount,
      year: entry.year,
      applied: entry.applied,
      createdAt: entry.createdAt.toISOString(),
    }
  }

  async apply(id: number, targetRouteId: string): Promise<BankRecord> {
    const entry = await this.prisma.bankEntry.findUnique({ where: { id } })
    if (!entry) throw new Error('Bank entry not found')
    if (entry.applied) throw new Error('Bank entry already applied')

    const updated = await this.prisma.bankEntry.update({
      where: { id },
      data: { 
        applied: true,
        reason: `Applied to route ${targetRouteId}`,
      },
    })

    return {
      id: updated.id,
      routeId: updated.routeId || '',
      amount: updated.amount,
      year: updated.year,
      applied: updated.applied,
      createdAt: updated.createdAt.toISOString(),
      appliedTo: targetRouteId,
    }
  }

  async listAll(): Promise<BankRecord[]> {
    const entries = await this.prisma.bankEntry.findMany({
      orderBy: { createdAt: 'desc' },
    })
    return entries.map((e: any) => ({
      id: e.id,
      routeId: e.routeId || '',
      amount: e.amount,
      year: e.year,
      applied: e.applied,
      createdAt: e.createdAt.toISOString(),
    }))
  }

  async findById(id: number): Promise<BankRecord | null> {
    const entry = await this.prisma.bankEntry.findUnique({ where: { id } })
    if (!entry) return null
    return {
      id: entry.id,
      routeId: entry.routeId || '',
      amount: entry.amount,
      year: entry.year,
      applied: entry.applied,
      createdAt: entry.createdAt.toISOString(),
    }
  }
}
