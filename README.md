# FuelEU Maritime Compliance Platform

A full-stack TypeScript application for managing shipping route compliance with FuelEU Maritime regulations (EU Regulation 2023/1805). This platform implements **Article 20 (Banking)** and **Article 21 (Pooling)** compliance mechanisms with a hexagonal architecture pattern.

## 🎯 Features

- **Routes Management**: View all shipping routes with vessel details, fuel consumption, and GHG intensity
- **Baseline Selection**: Set yearly baseline routes for compliance comparison
- **Compliance Comparison**: Compare actual vs. target GHG intensity (89.3368 gCO₂e/MJ for 2025)
- **Banking (Article 20)**: Bank surplus compliance balance and apply it to deficit years
- **Pooling (Article 21)**: Create compliance pools to redistribute surplus among ships
- **Validation**: Comprehensive validation rules preventing invalid operations

## 🏗️ Architecture

### Hexagonal Architecture (Ports & Adapters)

```
backend/src/
├── core/                      # Business logic (framework-independent)
│   ├── domain/                # Domain entities (Route, BankRecord)
│   ├── application/           # Use cases (GetRoutes, SetBaseline, etc.)
│   └── ports/                 # Interfaces (Repository contracts)
├── adapters/
│   ├── inbound/               # HTTP controllers (Express)
│   │   └── http/
│   └── outbound/              # Persistence adapters
│       ├── postgres/          # Prisma repositories
│       └── memory/            # In-memory repositories
└── app.ts                     # Application factory (DI)

frontend/src/
├── adapters/
│   ├── ui/                    # React components
│   └── infrastructure/        # API client
└── App.tsx                    # Main application
```

**Benefits**:
- Core business logic independent of frameworks
- Easy testing with fake repositories
- Flexible persistence (can swap Prisma ↔ in-memory)
- Clear separation of concerns

### Tech Stack

**Frontend**:
- React 18.2 + TypeScript 5.0
- Vite 5.0 (build tool)
- TailwindCSS 3.4 (styling)
- Fetch API (HTTP client)

**Backend**:
- Node.js + Express 4.18
- TypeScript 5.0
- Prisma 5.0 (ORM)
- PostgreSQL 15 (Docker)
- Vitest 1.0 (testing)

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ and npm
- Docker & Docker Compose
- Git

### Installation

1. **Clone the repository**:
```bash
git clone <repository-url>
cd Varuna_Assignment
```

2. **Install dependencies**:
```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

3. **Start PostgreSQL**:
```bash
# From repository root
docker-compose up -d
```

4. **Run database migrations**:
```bash
cd backend
npx prisma migrate dev
```

5. **Seed the database**:
```bash
npm run seed
```

### Running the Application

**Terminal 1 - Backend**:
```bash
cd backend
npm run dev
# Server runs on http://localhost:4000
```

**Terminal 2 - Frontend**:
```bash
cd frontend
npm run dev
# UI runs on http://localhost:5173
```

**Terminal 3 - Database** (optional):
```bash
cd backend
npx prisma studio
# GUI runs on http://localhost:5555
```

## 🧪 Testing

### Backend Tests

```bash
cd backend

# Run all tests
npm test

# Run with coverage
npm run test:coverage

# Run specific test file
npx vitest run src/__tests__/routes.integration.test.ts
```

**Test Coverage**:
- ✅ 6 unit tests (use cases: ComputeComparison, SetBaseline, Banking)
- ✅ 3 integration tests (HTTP endpoints with Supertest)
- Total: 9 passing tests

### Linting

```bash
cd backend
npm run lint
```

## 📡 API Endpoints

### Routes

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/routes` | List all routes |
| POST | `/routes/:id/baseline` | Set a route as baseline for its year |
| GET | `/routes/comparison` | Get compliance comparison (actual vs. target) |

### Banking (Article 20)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/compliance/cb` | Get KPIs: cb_before, applied, cb_after |
| POST | `/banking/bank` | Bank surplus compliance balance |
| POST | `/banking/apply` | Apply banked credits to current deficit |
| GET | `/banking` | Get all bank entries (legacy) |

