import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowRight, Target, Users, Globe, Award } from "lucide-react"
import Link from "next/link"

export default function AboutPage() {
  const values = [
    {
      icon: Target,
      title: "Transparency First",
      description: "We believe every dollar should be traceable and every impact measurable.",
    },
    {
      icon: Users,
      title: "Stakeholder Focused",
      description: "Built for donors, institutions, and beneficiaries to work together effectively.",
    },
    {
      icon: Globe,
      title: "Global Impact",
      description: "Enabling transparency in funding across organizations worldwide.",
    },
    {
      icon: Award,
      title: "Trust & Integrity",
      description: "Maintaining the highest standards of security and ethical practices.",
    },
  ]

  const team = [
    {
      name: "Sarah Chen",
      role: "CEO & Co-Founder",
      bio: "Former McKinsey consultant with 10+ years in nonprofit sector transformation.",
    },
    {
      name: "Michael Rodriguez",
      role: "CTO & Co-Founder",
      bio: "Ex-Google engineer specializing in financial technology and security systems.",
    },
    {
      name: "Dr. Priya Patel",
      role: "Head of Impact",
      bio: "PhD in Development Economics, former World Bank program manager.",
    },
    {
      name: "James Wilson",
      role: "Head of Security",
      bio: "Cybersecurity expert with experience at major financial institutions.",
    },
  ]

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main>
        {/* Hero Section */}
        <section className="py-20 lg:py-32 bg-gradient-to-br from-background to-muted/30">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <Badge variant="secondary" className="mb-4">
              About Us
            </Badge>
            <h1 className="text-4xl md:text-6xl font-bold text-foreground mb-6 text-balance">
              Building trust through
              <span className="text-secondary block">radical transparency</span>
            </h1>
            <p className="text-xl text-muted-foreground mb-8 text-pretty">
              We're on a mission to make financial transparency accessible, actionable, and impactful for organizations
              worldwide.
            </p>
          </div>
        </section>

        {/* Mission Section */}
        <section className="py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-6">Our Mission</h2>
                <p className="text-lg text-muted-foreground mb-6 leading-relaxed">
                  In a world where trust in institutions is declining, we believe transparency is the foundation of
                  accountability. Transparency Portal was born from the simple idea that every stakeholder should know
                  exactly where their money goes and what impact it creates.
                </p>
                <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
                  We're building the infrastructure for a more transparent world, one organization at a time.
                </p>
                <Link href="/contact">
                  <Button size="lg">
                    Join Our Mission
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </Link>
              </div>
              <div>
                <Card className="p-8 bg-gradient-to-br from-secondary/5 to-accent/5">
                  <div className="aspect-square bg-muted/30 rounded-lg flex items-center justify-center">
                    <Globe className="h-24 w-24 text-secondary/50" />
                  </div>
                </Card>
              </div>
            </div>
          </div>
        </section>

        {/* Values Section */}
        <section className="py-20 bg-muted/30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-6">Our Values</h2>
              <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
                The principles that guide everything we do
              </p>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
              {values.map((value) => (
                <Card key={value.title} className="text-center p-6 hover:shadow-lg transition-shadow">
                  <CardContent className="pt-6">
                    <div className="bg-secondary/10 p-4 rounded-full w-fit mx-auto mb-4">
                      <value.icon className="h-8 w-8 text-secondary" />
                    </div>
                    <h3 className="text-lg font-semibold mb-3">{value.title}</h3>
                    <p className="text-muted-foreground text-sm leading-relaxed">{value.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Team Section */}
        <section className="py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-6">Meet Our Team</h2>
              <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
                Experienced leaders committed to transparency and impact
              </p>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
              {team.map((member) => (
                <Card key={member.name} className="text-center p-6">
                  <CardContent className="pt-6">
                    <div className="w-20 h-20 bg-gradient-to-br from-secondary/20 to-accent/20 rounded-full mx-auto mb-4 flex items-center justify-center">
                      <Users className="h-8 w-8 text-secondary" />
                    </div>
                    <h3 className="text-lg font-semibold mb-1">{member.name}</h3>
                    <p className="text-secondary text-sm font-medium mb-3">{member.role}</p>
                    <p className="text-muted-foreground text-sm leading-relaxed">{member.bio}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 bg-gradient-to-r from-secondary/5 to-accent/5">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-6">Ready to join us?</h2>
            <p className="text-xl text-muted-foreground mb-8">Be part of the transparency revolution</p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/register">
                <Button size="lg" className="text-lg px-8 py-6">
                  Get Started
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link href="/contact">
                <Button variant="outline" size="lg" className="text-lg px-8 py-6 bg-transparent">
                  Contact Us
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
