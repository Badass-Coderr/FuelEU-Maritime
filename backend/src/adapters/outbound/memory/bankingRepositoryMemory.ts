import { BankingRepository } from '../../../core/ports/bankingRepository'
import { BankRecord } from '../../../core/domain/bankRecord'

export class MemoryBankingRepository implements BankingRepository {
  private rows: BankRecord[] = []
  private seq = 1

  async listAll(): Promise<BankRecord[]> {
    return this.rows.slice()
  }

  async create(routeId: string | null, amount: number, year?: number): Promise<BankRecord> {
    const rec: BankRecord = {
      id: this.seq++,
      routeId: routeId ?? 'SYSTEM',
      year: year ?? new Date().getFullYear(),
      amount,
      createdAt: new Date().toISOString(),
      applied: false,
      appliedTo: null,
    }
    this.rows.push(rec)
    return rec
  }

  async findById(id: number): Promise<BankRecord | null> {
    return this.rows.find((r) => r.id === id) ?? null
  }

  async apply(bankId: number, targetRouteId: string): Promise<BankRecord> {
    const r = await this.findById(bankId)
    if (!r) throw new Error('not found')
    r.applied = true
    r.appliedTo = targetRouteId
    return r
  }
}
