import { BankRecord } from '../domain/bankRecord'

export interface BankingRepository {
  listAll(): Promise<BankRecord[]>
  // routeId optional (system-level bank), year optional (defaults to current year)
  create(routeId: string | null, amount: number, year?: number): Promise<BankRecord>
  findById(id: number): Promise<BankRecord | null>
  apply(bankId: number, targetRouteId: string): Promise<BankRecord>
}
