import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ArrowRight, Shield, Eye, TrendingUp, Play, MapPin, Users, Building2 } from "lucide-react"

export function HeroSection() {
  return (
    <section className="relative min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-muted/20 to-primary/5 overflow-hidden">
      <div className="absolute inset-0">
        <div className="absolute top-20 left-10 w-96 h-96 bg-primary/10 rounded-full blur-3xl animate-float"></div>
        <div className="absolute bottom-20 right-10 w-80 h-80 bg-secondary/10 rounded-full blur-3xl animate-float delay-700"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-accent/5 rounded-full blur-3xl"></div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 pt-20">
        <div className="text-center">
          <div className="opacity-0 animate-slide-in-up">
            <div className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-primary/10 to-secondary/10 border border-primary/20 text-primary rounded-full text-sm font-medium mb-8 backdrop-blur-sm">
              <MapPin className="w-4 h-4 mr-2" />
              Transforming Education Finance Across India
              <span className="ml-2 px-2 py-1 bg-primary text-white text-xs rounded-full">LIVE</span>
            </div>

            <h1 className="text-5xl md:text-7xl lg:text-8xl font-bold mb-8 text-balance">
              <span className="text-foreground">Welcome to</span>
              <span className="block bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent mt-2">
                OpenGazeX
              </span>
              <span className="block text-2xl md:text-4xl lg:text-5xl text-muted-foreground mt-4 font-medium">
                Google Maps for Money in Education
              </span>
            </h1>
          </div>

          <div className="opacity-0 animate-slide-in-up delay-200">
            <p className="text-xl md:text-2xl text-muted-foreground mb-12 max-w-4xl mx-auto text-pretty leading-relaxed">
              Track every rupee, visualize every impact. Complete transparency from donors to students across Indian
              educational institutions with real-time insights that build trust and accountability.
            </p>
          </div>

          <div className="opacity-0 animate-slide-in-up delay-300">
            <div className="flex flex-col sm:flex-row gap-6 justify-center items-center mb-20">
              <Link href="/register">
                <Button
                  size="lg"
                  className="text-lg px-10 py-6 btn-modern gradient-primary animate-glow hover:scale-105 transition-all duration-300"
                >
                  Start Your Journey
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link href="/login">
                <Button
                  variant="outline"
                  size="lg"
                  className="text-lg px-10 py-6 border-2 border-primary/20 hover:border-primary/40 hover:bg-primary/5 transition-all duration-300 bg-transparent"
                >
                  Access Dashboard
                </Button>
              </Link>
              <Button
                variant="ghost"
                size="lg"
                className="text-lg px-8 py-6 text-primary hover:text-primary/80 hover:bg-primary/5 transition-all duration-300"
              >
                <Play className="mr-2 h-5 w-5" />
                Watch Demo
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            <div className="opacity-0 animate-scale-in delay-200 group">
              <div className="bg-gradient-card border border-border/50 rounded-2xl p-8 hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 backdrop-blur-sm">
                <div className="bg-gradient-to-br from-primary to-primary/80 p-4 rounded-2xl mb-6 w-fit mx-auto group-hover:scale-110 transition-transform duration-300 shadow-lg">
                  <Shield className="h-10 w-10 text-white" />
                </div>
                <h3 className="text-xl font-bold mb-4 text-foreground">Bank-Grade Security</h3>
                <p className="text-muted-foreground leading-relaxed">
                  RBI-compliant security with complete audit trails for educational fund management
                </p>
              </div>
            </div>

            <div className="opacity-0 animate-scale-in delay-300 group">
              <div className="bg-gradient-card border border-border/50 rounded-2xl p-8 hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 backdrop-blur-sm">
                <div className="bg-gradient-to-br from-secondary to-secondary/80 p-4 rounded-2xl mb-6 w-fit mx-auto group-hover:scale-110 transition-transform duration-300 shadow-lg">
                  <Eye className="h-10 w-10 text-white" />
                </div>
                <h3 className="text-xl font-bold mb-4 text-foreground">Complete Transparency</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Track every rupee from donor to student with real-time visibility across institutions
                </p>
              </div>
            </div>

            <div className="opacity-0 animate-scale-in delay-500 group">
              <div className="bg-gradient-card border border-border/50 rounded-2xl p-8 hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 backdrop-blur-sm">
                <div className="bg-gradient-to-br from-accent to-accent/80 p-4 rounded-2xl mb-6 w-fit mx-auto group-hover:scale-110 transition-transform duration-300 shadow-lg">
                  <TrendingUp className="h-10 w-10 text-white" />
                </div>
                <h3 className="text-xl font-bold mb-4 text-foreground">Impact Analytics</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Measure educational outcomes and visualize donation impact with detailed insights
                </p>
              </div>
            </div>
          </div>

          <div className="opacity-0 animate-slide-in-up delay-700 mt-20">
            <div className="flex flex-col sm:flex-row items-center justify-center gap-8 text-muted-foreground">
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-primary" />
                <span className="font-medium">500+ Institutions</span>
              </div>
              <div className="flex items-center gap-2">
                <Building2 className="h-5 w-5 text-primary" />
                <span className="font-medium">₹50+ Crores Tracked</span>
              </div>
              <div className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-primary" />
                <span className="font-medium">RBI Compliant</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
