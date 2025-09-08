# IFSC Service API

A professional NestJS-based service that provides IFSC code details via REST API with intelligent caching and smart data retrieval.

## Features

- **IFSC Code Lookup**: API endpoint that accepts IFSC code and returns bank details
- **Smart Data Retrieval**: Configurable data freshness check (X days)
- **External API Integration**: Fetches data from Razorpay IFSC API
- **Database Storage**: Stores and manages IFSC data in MongoDB
- **Redis Caching**: Short TTL caching to reduce response times
- **Extensible Architecture**: Support for multiple external API providers
- **Data Freshness Management**: Returns from database if updated within X days, otherwise fetches fresh data

## Tech Stack

- **Backend**: Node.js, TypeScript, NestJS
- **Database**: MongoDB
- **ODM**: Mongoose
- **Cache**: Redis

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd ifsc-assign
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

4. Configure your `.env` file:
```env
NODE_ENV=development
PORT=3000

MONGODB_URI=mongodb://localhost:27017/ifsc-service
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=

CACHE_TTL=300
DATA_REFRESH_DAYS=7

RAZORPAY_API_BASE_URL=https://ifsc.razorpay.com
```

## Prerequisites

- Node.js (v18 or higher)
- MongoDB (v4.4 or higher)
- Redis (v6 or higher)

## Database Setup

### Initial Setup

1. Ensure MongoDB and Redis are running
2. Install dependencies: `npm install`
3. The application will automatically fetch and store IFSC data as needed

## Running the Application

### Development
```bash
npm run start:dev
```

### Production
```bash
npm run build
npm run start:prod
```

The API will be available at `http://localhost:3000`

## API Documentation

Interactive API documentation is available at `http://localhost:3000/api` when the service is running.

## API Endpoints

### Core Endpoint

#### Get IFSC Details
```http
GET /ifsc/{ifscCode}
```
Accepts an IFSC code and returns its details. Implements smart data retrieval:
- Returns from database if data exists and was updated within the last X days (configurable)
- Fetches fresh data from Razorpay API if data is outdated or missing
- Updates database with fresh data
- Caches response in Redis for improved performance

**Example:**
```http
GET /ifsc/HDFC0CAGSBK
```

**Response:**
```json
{
  "ifsc": "HDFC0CAGSBK",
  "bank": "HDFC BANK",
  "branch": "HDFC BANK LTD-CANARA GARDEN", 
  "address": "KARNATAKA GUNJ, DHARWAD, KARNATAKA - 580001",
  "contact": "1800-270-3333",
  "city": "DHARWAD",
  "rtgs": true,
  "neft": true,
  "imps": true,
  "upi": true,
  "micr": "580002007",
  "state": "KARNATAKA",
  "district": "DHARWAD",
  "lastUpdated": "2025-09-08T10:30:00.000Z",
  "source": "cache"
}
```

**Data Sources:**
- `source: "cache"` - Returned from Redis cache
- `source: "database"` - Returned from MongoDB (fresh data)  
- `source: "api"` - Fetched from external API and stored

## Smart Data Retrieval Architecture

The service implements intelligent three-tier data retrieval as per requirements:

### Data Flow

1. **Cache Layer (Redis)**: First checks Redis cache for immediate response
2. **Database Layer (MongoDB)**: Checks if IFSC details exist and were updated within last X days (configurable)
3. **External API Layer**: If data is outdated/missing, fetches from Razorpay IFSC API

### Smart Data Management

- **Configurable Freshness**: Data is considered fresh for X days (default: 7 days, configurable via `DATA_REFRESH_DAYS`)
- **Automatic Updates**: When data is outdated, fetches fresh data from external API and updates database
- **Redis Caching**: Short TTL caching to reduce response times
- **Fallback Strategy**: Returns stale data if external API fails
- **Extensible Design**: System supports multiple API providers beyond Razorpay

## Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NODE_ENV` | Environment mode | `development` |
| `PORT` | Server port | `3000` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/ifsc-service` |
| `REDIS_HOST` | Redis host | `localhost` |
| `REDIS_PORT` | Redis port | `6379` |
| `REDIS_PASSWORD` | Redis password | - |
| `CACHE_TTL` | Cache TTL in seconds | `300` |
| `DATA_REFRESH_DAYS` | Data freshness threshold | `7` |
| `RAZORPAY_API_BASE_URL` | External API base URL | `https://ifsc.razorpay.com` |


### Manual Testing

Test the core functionality:

```bash
# Test IFSC lookup
curl http://localhost:3000/ifsc/HDFC0CAGSBK

# Test with different IFSC codes
curl http://localhost:3000/ifsc/SBIN0001739
```

Expected behavior:
- First request fetches from Razorpay API and stores in database
- Subsequent requests return from database (if within X days) or cache
- Redis caching reduces response times

## Development

### Project Structure

```
src/
├── modules/
│   └── ifsc/
│       ├── controllers/
│       │   └── ifsc.controller.ts      # Main IFSC API endpoint
│       ├── services/
│       │   ├── ifsc.service.ts         # Core business logic & smart data retrieval
│       │   ├── cache.service.ts        # Redis caching implementation  
│       │   └── external-api.service.ts # Razorpay API integration (extensible)
│       ├── repositories/
│       │   └── ifsc.repository.ts      # Database operations with freshness logic
│       ├── schemas/
│       │   └── ifsc.schema.ts          # MongoDB schema with Mongoose
│       ├── dto/
│       │   └── ifsc-response.dto.ts    # Response DTOs
│       └── interfaces/
│           └── external-api.interface.ts # API provider interfaces
├── common/
│   ├── filters/                        # Exception filters
│   ├── interceptors/                   # Response interceptors
│   └── pipes/                          # Validation pipes
├── config/
│   └── database.config.ts             # Database configuration
└── main.ts                            # Application bootstrap
```

### Code Quality

```bash
# Linting
npm run lint

# Formatting
npm run format
```

## Assignment Summary

This project implements all the required features for the IFSC Service API assignment:

✅ **API Endpoint**: `GET /ifsc/{ifscCode}` that accepts IFSC code and returns bank details  
✅ **Razorpay Integration**: Uses `https://ifsc.razorpay.com/{IFSC}` for fetching bank details  
✅ **Database Storage**: MongoDB with Mongoose ODM for storing IFSC details  
✅ **Smart Data Retrieval**: 
   - Returns from database if details exist and were updated within last X days (configurable)
   - Fetches from external API if details are outdated or missing
   - Updates database with fresh data
✅ **Redis Caching**: Short TTL caching to reduce response times  
✅ **Extensible Design**: Factory pattern supports multiple API providers beyond Razorpay  
✅ **Tech Stack**: Node.js, TypeScript, NestJS, MongoDB, Mongoose, Redis

### How It Works

1. Client requests IFSC details via API endpoint
2. System checks Redis cache first  
3. If not cached, checks database for fresh data (within X days)
4. If data is stale/missing, fetches from Razorpay API
5. Stores fresh data in database and caches response
6. Returns IFSC details with source indication

--- 
**Built with NestJS • MongoDB • Redis • TypeScript**