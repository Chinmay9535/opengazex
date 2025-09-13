import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Users, BarChart3, Shield, Globe, ArrowRight, CheckCircle } from "lucide-react"
import Link from "next/link"

export default function FeaturesPage() {
  const featureCategories = [
    {
      title: "Role-Based Dashboards",
      description: "Tailored interfaces for every stakeholder",
      icon: Users,
      features: [
        "Donor tracking and impact visualization",
        "College fund management and reporting",
        "Student scholarship and aid monitoring",
        "Department budget allocation tracking",
        "Committee expense management",
        "Contractor payment verification",
        "Vendor invoice and payment tracking",
      ],
    },
    {
      title: "Real-Time Analytics",
      description: "Live insights and comprehensive reporting",
      icon: BarChart3,
      features: [
        "Interactive charts and visualizations",
        "Fund flow tracking and mapping",
        "Impact measurement and ROI analysis",
        "Spending pattern identification",
        "Budget vs actual comparisons",
        "Predictive analytics and forecasting",
        "Custom report generation",
      ],
    },
    {
      title: "Security & Compliance",
      description: "Bank-level security with full audit trails",
      icon: Shield,
      features: [
        "End-to-end encryption",
        "Immutable transaction records",
        "Multi-factor authentication",
        "Role-based access control",
        "Compliance reporting (SOX, GAAP)",
        "Regular security audits",
        "Data backup and recovery",
      ],
    },
    {
      title: "Transparency Tools",
      description: "Public accountability and stakeholder engagement",
      icon: Globe,
      features: [
        "Public transparency portal",
        "Stakeholder communication tools",
        "Impact story sharing",
        "Beneficiary feedback collection",
        "Community engagement features",
        "Social media integration",
        "Public reporting dashboards",
      ],
    },
  ]

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main>
        {/* Hero Section */}
        <section className="py-20 lg:py-32 bg-gradient-to-br from-background to-muted/30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <Badge variant="secondary" className="mb-4">
              Features
            </Badge>
            <h1 className="text-4xl md:text-6xl font-bold text-foreground mb-6 text-balance">
              Powerful tools for
              <span className="text-secondary block">complete transparency</span>
            </h1>
            <p className="text-xl text-muted-foreground mb-8 max-w-3xl mx-auto text-pretty">
              Everything you need to track, manage, and visualize financial flows with unprecedented transparency and
              accountability.
            </p>
            <Link href="/register">
              <Button size="lg" className="text-lg px-8 py-6">
                Start Free Trial
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </div>
        </section>

        {/* Feature Categories */}
        <section className="py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid gap-16">
              {featureCategories.map((category, index) => (
                <div
                  key={category.title}
                  className={`grid lg:grid-cols-2 gap-12 items-center ${index % 2 === 1 ? "lg:grid-flow-col-dense" : ""}`}
                >
                  <div className={index % 2 === 1 ? "lg:col-start-2" : ""}>
                    <div className="flex items-center mb-4">
                      <div className="bg-secondary/10 p-3 rounded-lg mr-4">
                        <category.icon className="h-6 w-6 text-secondary" />
                      </div>
                      <Badge variant="outline">{category.title}</Badge>
                    </div>
                    <h2 className="text-3xl font-bold text-foreground mb-4">{category.description}</h2>
                    <div className="space-y-3">
                      {category.features.map((feature) => (
                        <div key={feature} className="flex items-start">
                          <CheckCircle className="h-5 w-5 text-secondary mr-3 mt-0.5 flex-shrink-0" />
                          <span className="text-muted-foreground">{feature}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className={index % 2 === 1 ? "lg:col-start-1" : ""}>
                    <Card className="p-8 bg-gradient-to-br from-card to-muted/30 border-border/50">
                      <div className="aspect-video bg-muted/50 rounded-lg flex items-center justify-center">
                        <category.icon className="h-16 w-16 text-muted-foreground/50" />
                      </div>
                    </Card>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 bg-gradient-to-r from-secondary/5 to-accent/5">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-6">
              Ready to transform your transparency?
            </h2>
            <p className="text-xl text-muted-foreground mb-8">
              Join hundreds of organizations already using Transparency Portal
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/register">
                <Button size="lg" className="text-lg px-8 py-6">
                  Get Started Free
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link href="/contact">
                <Button variant="outline" size="lg" className="text-lg px-8 py-6 bg-transparent">
                  Contact Sales
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
