import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Users, BarChart3, Shield, Globe, Zap, ArrowRight, DollarSign } from "lucide-react"

export function FeaturesSection() {
  const features = [
    {
      icon: Users,
      title: "Multi-Role Dashboard",
      description:
        "Separate interfaces for donors, colleges, students, departments, committees, contractors, and vendors.",
      badge: "Role-Based",
    },
    {
      icon: BarChart3,
      title: "Real-Time Analytics",
      description: "Live tracking of fund allocation, spending patterns, and impact metrics with interactive charts.",
      badge: "Analytics",
    },
    {
      icon: Shield,
      title: "Audit Trail",
      description: "Complete transaction history with immutable records and compliance reporting.",
      badge: "Security",
    },
    {
      icon: Globe,
      title: "Global Transparency",
      description: "Public transparency portal for stakeholders to view fund utilization and outcomes.",
      badge: "Public",
    },
    {
      icon: Zap,
      title: "Instant Notifications",
      description: "Real-time alerts for fund transfers, milestone achievements, and important updates.",
      badge: "Real-Time",
    },
    {
      icon: DollarSign,
      title: "Impact Measurement",
      description: "Quantify social impact with metrics, beneficiary feedback, and outcome tracking.",
      badge: "Impact",
    },
  ]

  return (
    <section className="py-20 lg:py-32 bg-muted/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <div className="opacity-0 animate-fade-in-up">
            <Badge variant="secondary" className="mb-4">
              Features
            </Badge>
            <h2 className="text-3xl md:text-5xl font-bold text-foreground mb-6 text-balance">
              Everything you need for
              <span className="text-secondary block">complete transparency</span>
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto text-pretty">
              Powerful tools designed for every stakeholder in the funding ecosystem
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <div
              key={feature.title}
              className={`opacity-0 animate-fade-in-up group`}
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <Card className="h-full hover:shadow-lg transition-all duration-300 hover:-translate-y-1 border-border/50">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="bg-gradient-to-br from-secondary/10 to-secondary/5 p-3 rounded-lg group-hover:scale-110 transition-transform duration-300">
                      <feature.icon className="h-6 w-6 text-secondary" />
                    </div>
                    <Badge variant="outline" className="text-xs">
                      {feature.badge}
                    </Badge>
                  </div>
                  <h3 className="text-lg font-semibold mb-2 group-hover:text-secondary transition-colors">
                    {feature.title}
                  </h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{feature.description}</p>
                  <div className="mt-4 flex items-center text-secondary text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                    Learn more <ArrowRight className="ml-1 h-3 w-3" />
                  </div>
                </CardContent>
              </Card>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
