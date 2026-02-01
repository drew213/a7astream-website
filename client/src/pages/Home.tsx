import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles, Zap, Shield, TrendingUp, Users, Globe, Award, Rocket, Menu, X } from "lucide-react";
import { useState } from "react";
import { Link } from "wouter";

export default function Home() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  const fadeInUp = {
    initial: { opacity: 0, y: 60 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6, ease: "easeOut" }
  };

  const staggerContainer = {
    animate: {
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const betaPerks = [
    {
      icon: Zap,
      title: "Zero Platform Fees",
      description: "Beta partners enjoy 0% platform fees for the first 12 months after launch."
    },
    {
      icon: Sparkles,
      title: "Early Access Features",
      description: "Be the first to access new features and shape the platform's development."
    },
    {
      icon: Shield,
      title: "Priority Support",
      description: "Dedicated support team to ensure smooth onboarding and integration."
    },
    {
      icon: Users,
      title: "Co-Development Input",
      description: "Direct influence on feature roadmap and platform capabilities."
    },
    {
      icon: Award,
      title: "Founding Partner Status",
      description: "Recognition as a founding partner with prominent platform placement."
    },
    {
      icon: TrendingUp,
      title: "Preferential Terms",
      description: "Lock in favorable revenue share terms that extend beyond beta."
    }
  ];

  const investorMetrics = [
    { label: "Market Size", value: "$247B", description: "Global streaming market by 2027" },
    { label: "Growth Rate", value: "21.3%", description: "Projected CAGR 2023-2027" },
    { label: "Target Studios", value: "10K+", description: "Independent studios worldwide" },
    { label: "Beta Slots", value: "50", description: "Limited founding partner positions" }
  ];

  return (
    <div className="min-h-screen">
      {/* Navigation */}
      <motion.nav 
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-lg border-b border-border"
      >
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <img src="/logo.png" alt="A7Astream" className="h-12 w-auto" />
            </div>
            <div className="hidden md:flex items-center space-x-8">
              <a href="#about" className="text-foreground/70 hover:text-foreground transition-colors">Vision</a>
              <a href="#beta" className="text-foreground/70 hover:text-foreground transition-colors">Beta Program</a>
              <a href="#investors" className="text-foreground/70 hover:text-foreground transition-colors">Investors</a>
              <Link href="/register">
                <Button variant="default" size="sm">Join Beta</Button>
              </Link>
            </div>
            
            {/* Mobile menu button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 text-foreground hover:text-primary transition-colors"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
          
          {/* Mobile menu */}
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="md:hidden mt-4 pb-4 border-t border-border pt-4"
            >
              <div className="flex flex-col space-y-4">
                <a
                  href="#about"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-foreground/70 hover:text-foreground transition-colors py-2"
                >
                  Vision
                </a>
                <a
                  href="#beta"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-foreground/70 hover:text-foreground transition-colors py-2"
                >
                  Beta Program
                </a>
                <a
                  href="#investors"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-foreground/70 hover:text-foreground transition-colors py-2"
                >
                  Investors
                </a>
                <Link href="/register" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="default" className="w-full">Join Beta</Button>
                </Link>
              </div>
            </motion.div>
          )}
        </div>

      </motion.nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-background" />
        <div className="container relative">
          <motion.div 
            className="max-w-4xl mx-auto text-center"
            initial="initial"
            animate="animate"
            variants={staggerContainer}
          >
            <motion.div variants={fadeInUp} className="inline-flex items-center space-x-2 bg-primary/10 text-primary px-4 py-2 rounded-full mb-6">
              <Rocket className="w-4 h-4" />
              <span className="text-sm font-medium">Coming Soon • Beta Launch 2026</span>
            </motion.div>
            
            <motion.h1 
              variants={fadeInUp}
              className="text-4xl sm:text-5xl md:text-7xl font-bold mb-6 leading-tight px-4 sm:px-0"
            >
              The Future of
              <br />
              <span className="bg-gradient-to-r from-primary to-primary bg-clip-text text-transparent">
                Content Streaming
              </span>
            </motion.h1>
            
            <motion.p 
              variants={fadeInUp}
              className="text-base sm:text-lg md:text-xl text-foreground/70 mb-8 max-w-2xl mx-auto px-4 sm:px-0"
            >
              A7Astream is building the next-generation streaming platform that empowers independent studios 
              to distribute premium content globally without prohibitive costs or technical barriers.
            </motion.p>
            
            <motion.div 
              variants={fadeInUp}
              className="flex flex-col sm:flex-row items-center justify-center gap-4 px-4 sm:px-0"
            >
              <Link href="/register" className="w-full sm:w-auto">
                <Button size="lg" className="text-base sm:text-lg px-6 sm:px-8 group w-full sm:w-auto">
                  Register for Beta Access
                  <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
              <Link href="/nda" className="w-full sm:w-auto">
                <Button size="lg" variant="outline" className="text-base sm:text-lg px-6 sm:px-8 w-full sm:w-auto">
                  Investors: Sign NDA
                </Button>
              </Link>
            </motion.div>
            <motion.p variants={fadeInUp} className="text-sm text-foreground/60 mt-4">
              * Beta registration includes NDA signing
            </motion.p>
          </motion.div>
        </div>
        
        {/* Animated background elements */}
        <div className="absolute top-1/4 left-10 w-72 h-72 bg-primary/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-10 w-96 h-96 bg-primary/10 rounded-full blur-3xl animate-pulse delay-1000" />
      </section>

      {/* Vision Section */}
      <section id="about" className="py-20 bg-muted/30">
        <div className="container">
          <motion.div
            initial="initial"
            whileInView="animate"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
            className="max-w-4xl mx-auto"
          >
            <motion.div variants={fadeInUp} className="text-center mb-12">
              <h2 className="text-4xl md:text-5xl font-bold mb-4">Our Vision</h2>
              <p className="text-xl text-foreground/70">
                Democratizing premium content distribution for independent studios
              </p>
            </motion.div>

            <motion.div variants={fadeInUp} className="grid md:grid-cols-3 gap-6 mb-12">
              <Card className="border-2 hover:border-primary/50 transition-colors">
                <CardHeader>
                  <Globe className="w-12 h-12 text-primary mb-4" />
                  <CardTitle>Global Reach</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-base">
                    Enterprise-grade CDN infrastructure delivering content to audiences worldwide 
                    with minimal latency and maximum reliability.
                  </CardDescription>
                </CardContent>
              </Card>

              <Card className="border-2 hover:border-primary/50 transition-colors">
                <CardHeader>
                  <Zap className="w-12 h-12 text-primary mb-4" />
                  <CardTitle>Studio-First Approach</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-base">
                    Built specifically for independent studios with transparent pricing, 
                    fair revenue sharing, and complete content control.
                  </CardDescription>
                </CardContent>
              </Card>

              <Card className="border-2 hover:border-primary/50 transition-colors">
                <CardHeader>
                  <Shield className="w-12 h-12 text-primary mb-4" />
                  <CardTitle>Premium Protection</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-base">
                    Advanced DRM, content security, and analytics to protect your 
                    intellectual property and understand your audience.
                  </CardDescription>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div variants={fadeInUp} className="bg-card border-2 border-border rounded-xl p-8">
              <h3 className="text-2xl font-bold mb-4">What We're Building</h3>
              <p className="text-foreground/70 mb-6">
                A7Astream is developing a comprehensive streaming platform that combines cutting-edge technology 
                with studio-friendly business terms. Our platform will feature adaptive bitrate streaming, 
                real-time analytics, multi-DRM support, and seamless integration with existing production workflows. 
                We're leveraging modern codecs and optimization techniques to reduce bandwidth costs while maintaining 
                exceptional quality. The platform is designed to scale from small independent productions to 
                large-scale content libraries, with flexible API access for custom implementations.
              </p>
              <div className="flex flex-wrap gap-3">
                {["Adaptive Streaming", "Real-time Analytics", "Multi-DRM", "API-First", "Global CDN", "Studio Dashboard"].map((tech) => (
                  <span key={tech} className="px-4 py-2 bg-primary/10 text-primary rounded-full text-sm font-medium">
                    {tech}
                  </span>
                ))}
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Beta Program Section */}
      <section id="beta" className="py-20">
        <div className="container">
          <motion.div
            initial="initial"
            whileInView="animate"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
          >
            <motion.div variants={fadeInUp} className="text-center mb-12">
              <h2 className="text-4xl md:text-5xl font-bold mb-4">Founding Partner Program</h2>
              <p className="text-xl text-foreground/70 max-w-2xl mx-auto">
                Join our exclusive beta program and shape the future of content streaming as a founding partner
              </p>
            </motion.div>

            <motion.div 
              variants={staggerContainer}
              className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto"
            >
              {betaPerks.map((perk, index) => (
                <motion.div key={index} variants={fadeInUp}>
                  <Card className="h-full border-2 hover:border-primary/50 hover:shadow-lg transition-all">
                    <CardHeader>
                      <perk.icon className="w-10 h-10 text-primary mb-3" />
                      <CardTitle className="text-xl">{perk.title}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <CardDescription className="text-base">{perk.description}</CardDescription>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </motion.div>

            <motion.div variants={fadeInUp} className="text-center mt-12">
              <Link href="/register">
                <Button size="lg" className="text-lg px-8">
                  Register Your Studio
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </Link>
              <p className="text-sm text-foreground/60 mt-4">Limited to 50 founding partners • Beta launch Q2 2026 • NDA required</p>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Investor Section */}
      <section id="investors" className="py-20 bg-muted/30">
        <div className="container">
          <motion.div
            initial="initial"
            whileInView="animate"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
            className="max-w-5xl mx-auto"
          >
            <motion.div variants={fadeInUp} className="text-center mb-12">
              <h2 className="text-4xl md:text-5xl font-bold mb-4">Investment Opportunity</h2>
              <p className="text-xl text-foreground/70">
                Positioned to capture significant market share in the rapidly growing streaming sector
              </p>
            </motion.div>

            <motion.div variants={fadeInUp} className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-12">
              {investorMetrics.map((metric, index) => (
                <Card key={index} className="text-center border-2">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-3xl md:text-4xl text-primary">{metric.value}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="font-semibold mb-1">{metric.label}</p>
                    <p className="text-sm text-foreground/60">{metric.description}</p>
                  </CardContent>
                </Card>
              ))}
            </motion.div>

            <motion.div variants={fadeInUp} className="bg-card border-2 border-border rounded-xl p-8 mb-8">
              <h3 className="text-2xl font-bold mb-4">Market Opportunity</h3>
              <p className="text-foreground/70 mb-4">
                The global streaming market is projected to reach $247 billion by 2027, growing at 21.3% CAGR. 
                Independent studios represent a massive underserved segment, facing high barriers to entry with 
                existing platforms that charge 30-50% revenue shares and offer limited technical support.
              </p>
              <p className="text-foreground/70">
                A7Astream addresses this gap by providing enterprise-grade infrastructure at accessible price points, 
                with transparent pricing models and studio-friendly terms. Our technology approach reduces operational 
                costs significantly while delivering performance that rivals major platforms, creating a compelling 
                value proposition for both studios and investors.
              </p>
            </motion.div>

            <motion.div variants={fadeInUp} className="bg-gradient-to-br from-primary/10 to-primary/10 border-2 border-primary/20 rounded-xl p-8 text-center">
              <h3 className="text-2xl font-bold mb-4">Interested in Learning More?</h3>
              <p className="text-foreground/70 mb-6 max-w-2xl mx-auto">
                We're currently engaging with strategic investors who share our vision. Sign our NDA to receive 
                detailed information including our full business plan, technical architecture, and financial projections.
              </p>
              <Link href="/nda">
                <Button size="lg" className="text-lg px-8">
                  Sign NDA & Access Investor Materials
                </Button>
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-border">
        <div className="container">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div className="flex items-center space-x-2 mb-4 md:mb-0">
              <div className="w-8 h-8 bg-gradient-to-br from-primary to-primary rounded-lg flex items-center justify-center">
                <span className="text-white font-bold">A7</span>
              </div>
              <span className="text-xl font-bold">A7Astream</span>
            </div>
            <div className="flex items-center space-x-6">
              <Link href="/register" className="text-foreground/70 hover:text-foreground transition-colors">
                Register Interest
              </Link>
              <Link href="/nda" className="text-foreground/70 hover:text-foreground transition-colors">
                Sign NDA
              </Link>
              <Link href="/admin" className="text-foreground/70 hover:text-foreground transition-colors">
                Admin
              </Link>
            </div>
          </div>
          <div className="text-center mt-8 text-sm text-foreground/60">
            © 2026 A7Astream. All rights reserved. • Pre-Launch Information
          </div>
        </div>
      </footer>
    </div>
  );
}
