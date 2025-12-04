import { PoolingRepository, Pool } from '../../../core/ports/poolingRepository'

export class MemoryPoolingRepository implements PoolingRepository {
  private rows: Pool[] = []
  private seq = 1

  async create(pool: Omit<Pool, 'id'>): Promise<Pool> {
    const p: Pool = { id: this.seq++, ...pool }
    this.rows.push(p)
    return p
  }

  async listAll(): Promise<Pool[]> {
    return this.rows.slice()
  }

  async findById(id: string | number): Promise<Pool | null> {
    return this.rows.find((p) => p.id === id) || null
  }
}
