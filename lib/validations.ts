import Joi from 'joi'
import { UserRole, PaymentMethod, TransactionType, FundPurpose, InstitutionType } from '@prisma/client'

// User Registration Schema
export const userRegistrationSchema = Joi.object({
  email: Joi.string().email().required().messages({
    'string.email': 'Please provide a valid email address',
    'any.required': 'Email is required'
  }),
  password: Joi.string().min(8).pattern(new RegExp('^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#\\$%\\^&\\*])'))
    .required().messages({
    'string.min': 'Password must be at least 8 characters long',
    'string.pattern.base': 'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character',
    'any.required': 'Password is required'
  }),
  confirmPassword: Joi.string().valid(Joi.ref('password')).required().messages({
    'any.only': 'Passwords do not match',
    'any.required': 'Please confirm your password'
  }),
  name: Joi.string().min(2).max(100).required().messages({
    'string.min': 'Name must be at least 2 characters long',
    'string.max': 'Name cannot exceed 100 characters',
    'any.required': 'Name is required'
  }),
  role: Joi.string().valid(...Object.values(UserRole)).required().messages({
    'any.only': 'Please select a valid role',
    'any.required': 'Role is required'
  }),
  phone: Joi.string().pattern(/^[6-9]\\d{9}$/).optional().messages({
    'string.pattern.base': 'Please provide a valid Indian mobile number'
  }),
  institutionCode: Joi.string().when('role', {
    is: Joi.string().valid('COLLEGE_ADMIN', 'STUDENT', 'DEPARTMENT'),
    then: Joi.required(),
    otherwise: Joi.optional()
  }).messages({
    'any.required': 'Institution code is required for this role'
  })
})

// User Login Schema
export const userLoginSchema = Joi.object({
  email: Joi.string().email().required().messages({
    'string.email': 'Please provide a valid email address',
    'any.required': 'Email is required'
  }),
  password: Joi.string().required().messages({
    'any.required': 'Password is required'
  }),
  role: Joi.string().valid(...Object.values(UserRole)).optional()
})

// Institution Registration Schema
export const institutionSchema = Joi.object({
  name: Joi.string().min(2).max(200).required(),
  type: Joi.string().valid(...Object.values(InstitutionType)).required(),
  code: Joi.string().min(3).max(20).alphanum().uppercase().required(),
  address: Joi.object({
    street: Joi.string().required(),
    city: Joi.string().required(),
    state: Joi.string().required(),
    pincode: Joi.string().pattern(/^[1-9][0-9]{5}$/).required(),
    country: Joi.string().default('India')
  }).required(),
  contactInfo: Joi.object({
    phone: Joi.string().pattern(/^[6-9]\\d{9}$/).required(),
    email: Joi.string().email().required(),
    website: Joi.string().uri().optional()
  }).required(),
  establishedYear: Joi.number().min(1800).max(new Date().getFullYear()).optional(),
  bankDetails: Joi.object({
    accountNumber: Joi.string().min(9).max(18).required(),
    ifscCode: Joi.string().pattern(/^[A-Z]{4}0[A-Z0-9]{6}$/).required(),
    accountHolderName: Joi.string().required(),
    bankName: Joi.string().required()
  }).required()
})

// Donation Schema
export const donationSchema = Joi.object({
  amount: Joi.number().positive().min(1).max(10000000).precision(2).required().messages({
    'number.positive': 'Donation amount must be positive',
    'number.min': 'Minimum donation amount is ₹1',
    'number.max': 'Maximum donation amount is ₹1,00,00,000',
    'any.required': 'Donation amount is required'
  }),
  paymentMethod: Joi.string().valid(...Object.values(PaymentMethod)).required(),
  institutionId: Joi.string().required(),
  fundId: Joi.string().optional(),
  message: Joi.string().max(500).optional(),
  anonymous: Joi.boolean().default(false),
  taxBenefit: Joi.boolean().default(true),
  paymentDetails: Joi.object({
    upiId: Joi.when('paymentMethod', {
      is: 'UPI',
      then: Joi.string().pattern(/^[\\w.-]+@[\\w.-]+$/).required(),
      otherwise: Joi.optional()
    }),
    cardNumber: Joi.when('paymentMethod', {
      is: Joi.string().valid('DEBIT_CARD', 'CREDIT_CARD'),
      then: Joi.string().creditCard().required(),
      otherwise: Joi.optional()
    })
  }).optional()
})

