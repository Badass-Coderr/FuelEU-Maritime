import express from 'express'
import { RoutesRepository } from './core/ports/routesRepository'
import { PrismaRoutesRepository } from './adapters/outbound/postgres/routesRepositoryPrisma'
import { GetRoutes } from './core/application/getRoutes'
import { SetBaseline } from './core/application/setBaseline'
import { createRoutesController } from './adapters/inbound/http/routesController'

export function createApp(repo: RoutesRepository) {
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

  return app
}

// helper to create app backed by Prisma (runtime)
export function createPrismaBackedApp(prismaClient: any) {
  const repo = new PrismaRoutesRepository(prismaClient)
  return createApp(repo)
}
