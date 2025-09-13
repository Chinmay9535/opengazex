import CryptoJS from 'crypto-js'

const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY || 'default-key-change-in-production'
const ENCRYPTION_IV = process.env.ENCRYPTION_IV || 'default-iv-16ch'

// Encrypt sensitive data
export function encrypt(data: string): string {
  try {
    const encrypted = CryptoJS.AES.encrypt(data, ENCRYPTION_KEY, {
      iv: CryptoJS.enc.Utf8.parse(ENCRYPTION_IV),
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7
    })
    return encrypted.toString()
  } catch (error) {
    console.error('Encryption failed:', error)
    throw new Error('Failed to encrypt data')
  }
}

// Decrypt sensitive data
export function decrypt(encryptedData: string): string {
  try {
    const decrypted = CryptoJS.AES.decrypt(encryptedData, ENCRYPTION_KEY, {
      iv: CryptoJS.enc.Utf8.parse(ENCRYPTION_IV),
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7
    })
    return decrypted.toString(CryptoJS.enc.Utf8)
  } catch (error) {
    console.error('Decryption failed:', error)
    throw new Error('Failed to decrypt data')
  }
}

// Hash sensitive data (one-way)
export function hash(data: string): string {
  return CryptoJS.SHA256(data).toString()
}

// Generate random string for IDs, tokens, etc.
export function generateRandomString(length: number = 32): string {
  return CryptoJS.lib.WordArray.random(length).toString()
}

// Encrypt bank account details
export function encryptBankDetails(bankDetails: {
  accountNumber: string
  ifscCode: string
  accountHolderName: string
  bankName: string
}) {
  return {
    accountNumber: encrypt(bankDetails.accountNumber),
    ifscCode: bankDetails.ifscCode, // IFSC codes are public
    accountHolderName: bankDetails.accountHolderName,
    bankName: bankDetails.bankName
  }
}

// Decrypt bank account details
export function decryptBankDetails(encryptedBankDetails: {
  accountNumber: string
  ifscCode: string
  accountHolderName: string
  bankName: string
}) {
  return {
    accountNumber: decrypt(encryptedBankDetails.accountNumber),
    ifscCode: encryptedBankDetails.ifscCode,
    accountHolderName: encryptedBankDetails.accountHolderName,
    bankName: encryptedBankDetails.bankName
  }
}

// Encrypt payment details
export function encryptPaymentDetails(paymentDetails: {
  cardNumber?: string
  upiId?: string
  walletId?: string
}) {
  const encrypted: any = {}
  
  if (paymentDetails.cardNumber) {
    encrypted.cardNumber = encrypt(paymentDetails.cardNumber)
  }
  if (paymentDetails.upiId) {
    encrypted.upiId = encrypt(paymentDetails.upiId)
  }
  if (paymentDetails.walletId) {
    encrypted.walletId = encrypt(paymentDetails.walletId)
  }
  
  return encrypted
}

// Generate secure transaction reference
export function generateTransactionRef(): string {
  const timestamp = Date.now().toString()
  const random = generateRandomString(8)
  return `TXN${timestamp}${random}`.toUpperCase()
}

// Mask sensitive data for display
export function maskAccountNumber(accountNumber: string): string {
  if (accountNumber.length <= 4) return accountNumber
  return 'X'.repeat(accountNumber.length - 4) + accountNumber.slice(-4)
}

export function maskUpiId(upiId: string): string {
  const [username, domain] = upiId.split('@')
  if (!domain) return upiId
  
  const maskedUsername = username.length > 2 
    ? username.substring(0, 2) + 'X'.repeat(username.length - 2)
    : username
    
  return `${maskedUsername}@${domain}`
}