"use client"

import { useState, useEffect } from "react"
import { downloadDonationReport } from "@/lib/pdf-generator"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { 
  Users, 
  BookOpen, 
  Target, 
  TrendingUp, 
  Heart,
  Download,
  Calendar,
  MapPin,
  IndianRupee,
  Building,
  Award,
  Clock,
  CheckCircle,
  AlertCircle
} from "lucide-react"

interface ImpactReportModalProps {
  isOpen: boolean
  onClose: () => void
  donation: {
    id: string
    recipient: string
    amount: number
    date: string
    purpose: string
    status: string
    transparency: number
    studentsImpacted: number
    location: string
    category: string
  } | null
}

interface ImpactData {
  studentsHelped: number
  facilitiesImproved: number
  programsSupported: number
  academicOutcomes: {
    graduationRateImprovement: number
    scholarshipRecipients: number
    researchProjectsFunded: number
  }
  transparency: {
    fundsUtilized: number
    reportsPublished: number
    lastUpdated: string
  }
  milestones: {
    id: string
    title: string
    description: string
    completedAt: string
    status: 'completed' | 'in-progress' | 'upcoming'
  }[]
  beneficiaries: {
    id: string
    name: string
    course: string
    year: string
    testimonial: string
    image?: string
  }[]
  financialBreakdown: {
    category: string
    amount: number
    percentage: number
    description: string
  }[]
}

