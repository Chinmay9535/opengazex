const { PrismaClient } = require('@prisma/client')

async function testConnection() {
  const prisma = new PrismaClient()
  
  try {
    console.log('🔄 Testing database connection...')
    await prisma.$connect()
    console.log('✅ Database connected successfully!')
    
    // Test a simple query
    const result = await prisma.$queryRaw`SELECT 1 as test`
    console.log('✅ Database query successful:', result)
    
  } catch (error) {
    console.log('❌ Database connection failed:')
    console.log('Error:', error.message)
    console.log('\n💡 The app will run with mock data instead')
  } finally {
    await prisma.$disconnect()
  }
}

testConnection()