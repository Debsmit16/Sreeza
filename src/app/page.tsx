"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  Brain,
  BookOpen,
  FileText,
  Sparkles,
  BarChart3,
  Zap,
  Camera,
  Layers,
  ArrowRight,
  GraduationCap,
  Shield,
  Smartphone,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { PWAInstallPrompt } from "@/components/pwa-install-prompt";

const fadeUp = {
  initial: { opacity: 0, y: 30 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6 },
};

const staggerContainer = {
  animate: { transition: { staggerChildren: 0.1 } },
};

const features = [
  {
    icon: Brain,
    title: "AI Tutor Mode",
    description:
      "Get instant explanations, mnemonics, flowcharts, and exam-oriented breakdowns for any medical topic.",
    color: "from-sky-500 to-blue-600",
  },
  {
    icon: BookOpen,
    title: "Smart Study Planner",
    description:
      "AI generates your personalized roadmap with spaced repetition cycles and high-yield topic prioritization.",
    color: "from-teal-500 to-emerald-600",
  },
  {
    icon: FileText,
    title: "Document Intelligence",
    description:
      "Upload textbook pages or PDFs. Ask questions, get summaries, extract definitions — powered by AI.",
    color: "from-violet-500 to-purple-600",
  },
  {
    icon: Camera,
    title: "OCR Book Scanner",
    description:
      "Snap a photo of any textbook page. Our OCR extracts, formats, and makes it AI-interactive.",
    color: "from-orange-500 to-red-500",
  },
  {
    icon: Layers,
    title: "Medical Diagrams",
    description:
      "Generate labeled medical diagrams — anatomy, pathways, cycles — ready for exam revision.",
    color: "from-pink-500 to-rose-600",
  },
  {
    icon: BarChart3,
    title: "Weakness Detection",
    description:
      "Tracks quiz scores, identifies weak areas, and auto-generates targeted revision quizzes.",
    color: "from-amber-500 to-yellow-600",
  },
  {
    icon: Zap,
    title: "Exam Night Mode",
    description:
      "24 hours before exam? Switch to rapid-fire MCQs, mnemonics, and high-yield summaries only.",
    color: "from-red-500 to-rose-600",
  },
  {
    icon: Sparkles,
    title: "Smart Flashcards",
    description:
      "Auto-generated Q&A and cloze cards with spaced repetition scheduling for maximum retention.",
    color: "from-indigo-500 to-blue-600",
  },
];

