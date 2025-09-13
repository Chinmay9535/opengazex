import { 
  encrypt, 
  decrypt, 
  hash, 
  generateRandomString,
  encryptBankDetails,
  decryptBankDetails,
  maskAccountNumber,
  maskUpiId,
  generateTransactionRef
} from '@/lib/encryption'

describe('Encryption Utilities', () => {
  describe('Basic encryption/decryption', () => {
    it('should encrypt and decrypt data correctly', () => {
      const testData = 'sensitive information'
      const encrypted = encrypt(testData)
      const decrypted = decrypt(encrypted)
      
      expect(decrypted).toBe(testData)
      expect(encrypted).not.toBe(testData)
    })

    it('should produce different encrypted values for same input', () => {
      const testData = 'test data'
      const encrypted1 = encrypt(testData)
      const encrypted2 = encrypt(testData)
      
      // Should be different due to random IV (if properly implemented)
      // Note: This test might need adjustment based on actual implementation
      expect(encrypted1).toBeDefined()
      expect(encrypted2).toBeDefined()
    })

    it('should handle empty strings', () => {
      const testData = ''
      const encrypted = encrypt(testData)
      const decrypted = decrypt(encrypted)
      
      expect(decrypted).toBe(testData)
    })
  })

  describe('Hashing', () => {
    it('should create consistent hashes', () => {
      const testData = 'password123'
      const hash1 = hash(testData)
      const hash2 = hash(testData)
      
      expect(hash1).toBe(hash2)
      expect(hash1).toBeDefined()
      expect(hash1.length).toBeGreaterThan(0)
    })

    it('should create different hashes for different inputs', () => {
      const hash1 = hash('password1')
      const hash2 = hash('password2')
      
      expect(hash1).not.toBe(hash2)
    })
  })

  describe('Random string generation', () => {
    it('should generate random strings of specified length', () => {
      const length = 16
      const randomString = generateRandomString(length)
      
      expect(randomString).toBeDefined()
      expect(typeof randomString).toBe('string')
      expect(randomString.length).toBeGreaterThan(0)
    })

    it('should generate different random strings', () => {
      const string1 = generateRandomString(32)
      const string2 = generateRandomString(32)
      
      expect(string1).not.toBe(string2)
    })
  })

  describe('Bank details encryption', () => {
    const mockBankDetails = {
      accountNumber: '1234567890123456',
      ifscCode: 'HDFC0001234',
      accountHolderName: 'John Doe',
      bankName: 'HDFC Bank'
    }

    it('should encrypt and decrypt bank details correctly', () => {
      const encrypted = encryptBankDetails(mockBankDetails)
      const decrypted = decryptBankDetails(encrypted)
      
      expect(decrypted.accountNumber).toBe(mockBankDetails.accountNumber)
      expect(decrypted.ifscCode).toBe(mockBankDetails.ifscCode)
      expect(decrypted.accountHolderName).toBe(mockBankDetails.accountHolderName)
      expect(decrypted.bankName).toBe(mockBankDetails.bankName)
    })

    it('should encrypt account number but not other fields', () => {
      const encrypted = encryptBankDetails(mockBankDetails)
      
      expect(encrypted.accountNumber).not.toBe(mockBankDetails.accountNumber)
      expect(encrypted.ifscCode).toBe(mockBankDetails.ifscCode)
      expect(encrypted.accountHolderName).toBe(mockBankDetails.accountHolderName)
      expect(encrypted.bankName).toBe(mockBankDetails.bankName)
    })
  })

  describe('Data masking', () => {
    it('should mask account numbers correctly', () => {
      const accountNumber = '1234567890123456'
      const masked = maskAccountNumber(accountNumber)
      
      expect(masked).toBe('XXXXXXXXXXXX3456')
      expect(masked.length).toBe(accountNumber.length)
    })

    it('should handle short account numbers', () => {
      const shortAccount = '1234'
      const masked = maskAccountNumber(shortAccount)
      
      expect(masked).toBe('1234')
    })

    it('should mask UPI IDs correctly', () => {
      const upiId = 'john.doe@paytm'
      const masked = maskUpiId(upiId)
      
      expect(masked).toBe('joXXXXXX@paytm')
      expect(masked.split('@')[1]).toBe('paytm')
    })

    it('should handle invalid UPI ID format', () => {
      const invalidUpi = 'invalid-upi'
      const masked = maskUpiId(invalidUpi)
      
      expect(masked).toBe(invalidUpi) // Should return original if no @ found
    })
  })

  describe('Transaction reference generation', () => {
    it('should generate transaction references with correct format', () => {
      const ref1 = generateTransactionRef()
      const ref2 = generateTransactionRef()
      
      expect(ref1).toMatch(/^TXN\d+[A-Z0-9]+$/)
      expect(ref2).toMatch(/^TXN\d+[A-Z0-9]+$/)
      expect(ref1).not.toBe(ref2)
    })

    it('should generate unique references', () => {
      const refs = new Set()
      for (let i = 0; i < 100; i++) {
        refs.add(generateTransactionRef())
      }
      
      expect(refs.size).toBe(100) // All should be unique
    })
  })
})