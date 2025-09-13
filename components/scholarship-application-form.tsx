"use client"

import { useState } from "react"
import { useSession } from "next-auth/react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { 
  BookOpen, 
  Upload, 
  CheckCircle, 
  Clock, 
  IndianRupee,
  GraduationCap,
  FileText,
  AlertCircle,
  User
} from "lucide-react"
import { toast } from "sonner"

interface ScholarshipApplicationFormProps {
  onSuccess?: () => void
  onCancel?: () => void
}

interface ApplicationData {
  scholarshipType: 'merit' | 'need' | 'project' | 'research'
  requestedAmount: string
  purpose: string
  description: string
  duration: string
  category: 'tuition' | 'books' | 'equipment' | 'living'
  academicYear: string
  cgpa: string
  familyIncome: string
  category_social: 'general' | 'obc' | 'sc' | 'st'
}

const initialApplicationData: ApplicationData = {
  scholarshipType: 'merit',
  requestedAmount: '',
  purpose: '',
  description: '',
  duration: '12',
  category: 'tuition',
  academicYear: '',
  cgpa: '',
  familyIncome: '',
  category_social: 'general'
}

export default function ScholarshipApplicationForm({ onSuccess, onCancel }: ScholarshipApplicationFormProps) {
  const { data: session } = useSession()
  const [applicationData, setApplicationData] = useState<ApplicationData>(initialApplicationData)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [step, setStep] = useState<'form' | 'documents' | 'review' | 'confirmation'>('form')
  const [uploadedFiles, setUploadedFiles] = useState<{[key: string]: File[]}>({})

  const handleInputChange = (field: keyof ApplicationData, value: string) => {
    setApplicationData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleFileUpload = (category: string, files: FileList | null) => {
    if (files) {
      setUploadedFiles(prev => ({
        ...prev,
        [category]: Array.from(files)
      }))
    }
  }

  const validateForm = () => {
    const required = ['requestedAmount', 'purpose', 'description', 'academicYear', 'cgpa', 'familyIncome']
    for (const field of required) {
      if (!applicationData[field as keyof ApplicationData]) {
        toast.error(`Please fill in ${field.replace(/([A-Z])/g, ' $1').toLowerCase()}`)
        return false
      }
    }
    
    const amount = parseInt(applicationData.requestedAmount)
    if (amount < 5000 || amount > 500000) {
      toast.error("Requested amount should be between ₹5,000 and ₹5,00,000")
      return false
    }

    const cgpa = parseFloat(applicationData.cgpa)
    if (cgpa < 0 || cgpa > 10) {
      toast.error("CGPA should be between 0 and 10")
      return false
    }

    return true
  }

  const handleFormSubmit = () => {
    if (validateForm()) {
      setStep('documents')
    }
  }

  const handleDocumentSubmit = () => {
    // Check for required documents
    const requiredDocs = ['marksheets', 'incomeCertificate']
    const missingDocs = requiredDocs.filter(doc => !uploadedFiles[doc] || uploadedFiles[doc].length === 0)
    
    if (missingDocs.length > 0) {
      toast.error("Please upload all required documents")
      return
    }
    
    setStep('review')
  }

  const handleFinalSubmit = async () => {
    setIsSubmitting(true)
    
    try {
      // Simulate API submission
      await new Promise(resolve => setTimeout(resolve, 3000))
      
      const submissionData = {
        ...applicationData,
        studentId: session?.user?.id,
        uploadedFiles: Object.keys(uploadedFiles),
        submittedAt: new Date().toISOString(),
        status: 'submitted'
      }

      console.log('Application submitted:', submissionData)
      
      setStep('confirmation')
      toast.success("Application submitted successfully!")
      
      setTimeout(() => {
        onSuccess?.()
      }, 2000)
      
    } catch (error) {
      toast.error("Submission failed. Please try again.")
    } finally {
      setIsSubmitting(false)
    }
  }

  const getScholarshipTypeLabel = (type: string) => {
    switch (type) {
      case 'merit': return 'Merit-Based Scholarship'
      case 'need': return 'Need-Based Financial Aid'
      case 'project': return 'Project Funding'
      case 'research': return 'Research Grant'
      default: return type
    }
  }

  const getCategoryLabel = (category: string) => {
    switch (category) {
      case 'tuition': return 'Tuition Fees'
      case 'books': return 'Books & Materials'
      case 'equipment': return 'Equipment & Supplies'
      case 'living': return 'Living Expenses'
      default: return category
    }
  }

  if (step === 'form') {
    return (
      <div className="space-y-6">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Scholarship Application</h2>
          <p className="text-gray-600">Fill in your details to apply for financial assistance</p>
        </div>

        <div className="grid gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <GraduationCap className="h-5 w-5" />
                Scholarship Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="scholarshipType">Scholarship Type</Label>
                  <Select value={applicationData.scholarshipType} onValueChange={(value) => handleInputChange('scholarshipType', value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="merit">Merit-Based Scholarship</SelectItem>
                      <SelectItem value="need">Need-Based Financial Aid</SelectItem>
                      <SelectItem value="project">Project Funding</SelectItem>
                      <SelectItem value="research">Research Grant</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="category">Fund Category</Label>
                  <Select value={applicationData.category} onValueChange={(value) => handleInputChange('category', value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="tuition">Tuition Fees</SelectItem>
                      <SelectItem value="books">Books & Materials</SelectItem>
                      <SelectItem value="equipment">Equipment & Supplies</SelectItem>
                      <SelectItem value="living">Living Expenses</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="requestedAmount">Requested Amount (₹)</Label>
                  <div className="relative">
                    <IndianRupee className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      id="requestedAmount"
                      type="number"
                      placeholder="Enter amount"
                      value={applicationData.requestedAmount}
                      onChange={(e) => handleInputChange('requestedAmount', e.target.value)}
                      className="pl-10"
                      min="5000"
                      max="500000"
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-1">Minimum: ₹5,000 | Maximum: ₹5,00,000</p>
                </div>

                <div>
                  <Label htmlFor="duration">Duration (months)</Label>
                  <Select value={applicationData.duration} onValueChange={(value) => handleInputChange('duration', value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="6">6 months</SelectItem>
                      <SelectItem value="12">12 months</SelectItem>
                      <SelectItem value="24">24 months</SelectItem>
                      <SelectItem value="36">36 months</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="purpose">Purpose/Title</Label>
                <Input
                  id="purpose"
                  placeholder="Brief title for your application"
                  value={applicationData.purpose}
                  onChange={(e) => handleInputChange('purpose', e.target.value)}
                />
              </div>

              <div>
                <Label htmlFor="description">Detailed Description</Label>
                <Textarea
                  id="description"
                  placeholder="Explain why you need this scholarship and how it will help your education..."
                  value={applicationData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  className="min-h-24"
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Personal & Academic Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="academicYear">Current Academic Year</Label>
                  <Select value={applicationData.academicYear} onValueChange={(value) => handleInputChange('academicYear', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select year" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">1st Year</SelectItem>
                      <SelectItem value="2">2nd Year</SelectItem>
                      <SelectItem value="3">3rd Year</SelectItem>
                      <SelectItem value="4">4th Year</SelectItem>
                      <SelectItem value="masters">Masters</SelectItem>
                      <SelectItem value="phd">PhD</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="cgpa">Current CGPA/Percentage</Label>
                  <Input
                    id="cgpa"
                    type="number"
                    step="0.01"
                    placeholder="Enter CGPA (0-10)"
                    value={applicationData.cgpa}
                    onChange={(e) => handleInputChange('cgpa', e.target.value)}
                    min="0"
                    max="10"
                  />
                </div>

                <div>
                  <Label htmlFor="familyIncome">Annual Family Income (₹)</Label>
                  <div className="relative">
                    <IndianRupee className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      id="familyIncome"
                      type="number"
                      placeholder="Enter annual income"
                      value={applicationData.familyIncome}
                      onChange={(e) => handleInputChange('familyIncome', e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="category_social">Category</Label>
                  <Select value={applicationData.category_social} onValueChange={(value) => handleInputChange('category_social', value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="general">General</SelectItem>
                      <SelectItem value="obc">OBC</SelectItem>
                      <SelectItem value="sc">SC</SelectItem>
                      <SelectItem value="st">ST</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="flex gap-3">
          <Button variant="outline" onClick={onCancel} className="flex-1">
            Cancel
          </Button>
          <Button onClick={handleFormSubmit} className="flex-1">
            Next: Upload Documents
          </Button>
        </div>
      </div>
    )
  }

  if (step === 'documents') {
    return (
      <div className="space-y-6">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Upload Documents</h2>
          <p className="text-gray-600">Please upload the required documents to support your application</p>
        </div>

        <Card>
          <CardContent className="p-6 space-y-6">
            <div>
              <Label className="text-base font-medium mb-4 block flex items-center gap-2">
                <FileText className="h-4 w-4" />
                Required Documents <span className="text-red-500">*</span>
              </Label>
              
              <div className="space-y-4">
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6">
                  <div className="text-center">
                    <Upload className="mx-auto h-8 w-8 text-gray-400 mb-2" />
                    <p className="text-sm font-medium">Academic Transcripts/Marksheets</p>
                    <p className="text-xs text-gray-500 mb-3">Upload your latest semester marksheets</p>
                    <input
                      type="file"
                      multiple
                      accept=".pdf,.jpg,.jpeg,.png"
                      onChange={(e) => handleFileUpload('marksheets', e.target.files)}
                      className="hidden"
                      id="marksheets"
                    />
                    <Button variant="outline" size="sm" onClick={() => document.getElementById('marksheets')?.click()}>
                      Choose Files
                    </Button>
                    {uploadedFiles.marksheets && (
                      <p className="text-xs text-green-600 mt-2">
                        {uploadedFiles.marksheets.length} file(s) uploaded
                      </p>
                    )}
                  </div>
                </div>

                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6">
                  <div className="text-center">
                    <Upload className="mx-auto h-8 w-8 text-gray-400 mb-2" />
                    <p className="text-sm font-medium">Income Certificate</p>
                    <p className="text-xs text-gray-500 mb-3">Family income certificate from authorities</p>
                    <input
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png"
                      onChange={(e) => handleFileUpload('incomeCertificate', e.target.files)}
                      className="hidden"
                      id="incomeCertificate"
                    />
                    <Button variant="outline" size="sm" onClick={() => document.getElementById('incomeCertificate')?.click()}>
                      Choose File
                    </Button>
                    {uploadedFiles.incomeCertificate && (
                      <p className="text-xs text-green-600 mt-2">File uploaded</p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div>
              <Label className="text-base font-medium mb-4 block">Optional Documents</Label>
              
              <div className="space-y-4">
                <div className="border-2 border-dashed border-gray-200 rounded-lg p-6">
                  <div className="text-center">
                    <Upload className="mx-auto h-8 w-8 text-gray-400 mb-2" />
                    <p className="text-sm font-medium">Recommendation Letters</p>
                    <p className="text-xs text-gray-500 mb-3">From teachers, professors, or mentors</p>
                    <input
                      type="file"
                      multiple
                      accept=".pdf,.jpg,.jpeg,.png"
                      onChange={(e) => handleFileUpload('recommendations', e.target.files)}
                      className="hidden"
                      id="recommendations"
                    />
                    <Button variant="outline" size="sm" onClick={() => document.getElementById('recommendations')?.click()}>
                      Choose Files
                    </Button>
                    {uploadedFiles.recommendations && (
                      <p className="text-xs text-green-600 mt-2">
                        {uploadedFiles.recommendations.length} file(s) uploaded
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex gap-3">
          <Button variant="outline" onClick={() => setStep('form')} className="flex-1">
            Back
          </Button>
          <Button onClick={handleDocumentSubmit} className="flex-1">
            Review Application
          </Button>
        </div>
      </div>
    )
  }

  if (step === 'review') {
    return (
      <div className="space-y-6">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Review Your Application</h2>
          <p className="text-gray-600">Please review all details before submitting</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Application Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <span className="font-medium">Scholarship Type:</span>
                <span className="ml-2">{getScholarshipTypeLabel(applicationData.scholarshipType)}</span>
              </div>
              <div>
                <span className="font-medium">Category:</span>
                <span className="ml-2">{getCategoryLabel(applicationData.category)}</span>
              </div>
              <div>
                <span className="font-medium">Requested Amount:</span>
                <span className="ml-2 font-semibold text-green-600">₹{parseInt(applicationData.requestedAmount).toLocaleString()}</span>
              </div>
              <div>
                <span className="font-medium">Duration:</span>
                <span className="ml-2">{applicationData.duration} months</span>
              </div>
              <div>
                <span className="font-medium">Academic Year:</span>
                <span className="ml-2">{applicationData.academicYear}</span>
              </div>
              <div>
                <span className="font-medium">CGPA:</span>
                <span className="ml-2">{applicationData.cgpa}</span>
              </div>
            </div>

            <div>
              <span className="font-medium">Purpose:</span>
              <p className="mt-1 text-sm text-gray-600">{applicationData.purpose}</p>
            </div>

            <div>
              <span className="font-medium">Description:</span>
              <p className="mt-1 text-sm text-gray-600">{applicationData.description}</p>
            </div>

            <div>
              <span className="font-medium">Documents Uploaded:</span>
              <div className="mt-2 space-y-1">
                {Object.entries(uploadedFiles).map(([category, files]) => (
                  <div key={category} className="flex items-center gap-2 text-sm">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span>{category.replace(/([A-Z])/g, ' $1').toLowerCase()}: {files.length} file(s)</span>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="bg-blue-50 p-4 rounded-lg">
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-blue-500 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-blue-900">What happens next?</p>
              <ul className="text-xs text-blue-800 mt-2 space-y-1">
                <li>• Your application will be reviewed by the department</li>
                <li>• You'll receive updates via email and dashboard notifications</li>
                <li>• Review process typically takes 7-14 business days</li>
                <li>• If approved, funds will be disbursed to your registered account</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="flex gap-3">
          <Button variant="outline" onClick={() => setStep('documents')} className="flex-1">
            Back
          </Button>
          <Button 
            onClick={handleFinalSubmit} 
            className="flex-1"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Submitting...
              </>
            ) : (
              <>
                <FileText className="h-4 w-4 mr-2" />
                Submit Application
              </>
            )}
          </Button>
        </div>
      </div>
    )
  }

  if (step === 'confirmation') {
    return (
      <div className="space-y-6">
        <div className="text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="h-8 w-8 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Application Submitted!</h2>
          <p className="text-gray-600">Your scholarship application has been submitted successfully</p>
        </div>

        <Card>
          <CardContent className="p-6">
            <div className="space-y-4">
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <div className="text-lg font-semibold text-green-900">Application ID</div>
                <div className="text-xl font-bold text-green-600">APP{Date.now().toString().slice(-6)}</div>
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Scholarship Type</span>
                  <span className="font-medium">{getScholarshipTypeLabel(applicationData.scholarshipType)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Requested Amount</span>
                  <span className="font-medium">₹{parseInt(applicationData.requestedAmount).toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Status</span>
                  <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">
                    <Clock className="h-3 w-3 mr-1" />
                    Under Review
                  </Badge>
                </div>
                <div className="flex justify-between">
                  <span>Submitted On</span>
                  <span className="font-medium">{new Date().toLocaleDateString()}</span>
                </div>
              </div>

              <div className="border-t pt-4">
                <p className="text-sm text-gray-600 mb-3">
                  <strong>Next Steps:</strong>
                </p>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• Check your email for application confirmation</li>
                  <li>• Track application status in your dashboard</li>
                  <li>• Department review will begin within 2-3 business days</li>
                  <li>• You'll be notified of any additional requirements</li>
                </ul>
              </div>

              <Button onClick={onSuccess} className="w-full">
                Go to Dashboard
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return null
}