const stats = [
  { value: "10+", label: "AI Actions" },
  { value: "OCR", label: "Book Scanner" },
  { value: "SM-2", label: "Spaced Repetition" },
  { value: "PWA", label: "Mobile First" },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* NAVBAR */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-sky-500 to-teal-500 flex items-center justify-center">
                <GraduationCap className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold gradient-text">MedicoAI</span>
            </div>
            <div className="flex items-center gap-3">
              <Link href="/login">
                <Button variant="ghost" size="sm">
                  Login
                </Button>
              </Link>
              <Link href="/register">
                <Button
                  size="sm"
                  className="bg-gradient-to-r from-sky-500 to-teal-500 hover:from-sky-600 hover:to-teal-600 text-white border-0"
                >
                  Get Started
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* HERO SECTION */}
      <section className="relative pt-32 pb-20 px-4 overflow-hidden">
        {/* Background decorations */}
        <div className="absolute inset-0 medical-grid opacity-50" />
        <div className="absolute top-20 -right-40 w-96 h-96 bg-sky-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 -left-40 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl" />
        <div className="absolute top-40 left-1/2 w-64 h-64 bg-violet-500/5 rounded-full blur-3xl" />

        <div className="relative max-w-5xl mx-auto text-center">
          <motion.div {...fadeUp}>
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-8">
              <Sparkles className="w-4 h-4" />
              AI-Powered Medical Study Platform
            </div>
          </motion.div>

          <motion.h1
            {...fadeUp}
            transition={{ delay: 0.1, duration: 0.6 }}
            className="text-4xl sm:text-5xl md:text-7xl font-bold tracking-tight mb-6"
          >
            Study Medicine{" "}
            <span className="gradient-text">Smarter</span>
            <br />
            Not Harder
          </motion.h1>

          <motion.p
            {...fadeUp}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-10"
          >
            Your AI study companion that explains concepts, generates quizzes,
            scans textbooks, creates flashcards, and builds your personalized
            study roadmap — all in one app.
          </motion.p>

          <motion.div
            {...fadeUp}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link href="/register">
              <Button
                size="lg"
                className="w-full sm:w-auto bg-gradient-to-r from-sky-500 to-teal-500 hover:from-sky-600 hover:to-teal-600 text-white border-0 text-lg px-8 h-14 rounded-xl shadow-lg shadow-sky-500/25"
              >
                Start Studying Free
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </Link>
            <Link href="/login">
              <Button
                variant="outline"
                size="lg"
                className="w-full sm:w-auto text-lg px-8 h-14 rounded-xl"
              >
                Sign In
              </Button>
            </Link>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.6 }}
            className="mt-16 grid grid-cols-2 sm:grid-cols-4 gap-6 max-w-2xl mx-auto"
          >
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-2xl sm:text-3xl font-bold gradient-text">
                  {stat.value}
                </div>
                <div className="text-sm text-muted-foreground mt-1">
                  {stat.label}
                </div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* FEATURES SECTION */}
      <section className="py-20 px-4 relative">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">
              Everything You Need to{" "}
              <span className="gradient-text">Ace Your Exams</span>
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Eight powerful modules designed specifically for medical students.
              From first year anatomy to final year clinical prep.
            </p>
          </motion.div>

          <motion.div
            variants={staggerContainer}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {features.map((feature) => (
              <motion.div
                key={feature.title}
                variants={fadeUp}
                className="group relative p-6 rounded-2xl bg-card border border-border/50 hover:border-primary/30 transition-all duration-300 hover:shadow-lg hover:shadow-primary/5 hover:-translate-y-1"
              >
                <div
                  className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}
                >
                  <feature.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="font-semibold text-lg mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* WHY MEDICOAI */}
      <section className="py-20 px-4 bg-muted/30">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">
              Built for{" "}
              <span className="gradient-text-warm">Medical Students</span>
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                icon: Smartphone,
                title: "Mobile First PWA",
                desc: "Install on your phone like a native app. Study anywhere, anytime — even offline for flashcards.",
              },
              {
                icon: Shield,
                title: "Private & Secure",
                desc: "Your study data is encrypted and isolated. Nobody else can access your notes, quizzes, or progress.",
              },
              {
                icon: GraduationCap,
                title: "Exam-Optimized AI",
                desc: "Our prompts are tuned for medical exams. Get examiner-focused explanations and high-yield content.",
              },
            ].map((item, i) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
                className="text-center p-8 rounded-2xl glass-card"
              >
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-sky-500/10 to-teal-500/10 flex items-center justify-center mx-auto mb-5">
                  <item.icon className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-3">{item.title}</h3>
                <p className="text-muted-foreground">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA SECTION */}
      <section className="py-20 px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="max-w-4xl mx-auto text-center p-12 rounded-3xl bg-gradient-to-br from-sky-500/10 via-teal-500/5 to-violet-500/10 border border-primary/10"
        >
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">
            Ready to Transform Your Study Game?
          </h2>
          <p className="text-muted-foreground text-lg mb-8 max-w-xl mx-auto">
            Join thousands of medical students who study smarter with AI.
            Free to start, powerful from day one.
          </p>
          <Link href="/register">
            <Button
              size="lg"
              className="bg-gradient-to-r from-sky-500 to-teal-500 hover:from-sky-600 hover:to-teal-600 text-white border-0 text-lg px-10 h-14 rounded-xl shadow-lg shadow-sky-500/25"
            >
              Get Started Now
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </Link>
        </motion.div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-border py-8 px-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-gradient-to-br from-sky-500 to-teal-500 flex items-center justify-center">
              <GraduationCap className="w-4 h-4 text-white" />
            </div>
            <span className="font-semibold">MedicoAI</span>
          </div>
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} Matrix Digital Academy. All rights reserved.
          </p>
        </div>
      </footer>

      {/* PWA Install Prompt */}
      <PWAInstallPrompt />
    </div>
  );
}