export default function ImpactReportModal({ isOpen, onClose, donation }: ImpactReportModalProps) {
  const [impactData, setImpactData] = useState<ImpactData | null>(null)
  const [loading, setLoading] = useState(false)

  // Mock impact data - in real implementation, this would come from API
  const generateMockImpactData = (donation: any): ImpactData => {
    const baseStudents = Math.floor(donation.amount / 10000)
    return {
      studentsHelped: baseStudents,
      facilitiesImproved: Math.floor(donation.amount / 500000),
      programsSupported: Math.floor(donation.amount / 250000),
      academicOutcomes: {
        graduationRateImprovement: 12,
        scholarshipRecipients: Math.floor(baseStudents * 0.3),
        researchProjectsFunded: Math.floor(donation.amount / 1000000),
      },
      transparency: {
        fundsUtilized: 85,
        reportsPublished: 3,
        lastUpdated: "2024-01-15",
      },
      milestones: [
        {
          id: "1",
          title: "Infrastructure Setup Completed",
          description: "New laboratory equipment installed and operational",
          completedAt: "2024-01-10",
          status: 'completed'
        },
        {
          id: "2", 
          title: "Student Enrollment Phase",
          description: "First batch of students enrolled in the program",
          completedAt: "2024-02-01",
          status: 'completed'
        },
        {
          id: "3",
          title: "Mid-term Assessment",
          description: "Evaluating program effectiveness and student progress",
          completedAt: "2024-03-15",
          status: 'in-progress'
        },
        {
          id: "4",
          title: "Program Expansion",
          description: "Scaling the program to additional departments",
          completedAt: "2024-06-01",
          status: 'upcoming'
        }
      ],
      beneficiaries: [
        {
          id: "1",
          name: "Priya Sharma",
          course: "Computer Science",
          year: "3rd Year",
          testimonial: "This scholarship has completely transformed my academic journey. I can now focus on my studies without financial stress."
        },
        {
          id: "2",
          name: "Arjun Patel", 
          course: "Mechanical Engineering",
          year: "2nd Year",
          testimonial: "The new lab equipment funded by this donation has given us hands-on experience that's invaluable for our career."
        },
        {
          id: "3",
          name: "Sneha Reddy",
          course: "Data Science",
          year: "1st Year", 
          testimonial: "Thanks to this support, I can pursue my dream of becoming a data scientist without worrying about tuition fees."
        }
      ],
      financialBreakdown: [
        {
          category: "Student Scholarships",
          amount: donation.amount * 0.4,
          percentage: 40,
          description: "Direct financial aid to deserving students"
        },
        {
          category: "Infrastructure Development",
          amount: donation.amount * 0.35,
          percentage: 35,
          description: "Laboratory equipment and facility improvements"
        },
        {
          category: "Program Administration",
          amount: donation.amount * 0.15,
          percentage: 15,
          description: "Administrative costs and program management"
        },
        {
          category: "Research & Development", 
          amount: donation.amount * 0.1,
          percentage: 10,
          description: "Funding for research projects and innovation"
        }
      ]
    }
  }

  useEffect(() => {
    if (isOpen && donation) {
      setLoading(true)
      // Simulate API call
      setTimeout(() => {
        setImpactData(generateMockImpactData(donation))
        setLoading(false)
      }, 1000)
    }
  }, [isOpen, donation])

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle className="h-4 w-4 text-green-500" />
      case 'in-progress': return <Clock className="h-4 w-4 text-yellow-500" />
      case 'upcoming': return <AlertCircle className="h-4 w-4 text-gray-400" />
      default: return <Clock className="h-4 w-4 text-gray-400" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800'
      case 'in-progress': return 'bg-yellow-100 text-yellow-800'
      case 'upcoming': return 'bg-gray-100 text-gray-600'
      default: return 'bg-gray-100 text-gray-600'
    }
  }

  const handleDownloadPDF = () => {
    if (!donation || !impactData) return
    
    const reportData = {
      donation,
      donor: {
        name: 'Donor Name', // This should come from session/props
        email: 'donor@example.com' // This should come from session/props
      },
      impact: {
        studentsHelped: impactData.studentsHelped,
        facilitiesImproved: impactData.facilitiesImproved,
        programsSupported: impactData.programsSupported,
        fundsUtilized: impactData.transparency.fundsUtilized
      }
    }
    
    downloadDonationReport(reportData)
  }

  if (!donation) return null

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Target className="h-5 w-5 text-blue-600" />
            Impact Report - {donation.purpose}
          </DialogTitle>
        </DialogHeader>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <span className="ml-3 text-gray-600">Loading impact report...</span>
          </div>
        ) : impactData ? (
          <div className="space-y-6">
            {/* Header Summary */}
            <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
              <CardContent className="p-6">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">₹{(donation.amount / 100000).toFixed(1)}L</div>
                    <div className="text-sm text-blue-600">Total Donation</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">{impactData.studentsHelped}</div>
                    <div className="text-sm text-green-600">Students Helped</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-purple-600">{impactData.transparency.fundsUtilized}%</div>
                    <div className="text-sm text-purple-600">Funds Utilized</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-orange-600">{impactData.facilitiesImproved}</div>
                    <div className="text-sm text-orange-600">Facilities Improved</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Donation Details */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Heart className="h-5 w-5 text-red-500" />
                  Donation Details
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <Building className="h-4 w-4 text-gray-500" />
                    <span className="font-medium">Institution:</span>
                    <span>{donation.recipient}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-gray-500" />
                    <span className="font-medium">Date:</span>
                    <span>{new Date(donation.date).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-gray-500" />
                    <span className="font-medium">Location:</span>
                    <span>{donation.location}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Award className="h-4 w-4 text-gray-500" />
                    <span className="font-medium">Category:</span>
                    <span>{donation.category}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span className="font-medium">Status:</span>
                    <Badge variant={donation.status === 'Completed' ? 'default' : 'secondary'}>
                      {donation.status}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Financial Breakdown */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <IndianRupee className="h-5 w-5 text-green-600" />
                  Fund Utilization Breakdown
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {impactData.financialBreakdown.map((item, index) => (
                    <div key={index} className="space-y-2">
                      <div className="flex justify-between items-center">
                        <div>
                          <span className="font-medium">{item.category}</span>
                          <p className="text-sm text-gray-600">{item.description}</p>
                        </div>
                        <div className="text-right">
                          <div className="font-bold">₹{(item.amount / 100000).toFixed(1)}L</div>
                          <div className="text-sm text-gray-500">{item.percentage}%</div>
                        </div>
                      </div>
                      <Progress value={item.percentage} className="h-2" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Academic Outcomes */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="h-5 w-5 text-blue-600" />
                  Academic Outcomes
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="text-center p-4 bg-blue-50 rounded-lg">
                    <div className="text-2xl font-bold text-blue-600">{impactData.academicOutcomes.graduationRateImprovement}%</div>
                    <div className="text-sm text-blue-600">Graduation Rate Improvement</div>
                  </div>
                  <div className="text-center p-4 bg-green-50 rounded-lg">
                    <div className="text-2xl font-bold text-green-600">{impactData.academicOutcomes.scholarshipRecipients}</div>
                    <div className="text-sm text-green-600">Scholarship Recipients</div>
                  </div>
                  <div className="text-center p-4 bg-purple-50 rounded-lg">
                    <div className="text-2xl font-bold text-purple-600">{impactData.academicOutcomes.researchProjectsFunded}</div>
                    <div className="text-sm text-purple-600">Research Projects Funded</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Project Milestones */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-green-600" />
                  Project Milestones
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {impactData.milestones.map((milestone, index) => (
                    <div key={milestone.id} className="flex items-start gap-3 p-3 rounded-lg bg-gray-50">
                      {getStatusIcon(milestone.status)}
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <h4 className="font-medium">{milestone.title}</h4>
                          <Badge className={getStatusColor(milestone.status)}>
                            {milestone.status}
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-600 mt-1">{milestone.description}</p>
                        <p className="text-xs text-gray-500 mt-1">
                          {milestone.status === 'upcoming' ? 'Expected: ' : 'Completed: '}
                          {new Date(milestone.completedAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Student Testimonials */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-indigo-600" />
                  Student Testimonials
                </CardTitle>
                <CardDescription>Hear from the students your donation has helped</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {impactData.beneficiaries.map((student) => (
                    <div key={student.id} className="p-4 border rounded-lg bg-gradient-to-br from-indigo-50 to-purple-50">
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 bg-indigo-600 rounded-full flex items-center justify-center text-white font-bold">
                          {student.name.charAt(0)}
                        </div>
                        <div className="flex-1">
                          <h4 className="font-medium">{student.name}</h4>
                          <p className="text-sm text-gray-600">{student.course} • {student.year}</p>
                          <blockquote className="mt-2 text-sm italic text-gray-700">
                            "{student.testimonial}"
                          </blockquote>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Actions */}
            <div className="flex gap-3 pt-4 border-t">
              <Button className="flex-1" variant="outline" onClick={handleDownloadPDF}>
                <Download className="h-4 w-4 mr-2" />
                Download Full Report
              </Button>
              <Button onClick={onClose} className="flex-1">
                Close Report
              </Button>
            </div>
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  )
}