### Pooling (Article 21)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/compliance/adjusted-cb` | Get adjusted CB per ship/year after pooling |
| POST | `/pools` | Create compliance pool with selected members |

## 💡 Usage Examples

### 1. Set Baseline Route

**Request**:
```bash
curl -X POST http://localhost:4000/routes/1/baseline
```

**Response**:
```json
{
  "id": 1,
  "vesselName": "SS Atlantic",
  "vesselType": "Container",
  "fuelType": "HFO",
  "fuelConsumption": 1500,
  "ghgIntensity": 91.5,
  "year": 2025,
  "isBaseline": true
}
```

### 2. Get Compliance Comparison

**Request**:
```bash
curl http://localhost:4000/routes/comparison
```

**Response**:
```json
[
  {
    "id": 1,
    "vesselName": "SS Atlantic",
    "vesselType": "Container",
    "fuelType": "HFO",
    "fuelConsumption": 1500,
    "ghgIntensity": 91.5,
    "year": 2025,
    "isBaseline": true,
    "targetGHGIntensity": 89.3368,
    "percentDiff": 2.42,
    "compliant": false
  },
  {
    "id": 2,
    "vesselName": "MV Pacific",
    "vesselType": "Tanker",
    "fuelType": "LNG",
    "fuelConsumption": 1200,
    "ghgIntensity": 85.0,
    "year": 2025,
    "isBaseline": false,
    "targetGHGIntensity": 89.3368,
    "percentDiff": -4.85,
    "compliant": true
  }
]
```

### 3. Get Banking KPIs

**Request**:
```bash
curl http://localhost:4000/compliance/cb
```

**Response**:
```json
{
  "cb_before": 150.5,
  "applied": 50.0,
  "cb_after": 100.5
}
```

### 4. Bank Surplus Credits

**Request**:
```bash
curl -X POST http://localhost:4000/banking/bank \
  -H "Content-Type: application/json" \
  -d '{
    "year": 2025,
    "amount": 75.5,
    "reason": "Surplus from LNG usage"
  }'
```

**Response**:
```json
{
  "id": 1,
  "year": 2025,
  "amountBanked": 75.5,
  "amountApplied": 0,
  "reason": "Surplus from LNG usage",
  "createdAt": "2025-12-05T10:30:00.000Z"
}
```

### 5. Create Compliance Pool

**Request**:
```bash
curl -X POST http://localhost:4000/pools \
  -H "Content-Type: application/json" \
  -d '{
    "memberIds": [1, 2, 3],
    "year": 2025
  }'
```

**Response**:
```json
{
  "poolId": "pool-123",
  "year": 2025,
  "members": [
    {
      "routeId": 1,
      "vesselName": "SS Atlantic",
      "cb_before": -50.0,
      "contribution": 30.0,
      "cb_after": -20.0
    },
    {
      "routeId": 2,
      "vesselName": "MV Pacific",
      "cb_before": 100.0,
      "contribution": -30.0,
      "cb_after": 70.0
    }
  ],
  "poolSum": 50.0
}
```

## 🎨 UI Screenshots

### Routes Tab
- View all shipping routes in a table
- Select baseline route per year using radio buttons
- Displays: vessel name/type, fuel type/consumption, GHG intensity, year

### Compare Tab
- Comparison table showing actual vs. target GHG intensity
- **Percent Difference**: Calculated as `((actual - target) / target) × 100`
- **Compliance Status**: Green checkmark (✓) if compliant, red X (✗) if not
- **Inline Bar Visualization**: Visual representation of percent difference
- Baseline routes highlighted in yellow

### Banking Tab
- **KPIs Display**: Shows cb_before, applied credits, cb_after
- **Bank Credits**: Input amount and reason to bank surplus
- **Apply Credits**: Apply banked credits to current deficit
- **Validation**: Disables banking when CB ≤ 0 (no surplus to bank)

