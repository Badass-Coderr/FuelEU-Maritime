import { describe, it, expect } from 'vitest'
import { BankCredits } from '../bankCredits'
import { ApplyBankCredits } from '../applyBankCredits'

class FakeBankRepo {
  rows: any[] = []
  seq = 1
  async listAll() {
    return this.rows
  }
  async create(routeId: string, amount: number) {
    const rec = { id: this.seq++, routeId, amount, year: new Date().getFullYear(), createdAt: new Date().toISOString(), applied: false }
    this.rows.push(rec)
    return rec
  }
  async findById(id: number) {
    return this.rows.find((r) => r.id === id) ?? null
  }
  async apply(bankId: number, targetRouteId: string) {
    const r = await this.findById(bankId)
    if (!r) throw new Error('not found')
    r.applied = true
    r.appliedTo = targetRouteId
    return r
  }
}

describe('Banking use-cases', () => {
  it('creates bank records', async () => {
    const repo = new FakeBankRepo()
    const bc = new BankCredits(repo as any)
    const rec = await bc.execute('R1', 123)
    expect(rec.id).toBeDefined()
    expect(rec.routeId).toBe('R1')
    expect(rec.amount).toBe(123)
  })

  it('applies bank records', async () => {
    const repo = new FakeBankRepo()
    const bc = new BankCredits(repo as any)
    const ap = new ApplyBankCredits(repo as any)
    const r = await bc.execute('R2', 50)
    const applied = await ap.execute(r.id, 'R3')
    expect(applied.applied).toBe(true)
    expect(applied.appliedTo).toBe('R3')
  })
})