// Transaction Schema
export const transactionSchema = Joi.object({
  type: Joi.string().valid(...Object.values(TransactionType)).required(),
  amount: Joi.number().positive().precision(2).required(),
  description: Joi.string().min(5).max(500).required(),
  institutionId: Joi.string().required(),
  departmentId: Joi.string().optional(),
  fundId: Joi.string().optional(),
  category: Joi.string().required(),
  reference: Joi.string().optional()
})

// Fund Creation Schema
export const fundSchema = Joi.object({
  name: Joi.string().min(5).max(200).required(),
  description: Joi.string().min(10).max(1000).optional(),
  purpose: Joi.string().valid(...Object.values(FundPurpose)).required(),
  targetAmount: Joi.number().positive().min(1000).max(100000000).precision(2).required().messages({
    'number.min': 'Minimum target amount is ₹1,000',
    'number.max': 'Maximum target amount is ₹10,00,00,000'
  }),
  institutionId: Joi.string().required(),
  departmentId: Joi.string().optional(),
  startDate: Joi.date().min('now').required(),
  endDate: Joi.date().greater(Joi.ref('startDate')).optional(),
  visibility: Joi.string().valid('PUBLIC', 'PRIVATE', 'RESTRICTED').default('PUBLIC')
})

// KYC Document Schema
export const kycDocumentSchema = Joi.object({
  documentType: Joi.string().valid('AADHAAR', 'PAN', 'PASSPORT', 'DRIVING_LICENSE', 'VOTER_ID').required(),
  documentNumber: Joi.string().required(),
  documentUrl: Joi.string().uri().required(),
  verified: Joi.boolean().default(false)
})

// Search and Filter Schemas
export const searchSchema = Joi.object({
  query: Joi.string().min(2).max(100).optional(),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
  sortBy: Joi.string().optional(),
  sortOrder: Joi.string().valid('asc', 'desc').default('desc'),
  filters: Joi.object().optional()
})

// Update Profile Schema
export const updateProfileSchema = Joi.object({
  name: Joi.string().min(2).max(100).optional(),
  phone: Joi.string().pattern(/^[6-9]\\d{9}$/).optional(),
  address: Joi.object({
    street: Joi.string().optional(),
    city: Joi.string().optional(),
    state: Joi.string().optional(),
    pincode: Joi.string().pattern(/^[1-9][0-9]{5}$/).optional(),
    country: Joi.string().optional()
  }).optional(),
  profileImage: Joi.string().uri().optional()
})

// Utility Functions
export function validateSchema(schema: Joi.ObjectSchema, data: any) {
  const { error, value } = schema.validate(data, { abortEarly: false })
  
  if (error) {
    const errors = error.details.map(detail => ({
      field: detail.path.join('.'),
      message: detail.message
    }))
    return { success: false, errors }
  }
  
  return { success: true, data: value }
}

// Indian-specific validations
export const validateIndianPAN = (pan: string): boolean => {
  const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/
  return panRegex.test(pan)
}

export const validateIndianAadhaar = (aadhaar: string): boolean => {
  const aadhaarRegex = /^[2-9]{1}[0-9]{3}\\s[0-9]{4}\\s[0-9]{4}$/
  return aadhaarRegex.test(aadhaar)
}

export const validateIFSC = (ifsc: string): boolean => {
  const ifscRegex = /^[A-Z]{4}0[A-Z0-9]{6}$/
  return ifscRegex.test(ifsc)
}

export const validateUPI = (upiId: string): boolean => {
  const upiRegex = /^[\\w.-]+@[\\w.-]+$/
  return upiRegex.test(upiId)
}

// Amount validation for Indian currency
export const validateIndianAmount = (amount: number): { valid: boolean; message?: string } => {
  if (amount <= 0) {
    return { valid: false, message: 'Amount must be positive' }
  }
  
  if (amount > 10000000) { // 1 Crore limit
    return { valid: false, message: 'Amount cannot exceed ₹1,00,00,000' }
  }
  
  // Check for valid decimal places (max 2)
  const decimalPlaces = (amount.toString().split('.')[1] || '').length
  if (decimalPlaces > 2) {
    return { valid: false, message: 'Amount cannot have more than 2 decimal places' }
  }
  
  return { valid: true }
}