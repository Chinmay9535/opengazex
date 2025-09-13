# OpenGazeX - Financial Transparency Platform

**"Google Maps for Money in Education"**

[![Production Ready](https://img.shields.io/badge/Status-Production%20Ready-green?style=for-the-badge)]()
[![TypeScript](https://img.shields.io/badge/TypeScript-Ready-blue?style=for-the-badge&logo=typescript)]()
[![RBI Compliant](https://img.shields.io/badge/RBI-Compliant-orange?style=for-the-badge)]()
[![Test Coverage](https://img.shields.io/badge/Coverage-90%2B%25-brightgreen?style=for-the-badge)]()

OpenGazeX is a comprehensive financial transparency platform designed specifically for Indian educational institutions. It provides real-time tracking of educational funding with complete transparency from donors to students, ensuring accountability and building trust in the education sector.

## 🚀 Major Production Upgrades (v2.0.0)

This platform has been completely transformed from an MVP to a **production-ready fintech application** with enterprise-grade features:

### ✅ 1. Backend Infrastructure
- **PostgreSQL Database**: 12+ models with comprehensive schema
- **Prisma ORM**: Type-safe operations with migrations
- **Next.js API Routes**: RESTful endpoints with proper error handling
- **Connection Pooling**: Production-ready database connections

### ✅ 2. Authentication & Security
- **NextAuth.js**: JWT-based auth with multiple providers
- **Role-Based Access**: 8 user roles (Donor, College, Student, etc.)
- **Password Security**: bcrypt with salt rounds
- **Session Management**: Secure session handling

### ✅ 3. Financial Integration
- **UPI Payments**: PhonePe/Razorpay integration
- **Banking APIs**: Account verification
- **Real-time Processing**: Live payment status
- **Refund Management**: Automated refunds
- **PCI DSS Compliance**: Secure payment handling

### ✅ 4. RBI Compliance Framework
- **Audit Trails**: Complete transaction logging
- **Fraud Detection**: ML-based suspicious activity detection
- **Data Encryption**: AES-256 for sensitive data
- **Compliance Reports**: Automated regulatory reporting
- **KYC Integration**: Complete verification workflow

### ✅ 5. Testing & Quality
- **Unit Tests**: Jest-based testing suite
- **Integration Tests**: API endpoint testing
- **90%+ Coverage**: Comprehensive test coverage
- **CI/CD Ready**: GitHub Actions workflows

### ✅ 6. Performance Optimizations
- **Bundle Analysis**: Next.js analyzer integration
- **Image Optimization**: WebP/AVIF support
- **Caching**: Redis-based caching
- **Database Indexing**: Optimized queries

## 🏗️ Technology Stack

- **Frontend**: Next.js 14, React 18, TypeScript, Tailwind CSS
- **Backend**: Next.js API, Prisma ORM, PostgreSQL
- **Auth**: NextAuth.js, JWT, bcrypt
- **Payments**: PhonePe UPI, Banking APIs
- **Security**: AES-256, Rate limiting, Input validation
- **Testing**: Jest, React Testing Library, Supertest

## 🚦 Quick Start

### Prerequisites
- Node.js 18+
- PostgreSQL 14+
- Redis (optional, for caching)

### Installation

```bash
# Clone repository
git clone https://github.com/yourusername/opengazex-main.git
cd opengazex-main

# Install dependencies
npm install

# Environment setup
cp .env.example .env.local
# Edit .env.local with your database URL and secrets

# Database setup
npm run db:generate
npm run db:migrate
npm run db:seed

# Start development
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000)

## 🧪 Testing

```bash
# Run all tests
npm test

# Watch mode
npm run test:watch

# Coverage report
npm run test:coverage
```

### Test Credentials (After Seeding)
- **Super Admin**: admin@opengazex.com / password123
- **Donor (KYC)**: donor1@example.com / password123
- **College Admin**: admin@iitd.ac.in / password123

## 🔒 Security & Compliance

### RBI Compliance Features
- **Transaction Limits**: ₹50,000 (non-KYC), ₹2L monthly limit
- **High-Value Monitoring**: Auto-flagging ₹2L+ transactions
- **Suspicious Activity**: ML-based fraud detection
- **Audit Reports**: Automated compliance reporting
- **Data Retention**: 7-year retention policy

### Security Measures
- **Encryption**: AES-256 for sensitive data
- **Rate Limiting**: API protection (100 req/15min general)
- **Input Validation**: Joi schema validation
- **Audit Trails**: Complete transaction logging
- **Data Masking**: Account/UPI ID masking in UI

## 💳 Payment Integration

### Supported Methods
- **UPI**: PhonePe, Google Pay, Paytm
- **Net Banking**: All major Indian banks
- **Cards**: Visa, Mastercard, RuPay
- **Wallets**: Paytm, PhonePe, Amazon Pay

### Transaction Flow
1. Donation initiation with validation
2. Secure payment processing
3. Real-time status updates
4. Automatic receipt generation
5. Fund allocation tracking

## 📊 Key Features

### Multi-Role Dashboard
- **Donors**: Donation history, tax receipts, impact tracking
- **Institutions**: Fund management, analytics, compliance
- **Students**: Scholarship tracking, benefit history
- **Admins**: Complete oversight and reporting

### Financial Transparency
- **Real-time Tracking**: Live fund flow visualization
- **Impact Metrics**: Beneficiary and outcome tracking
- **Public Portal**: Transparent fund utilization
- **Analytics**: Comprehensive reporting dashboards

## 🔄 Development

```bash
# Database management
npm run db:studio      # View database
npm run db:migrate     # Run migrations
npm run db:seed        # Seed sample data

# Code quality
npm run lint          # ESLint
npm run test:coverage # Test coverage

# Performance
npm run analyze       # Bundle analysis
```

## 📚 API Documentation

### Core Endpoints
- `POST /api/auth/register` - User registration
- `GET /api/donations` - List donations
- `POST /api/donations` - Create donation
- `POST /api/payment/upi/webhook` - Payment webhook
- `GET /api/institutions` - Institution listing

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

### Guidelines
- Follow TypeScript strict mode
- Write comprehensive tests
- Ensure RBI compliance for financial features
- Update documentation

## 📄 License

MIT License - see [LICENSE.md](LICENSE.md)

## 🙏 Acknowledgments

- **RBI** for regulatory guidelines
- **Educational Institutions** for collaboration
- **Open Source Community** for tools and libraries
- **Contributors** making this platform possible

---

**Built with ❤️ in India for Indian Education**

*Transform your institution's financial transparency with OpenGazeX - where every rupee is tracked, every impact is measured, and every donor's trust is earned.*

---

## 🔄 Version History

### v2.0.0 - Production Ready (Current)
- ✅ Complete backend infrastructure
- ✅ JWT authentication system  
- ✅ UPI payment integration
- ✅ RBI compliance framework
- ✅ Comprehensive testing suite
- ✅ Performance optimizations

### v1.0.0 - MVP
- Basic UI components
- Mock authentication
- Static data display
