export type BankRecord = {
  id: number
  routeId: string
  year: number
  amount: number // simple numeric credit amount
  createdAt: string
  applied?: boolean
  appliedTo?: string | null
}
