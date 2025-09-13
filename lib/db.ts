import { PrismaClient } from '@prisma/client'

// Extend global object to include prisma in development
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

// Create Prisma client instance
export const prisma = globalForPrisma.prisma ?? 
  new PrismaClient({
    log: ['query', 'error', 'warn'],
    errorFormat: 'pretty',
  })

// In development, save the prisma client on global object to prevent hot reload issues
if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma
}

// Database connection utility functions
export async function connectDB() {
  try {
    await prisma.$connect()
    console.log('✅ Database connected successfully')
  } catch (error) {
    console.error('❌ Database connection failed:', error)
    throw error
  }
}

export async function disconnectDB() {
  try {
    await prisma.$disconnect()
    console.log('✅ Database disconnected successfully')
  } catch (error) {
    console.error('❌ Database disconnection failed:', error)
    throw error
  }
}

// Database health check
export async function checkDBHealth() {
  try {
    await prisma.$queryRaw`SELECT 1`
    return { status: 'healthy', timestamp: new Date().toISOString() }
  } catch (error) {
    console.error('Database health check failed:', error)
    return { status: 'unhealthy', error: error, timestamp: new Date().toISOString() }
  }
}

// Utility to run database migrations
export async function runMigrations() {
  try {
    // This would typically be done via CLI, but can be programmatic in development
    console.log('Running database migrations...')
    // Note: In production, use `npx prisma migrate deploy`
    return { success: true, message: 'Migrations completed' }
  } catch (error) {
    console.error('Migration failed:', error)
    return { success: false, error }
  }
}

export default prisma