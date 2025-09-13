import { Badge } from "@/components/ui/badge"

export function StatsSection() {
  const stats = [
    { number: "$2.5M+", label: "Funds Tracked", description: "Total transparency" },
    { number: "500+", label: "Organizations", description: "Trust our platform" },
    { number: "99.9%", label: "Uptime", description: "Reliable service" },
    { number: "24/7", label: "Support", description: "Always available" },
  ]

  return (
    <section className="py-20 bg-gradient-to-r from-secondary/5 to-accent/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <div className="opacity-0 animate-fade-in-up">
            <Badge variant="secondary" className="mb-4">
              Trusted Platform
            </Badge>
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">Numbers that speak for themselves</h2>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map((stat, index) => (
            <div
              key={stat.label}
              className={`text-center opacity-0 animate-fade-in-up`}
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="text-3xl md:text-4xl font-bold text-secondary mb-2">{stat.number}</div>
              <div className="text-lg font-semibold text-foreground mb-1">{stat.label}</div>
              <div className="text-sm text-muted-foreground">{stat.description}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
