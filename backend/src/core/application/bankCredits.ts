import { BankingRepository } from '../ports/bankingRepository'

export class BankCredits {
  constructor(private repo: BankingRepository) {}

  async execute(routeId: string, amount: number) {
    if (!routeId) throw new Error('routeId required')
    if (typeof amount !== 'number' || amount <= 0) throw new Error('amount must be positive number')
    return this.repo.create(routeId, amount)
  }
}
