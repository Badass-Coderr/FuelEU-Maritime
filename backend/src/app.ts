import express from 'express'
import { RoutesRepository } from './core/ports/routesRepository'
import { PrismaRoutesRepository } from './adapters/outbound/postgres/routesRepositoryPrisma'
import { GetRoutes } from './core/application/getRoutes'
import { SetBaseline } from './core/application/setBaseline'
import { createRoutesController } from './adapters/inbound/http/routesController'
import { BankingRepository } from './core/ports/bankingRepository'
import { MemoryBankingRepository } from './adapters/outbound/memory/bankingRepositoryMemory'
import { BankCredits } from './core/application/bankCredits'
import { ApplyBankCredits } from './core/application/applyBankCredits'
import { createBankingController } from './adapters/inbound/http/bankingController'
import { CreatePool } from './core/application/createPool'
import { MemoryPoolingRepository } from './adapters/outbound/memory/poolingRepositoryMemory'
import { createPoolingController } from './adapters/inbound/http/poolingController'

export function createApp(repo: RoutesRepository, bankingRepo?: BankingRepository) {
  const app = express()
  app.use(express.json())
  // Simple CORS for dev
  app.use((req, res, next) => {
    res.setHeader('Access-Control-Allow-Origin', '*')
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
    if (req.method === 'OPTIONS') {
      res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS')
      return res.sendStatus(200)
    }
    next()
  })

  app.get('/health', (_req, res) => res.json({ ok: true }))

  const getRoutes = new GetRoutes(repo)
  const setBaseline = new SetBaseline(repo)
  const routesController = createRoutesController(getRoutes, setBaseline)
  app.use('/', routesController)

  const bankRepo = bankingRepo ?? new MemoryBankingRepository()
  const bankCredits = new BankCredits(bankRepo)
  // expose repo on use-case for controller convenience (small demo)
  ;(bankCredits as any).repo = bankRepo
  const applyBank = new ApplyBankCredits(bankRepo)
  ;(applyBank as any).repo = bankRepo
  const bankingController = createBankingController(bankCredits, applyBank, getRoutes)
  app.use('/', bankingController)

  const poolingRepo = new MemoryPoolingRepository()
  const createPool = new CreatePool(poolingRepo, repo)
  const poolingController = createPoolingController(createPool, getRoutes)
  app.use('/', poolingController)

  return app
}

// helper to create app backed by Prisma (runtime)
export function createPrismaBackedApp(prismaClient: any) {
  const repo = new PrismaRoutesRepository(prismaClient)
  return createApp(repo)
}
