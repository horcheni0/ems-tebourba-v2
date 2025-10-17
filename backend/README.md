# Factory Quality Control Backend

This is the backend for the Factory Quality Control application. It provides API endpoints for managing quality control data using MongoDB.

## Setup

### Prerequisites

- Node.js (v14 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn

### Installation

1. Clone the repository
2. Navigate to the backend directory
3. Install dependencies:

```bash
npm install
# or
yarn install
```

4. Create a `.env` file based on the `.env.example` file:

```bash
cp env.example .env
```

5. Update the `.env` file with your MongoDB connection string:

```
DATABASE_URL="mongodb://username:password@localhost:27017/quality_control?authSource=admin"
```

### Database Setup

1. Make sure MongoDB is running
2. Run the migration script:

```bash
# Windows
run_migration.bat

# Linux/Mac
npx prisma generate
node migrate.js
```

### Starting the Server

```bash
npm run start
# or
yarn start
```

The server will start on port 5000 by default (or the port specified in your `.env` file).

## API Endpoints

### Quality Documents

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/quality/documents` | Get all quality documents (with optional filters) |
| GET | `/api/quality/documents/:id` | Get a specific quality document by ID |
| POST | `/api/quality/documents` | Create a new quality document |
| PUT | `/api/quality/documents/:id` | Update a quality document |
| DELETE | `/api/quality/documents/:id` | Delete a quality document |
| GET | `/api/quality/documents/stats` | Get statistics about quality documents |

#### Filter Parameters for GET /api/quality/documents

- `startDate`: Filter documents created on or after this date (ISO format)
- `endDate`: Filter documents created on or before this date (ISO format)
- `controller`: Filter by controller name (case-insensitive, partial match)
- `line`: Filter by line number
- `cardCode`: Filter by card code (case-insensitive, partial match)
- `lot`: Filter by lot reference (case-insensitive, partial match)
- `conducteur`: Filter by conducteur name (case-insensitive, partial match)
- `fourName`: Filter by four name (case-insensitive, partial match)
- `aoiName`: Filter by AOI name (case-insensitive, partial match)
- `hasProblems`: Filter by problem status (true/false)

### Quality Control SMD (Legacy)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/quality/smd` | Get all quality control SMD records |
| GET | `/api/quality/smd/:id` | Get a specific quality control SMD record by ID |
| POST | `/api/quality/smd` | Create a new quality control SMD record |
| PUT | `/api/quality/smd/:id` | Update a quality control SMD record |
| DELETE | `/api/quality/smd/:id` | Delete a quality control SMD record |
| GET | `/api/quality/smd/stats` | Get statistics about quality control SMD records |

## Data Models

### QualityDocument

```prisma
model QualityDocument {
  id                 String         @id @default(auto()) @map("_id") @db.ObjectId
  date               DateTime       @default(now())
  controller         String
  line               String
  cardCode           String?
  lot                String?
  shift              String?
  
  // Document conformity fields
  approligne         String?
  approligneStatus   String?
  for30r             Boolean        @default(false)
  for094             Boolean        @default(false)
  
  // Conductor field
  conducteur         String?
  conducteurStatus   String?
  
  // Four fields
  fourName           String?
  fourStatus         String?
  thermalProfile     Boolean        @default(false)
  
  // AOI fields
  aoiName            String?
  aoiStatus          String?
  for252             Boolean        @default(false)
  chariotNumber      Boolean        @default(false)
  chariotPartsIdentified Boolean    @default(false)
  
  // 5S fields
  trier              Boolean        @default(false)
  nettoyer           Boolean        @default(false)
  standardiser       Boolean        @default(false)
  ranger             Boolean        @default(false)
  suivre             Boolean        @default(false)
  
  // Line problems
  hasProblems        Boolean        @default(false)
  lineProblems       String?
  problemMachines    Json?          // Store as JSON object with machine names as keys
  
  // Notes
  notes              String?
  
  createdAt          DateTime       @default(now())
  updatedAt          DateTime       @updatedAt

  @@map("quality_documents")
}
```

## Troubleshooting

### Database Connection Issues

If you're having trouble connecting to MongoDB:

1. Verify that MongoDB is running
2. Check your connection string in the `.env` file
3. Ensure that the user has the correct permissions
4. Check if the database exists (it will be created automatically if it doesn't)

### Prisma Client Generation Errors

If you encounter errors with Prisma client generation:

```bash
npx prisma generate --schema=./prisma/schema.prisma
```

### API Endpoint Issues

If the API endpoints are not working as expected:

1. Check the server logs for errors
2. Verify that the request body matches the expected format
3. Check that the MongoDB connection is working
4. Try restarting the server