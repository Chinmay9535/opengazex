import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Star, Quote } from "lucide-react"

export function TestimonialsSection() {
  const testimonials = [
    {
      name: "Dr. Priya Sharma",
      role: "Vice Chancellor",
      institution: "Delhi University",
      content:
        "OpenGazeX has revolutionized how we manage and report our funding. Complete transparency has increased donor confidence by 300%.",
      rating: 5,
      avatar: "/indian-woman-professor.jpg",
    },
    {
      name: "Rajesh Kumar",
      role: "Education Philanthropist",
      institution: "Kumar Foundation",
      content:
        "Finally, I can see exactly where every rupee goes. The real-time tracking and impact measurement is exactly what we needed.",
      rating: 5,
      avatar: "/indian-businessman-donor.jpg",
    },
    {
      name: "Anita Patel",
      role: "Student Representative",
      institution: "IIT Mumbai",
      content:
        "As students, we now have complete visibility into how our fees and scholarships are utilized. It's empowering and builds trust.",
      rating: 5,
      avatar: "/indian-female-student.png",
    },
  ]

  return (
    <section className="py-20 lg:py-32 bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <div className="opacity-0 animate-fade-in-up">
            <Badge variant="secondary" className="mb-4">
              Testimonials
            </Badge>
            <h2 className="text-3xl md:text-5xl font-bold text-foreground mb-6 text-balance">
              Trusted by India's leading
              <span className="text-secondary block">educational institutions</span>
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto text-pretty">
              See what our users say about transforming financial transparency
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <div
              key={testimonial.name}
              className="opacity-0 animate-fade-in-up"
              style={{ animationDelay: `${index * 0.2}s` }}
            >
              <Card className="h-full hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
                <CardContent className="p-6">
                  <div className="flex items-center mb-4">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    ))}
                  </div>
                  <Quote className="h-8 w-8 text-secondary/20 mb-4" />
                  <p className="text-muted-foreground mb-6 leading-relaxed">"{testimonial.content}"</p>
                  <div className="flex items-center">
                    <img
                      src={testimonial.avatar || "/placeholder.svg"}
                      alt={testimonial.name}
                      className="h-12 w-12 rounded-full mr-4"
                    />
                    <div>
                      <p className="font-semibold text-foreground">{testimonial.name}</p>
                      <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                      <p className="text-xs text-secondary">{testimonial.institution}</p>
                    </div>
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