### Pooling Tab
- **Member Selection**: Checkboxes to select ships for pool
- **Preview**: Shows before/after CB for each member
- **Pool Sum Indicator**: Red if negative, green if valid
- **Validation**: Disables pool creation when:
  - Pool sum < 0
  - Any deficit worsens
  - Any surplus goes negative

## 📐 Key Formulas

### Compliance Balance (CB)
```
CB = (targetGHG - actualGHG) × fuelConsumption
```
Where:
- `targetGHG = 89.3368` gCO₂e/MJ (2% below 2025 reference of 91.16)
- `actualGHG` = route's measured GHG intensity
- `fuelConsumption` = tons of fuel consumed

**Note**: Full formula should multiply by 41,000 MJ/t (energy scope) - marked for enhancement.

### Percent Difference
```
percentDiff = ((actualGHG - targetGHG) / targetGHG) × 100
```

Positive = non-compliant (exceeds target)  
Negative = compliant (below target)

### Greedy Allocation (Pooling)
1. Calculate CB for each pool member
2. Separate into surpluses (CB > 0) and deficits (CB < 0)
3. Sort surpluses descending, deficits ascending
4. Iteratively transfer surplus to deficits until depleted or all deficits covered
5. Validate: pool sum ≥ 0, no deficit worsens, no surplus goes negative

## 🗂️ Database Schema

### Routes Table (Prisma)
```prisma
model Route {
  id               Int     @id @default(autoincrement())
  vesselName       String
  vesselType       String
  fuelType         String
  fuelConsumption  Float
  ghgIntensity     Float
  year             Int
  isBaseline       Boolean @default(false)
}
```

### Banking & Pooling
Currently using **in-memory repositories** for rapid prototyping.

**Future Enhancement**: Migrate to Prisma tables:
- `bank_entries`: Store banking transactions
- `pools`: Store pool metadata
- `pool_members`: Store pool member contributions

## 🔍 Design Decisions

### 1. Why Hexagonal Architecture?
- **Testability**: Core logic tested without database or HTTP
- **Flexibility**: Easy to swap persistence (in-memory → Prisma)
- **Maintainability**: Clear boundaries between business logic and infrastructure

### 2. Why In-Memory Banking/Pooling?
- **Rapid Prototyping**: Implement business logic first, persistence later
- **Simple Testing**: No database setup required for tests
- **Migration Path**: Can add Prisma tables without changing use cases

### 3. Why Greedy Allocation?
- **Simplicity**: Easy to understand and verify
- **Efficiency**: O(n log n) time complexity
- **Correctness**: Satisfies all FuelEU validation rules

## 🐛 Known Issues & Future Work

### Enhancements Needed
- [ ] **Energy Scope Formula**: Multiply by 41,000 MJ/t in CB calculations
- [ ] **Routes Filters**: Add vesselType, fuelType, year filters to Routes tab
- [ ] **Prisma Persistence**: Migrate banking/pooling from in-memory to database
- [ ] **Chart Library**: Replace inline bars with proper chart library (Recharts)
- [ ] **ESLint Fix**: Install eslint-plugin-react at repo root
- [ ] **More Tests**: Add unit tests for CreatePool edge cases

### Current Limitations
- Banking and pooling data lost on server restart (in-memory)
- No authentication or authorization
- No audit trail for banking/pooling operations
- Limited error messages in UI

## 📚 Documentation

- **AGENT_WORKFLOW.md**: AI-assisted development process, prompts, and observations
- **REFLECTION.md**: 1-page essay on AI learnings and efficiency gains
- **README.md**: This file - setup, architecture, API reference

## 🤝 Contributing

This is an assignment project. For improvements or suggestions:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 📄 License

This project is for educational purposes as part of the FuelEU Maritime compliance assignment.

## 👤 Author

Developed using AI-assisted development with GitHub Copilot as part of the Varuna Solutions assignment.

---

**Project Status**: ✅ Functional MVP | 🔨 Enhancements in progress  
**Last Updated**: December 5, 2025
