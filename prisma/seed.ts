import { PrismaClient } from '@prisma/client'
import { hash } from 'bcryptjs'

const prisma = new PrismaClient()

// Simplified encryption function for seeding
function encryptBankDetails(bankDetails: {
  accountNumber: string
  ifscCode: string
  accountHolderName: string
  bankName: string
}) {
  // For seeding purposes, just return the data as-is
  // In production, this would be encrypted
  return {
    accountNumber: 'encrypted_' + bankDetails.accountNumber,
    ifscCode: bankDetails.ifscCode,
    accountHolderName: bankDetails.accountHolderName,
    bankName: bankDetails.bankName
  }
}

async function main() {
  console.log('🌱 Starting database seed...')

  // Create sample institutions
  const institutions = await Promise.all([
    prisma.institution.create({
      data: {
        name: 'Indian Institute of Technology Delhi',
        type: 'TECHNICAL_INSTITUTE',
        code: 'IITD001',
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
        bankDetails: encryptBankDetails({
          accountNumber: '1234567890123456',
          ifscCode: 'HDFC0001234',
          accountHolderName: 'IIT Delhi',
          bankName: 'HDFC Bank'
        }),
        status: 'ACTIVE',
        verificationStatus: 'VERIFIED',
        kycStatus: 'APPROVED'
      }
    }),
    prisma.institution.create({
      data: {
        name: 'Delhi University',
        type: 'UNIVERSITY',
        code: 'DU001',
        address: {
          street: 'University Road',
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
        bankDetails: encryptBankDetails({
          accountNumber: '9876543210987654',
          ifscCode: 'ICICI0001234',
          accountHolderName: 'Delhi University',
          bankName: 'ICICI Bank'
        }),
        status: 'ACTIVE',
        verificationStatus: 'VERIFIED',
        kycStatus: 'APPROVED'
      }
    })
  ])

  console.log(`✅ Created ${institutions.length} institutions`)

  // Create departments
  const departments = await Promise.all([
    prisma.department.create({
      data: {
        name: 'Computer Science and Engineering',
        code: 'CSE',
        description: 'Department of Computer Science and Engineering',
        headName: 'Dr. Rajesh Kumar',
        contactInfo: {
          email: 'cse@iitd.ac.in',
          phone: '9876543212'
        },
        budgetLimit: 5000000,
        institutionId: institutions[0].id
      }
    }),
    prisma.department.create({
      data: {
        name: 'Electrical Engineering',
        code: 'EE',
        description: 'Department of Electrical Engineering',
        headName: 'Dr. Priya Sharma',
        contactInfo: {
          email: 'ee@iitd.ac.in',
          phone: '9876543213'
        },
        budgetLimit: 4500000,
        institutionId: institutions[0].id
      }
    })
  ])

  console.log(`✅ Created ${departments.length} departments`)

  // Create sample users
  const hashedPassword = await hash('password123', 12)
  
  const users = await Promise.all([
    // Super Admin
    prisma.user.create({
      data: {
        email: 'admin@opengazex.com',
        name: 'System Administrator',
        password: hashedPassword,
        role: 'SUPER_ADMIN',
        verified: true,
        status: 'ACTIVE',
        kycStatus: 'APPROVED'
      }
    }),
    // Donors
    prisma.user.create({
      data: {
        email: 'donor1@example.com',
        name: 'Ravi Gupta',
        password: hashedPassword,
        role: 'DONOR',
        verified: true,
        status: 'ACTIVE',
        phone: '9876543214',
        kycStatus: 'APPROVED',
        address: {
          street: '123 MG Road',
          city: 'Mumbai',
          state: 'Maharashtra',
          pincode: '400001',
          country: 'India'
        }
      }
    }),
    prisma.user.create({
      data: {
        email: 'donor2@example.com',
        name: 'Anita Sharma',
        password: hashedPassword,
        role: 'DONOR',
        verified: true,
        status: 'ACTIVE',
        phone: '9876543215',
        kycStatus: 'PENDING'
      }
    }),
    // College Admin
    prisma.user.create({
      data: {
        email: 'admin@iitd.ac.in',
        name: 'IIT Delhi Admin',
        password: hashedPassword,
        role: 'COLLEGE_ADMIN',
        verified: true,
        status: 'ACTIVE',
        phone: '9876543216',
        kycStatus: 'APPROVED',
        institutionId: institutions[0].id
      }
    }),
    // Students
    prisma.user.create({
      data: {
        email: 'student1@iitd.ac.in',
        name: 'Amit Kumar',
        password: hashedPassword,
        role: 'STUDENT',
        verified: true,
        status: 'ACTIVE',
        phone: '9876543217',
        kycStatus: 'APPROVED',
        institutionId: institutions[0].id
      }
    })
  ])

  console.log(`✅ Created ${users.length} users`)

  // Create sample funds
  const funds = await Promise.all([
    prisma.fund.create({
      data: {
        name: 'Computer Lab Upgrade Fund',
        description: 'Fund to upgrade computer laboratory with latest hardware and software',
        purpose: 'LABORATORY',
        targetAmount: 2500000,
        raisedAmount: 500000,
        remainingAmount: 2000000,
        startDate: new Date('2024-01-01'),
        endDate: new Date('2024-12-31'),
        status: 'ACTIVE',
        visibility: 'PUBLIC',
        institutionId: institutions[0].id,
        departmentId: departments[0].id,
        metadata: {
          category: 'Infrastructure',
          priority: 'High'
        }
      }
    }),
    prisma.fund.create({
      data: {
        name: 'Student Scholarship Fund',
        description: 'Scholarships for meritorious students from economically weaker sections',
        purpose: 'SCHOLARSHIP',
        targetAmount: 5000000,
        raisedAmount: 1200000,
        remainingAmount: 3800000,
        startDate: new Date('2024-01-01'),
        status: 'ACTIVE',
        visibility: 'PUBLIC',
        institutionId: institutions[0].id,
        metadata: {
          category: 'Education',
          priority: 'High',
          beneficiaries: 50
        }
      }
    })
  ])

  console.log(`✅ Created ${funds.length} funds`)

  // Create sample donations
  const donations = await Promise.all([
    prisma.donation.create({
      data: {
        amount: 25000,
        currency: 'INR',
        paymentMethod: 'UPI',
        paymentDetails: {
          upiId: 'encrypted_upi_id'
        },
        transactionId: 'TXN001234567',
        status: 'COMPLETED',
        message: 'Happy to support education',
        anonymous: false,
        taxBenefit: true,
        receiptNumber: 'RCP001234567',
        donatedAt: new Date(),
        processedAt: new Date(),
        donorId: users[1].id,
        institutionId: institutions[0].id,
        fundId: funds[0].id
      }
    }),
    prisma.donation.create({
      data: {
        amount: 50000,
        currency: 'INR',
        paymentMethod: 'NET_BANKING',
        paymentDetails: {
          bankName: 'HDFC Bank'
        },
        transactionId: 'TXN001234568',
        status: 'COMPLETED',
        message: 'For student welfare',
        anonymous: true,
        taxBenefit: true,
        receiptNumber: 'RCP001234568',
        donatedAt: new Date(Date.now() - 86400000), // 1 day ago
        processedAt: new Date(Date.now() - 86400000),
        donorId: users[2].id,
        institutionId: institutions[0].id,
        fundId: funds[1].id
      }
    })
  ])

  console.log(`✅ Created ${donations.length} donations`)

  // Create corresponding transactions
  const transactions = await Promise.all([
    prisma.transaction.create({
      data: {
        type: 'DONATION',
        amount: 25000,
        currency: 'INR',
        status: 'COMPLETED',
        description: 'Donation for Computer Lab Upgrade Fund',
        category: 'ACADEMIC',
        reference: 'TXN001234567',
        bankTransactionId: 'BANK001234567',
        processedAt: new Date(),
        userId: users[1].id,
        institutionId: institutions[0].id,
        departmentId: departments[0].id,
        fundId: funds[0].id,
        donationId: donations[0].id
      }
    }),
    prisma.transaction.create({
      data: {
        type: 'DONATION',
        amount: 50000,
        currency: 'INR',
        status: 'COMPLETED',
        description: 'Donation for Student Scholarship Fund',
        category: 'ACADEMIC',
        reference: 'TXN001234568',
        bankTransactionId: 'BANK001234568',
        processedAt: new Date(Date.now() - 86400000),
        userId: users[2].id,
        institutionId: institutions[0].id,
        fundId: funds[1].id,
        donationId: donations[1].id
      }
    })
  ])

  console.log(`✅ Created ${transactions.length} transactions`)

  // Create sample notifications
  await prisma.notification.create({
    data: {
      title: 'New Donation Received',
      message: 'You have received a donation of ₹25,000 for Computer Lab Upgrade Fund',
      type: 'DONATION_RECEIVED',
      priority: 'HIGH',
      userId: users[3].id, // College admin
      data: {
        donationId: donations[0].id,
        amount: 25000,
        fundName: 'Computer Lab Upgrade Fund'
      }
    }
  })

  console.log('✅ Created sample notifications')

  console.log('\n🎉 Database seeding completed successfully!')
  console.log('\n📊 Summary:')
  console.log(`  - ${institutions.length} Institutions`)
  console.log(`  - ${departments.length} Departments`)
  console.log(`  - ${users.length} Users`)
  console.log(`  - ${funds.length} Funds`)
  console.log(`  - ${donations.length} Donations`)
  console.log(`  - ${transactions.length} Transactions`)
  console.log('\n🔐 Test Credentials:')
  console.log('  Super Admin: admin@opengazex.com / password123')
  console.log('  Donor (KYC): donor1@example.com / password123')
  console.log('  Donor (No KYC): donor2@example.com / password123')
  console.log('  College Admin: admin@iitd.ac.in / password123')
  console.log('  Student: student1@iitd.ac.in / password123')
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error('❌ Seeding failed:', e)
    await prisma.$disconnect()
    process.exit(1)
  })
