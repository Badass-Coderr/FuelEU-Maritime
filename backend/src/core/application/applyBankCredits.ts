import { BankingRepository } from '../ports/bankingRepository'

export class ApplyBankCredits {
  constructor(private repo: BankingRepository) {}

  async execute(bankId: number, targetRouteId: string) {
    const bank = await this.repo.findById(bankId)
    if (!bank) throw new Error(`Bank record ${bankId} not found`)
    if (bank.applied) throw new Error(`Bank record ${bankId} already applied`)
    return this.repo.apply(bankId, targetRouteId)
  }
}
