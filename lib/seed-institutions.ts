import { prisma } from './db'

export async function seedInstitutions() {
  try {
    // Check if institutions already exist
    const existingInstitutions = await prisma.institution.findMany()
    if (existingInstitutions.length > 0) {
      console.log('Institutions already exist, skipping seed')
      return existingInstitutions
    }

    console.log('Seeding institutions...')

    // Create sample institutions
    const institutions = await Promise.all([
      prisma.institution.create({
        data: {
          name: 'Indian Institute of Technology Delhi',
          code: 'IITD',
          type: 'UNIVERSITY',
          status: 'ACTIVE',
          address: {
            street: 'Hauz Khas',
            city: 'New Delhi',
            state: 'Delhi',
            pincode: '110016',
            country: 'India'
          },
          contactInfo: {
            phone: '9876543210',
            email: 'admin@iitd.ac.in',
            website: 'https://www.iitd.ac.in'
          },
          establishedYear: 1961,
          bankDetails: {
            accountNumber: '1234567890',
            ifscCode: 'SBIN0001234',
            accountHolderName: 'IIT Delhi',
            bankName: 'State Bank of India'
          },
          funds: {
            create: [
              {
                name: 'AI Research Lab Setup',
                purpose: 'INFRASTRUCTURE',
                description: 'Setting up state-of-the-art AI research laboratory',
                targetAmount: 2500000,
                raisedAmount: 1200000,
                status: 'ACTIVE',
                startDate: new Date(),
                endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year from now
                visibility: 'PUBLIC'
              },
              {
                name: 'Student Innovation Fund',
                purpose: 'STUDENT_SUPPORT',
                description: 'Supporting student innovation and entrepreneurship projects',
                targetAmount: 1000000,
                raisedAmount: 300000,
                status: 'ACTIVE',
                startDate: new Date(),
                visibility: 'PUBLIC'
              }
            ]
          }
        }
      }),

      prisma.institution.create({
        data: {
          name: 'University of Delhi',
          code: 'DU',
          type: 'UNIVERSITY',
          status: 'ACTIVE',
          address: {
            street: 'Delhi University',
            city: 'New Delhi',
            state: 'Delhi',
            pincode: '110007',
            country: 'India'
          },
          contactInfo: {
            phone: '9876543211',
            email: 'admin@du.ac.in',
            website: 'https://www.du.ac.in'
          },
          establishedYear: 1922,
          bankDetails: {
            accountNumber: '2234567890',
            ifscCode: 'SBIN0001235',
            accountHolderName: 'University of Delhi',
            bankName: 'State Bank of India'
          },
          funds: {
            create: [
              {
                name: 'Merit Scholarship Program',
                purpose: 'SCHOLARSHIP',
                description: 'Providing scholarships to deserving students from economically weaker sections',
                targetAmount: 1500000,
                raisedAmount: 800000,
                status: 'ACTIVE',
                startDate: new Date(),
                endDate: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000), // 6 months from now
                visibility: 'PUBLIC'
              }
            ]
          }
        }
      }),

      prisma.institution.create({
        data: {
          name: 'Birla Institute of Technology and Science, Pilani',
          code: 'BITS',
          type: 'UNIVERSITY',
          status: 'ACTIVE',
          address: {
            street: 'BITS Pilani',
            city: 'Pilani',
            state: 'Rajasthan',
            pincode: '333031',
            country: 'India'
          },
          contactInfo: {
            phone: '9876543212',
            email: 'admin@bits-pilani.ac.in',
            website: 'https://www.bits-pilani.ac.in'
          },
          establishedYear: 1964,
          bankDetails: {
            accountNumber: '3234567890',
            ifscCode: 'SBIN0001236',
            accountHolderName: 'BITS Pilani',
            bankName: 'State Bank of India'
          },
          funds: {
            create: [
              {
                name: 'Library Modernization Project',
                purpose: 'INFRASTRUCTURE',
                description: 'Renovating and digitizing the central library with modern facilities',
                targetAmount: 3000000,
                raisedAmount: 500000,
                status: 'ACTIVE',
                startDate: new Date(),
                endDate: new Date(Date.now() + 270 * 24 * 60 * 60 * 1000), // 9 months from now
                visibility: 'PUBLIC'
              }
            ]
          }
        }
      })
    ])

    console.log(`Successfully seeded ${institutions.length} institutions`)
    return institutions

  } catch (error) {
    console.error('Error seeding institutions:', error)
    throw error
  }
}

// Function to run seeding
export async function runSeed() {
  try {
    await seedInstitutions()
    console.log('Seeding completed successfully')
  } catch (error) {
    console.error('Seeding failed:', error)
    process.exit(1)
  } finally {
    await prisma.$disconnect()
  }
}