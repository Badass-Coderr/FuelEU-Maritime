export type PoolMember = {
  routeId: string
  cb_before: number
  cb_after: number
}

export type Pool = {
  id: number | string
  year: number
  members: PoolMember[]
  poolSum: number
}

export interface PoolingRepository {
  create(pool: Omit<Pool, 'id'>): Promise<Pool>
  listAll(): Promise<Pool[]>
  findById(id: string | number): Promise<Pool | null>
}
