"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
    Brain,
    BookOpen,
    FileText,
    Layers,
    Zap,
    BarChart3,
    ArrowRight,
    Clock,
    Target,
    TrendingUp,
    Image as ImageIcon,
} from "lucide-react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

const quickActions = [
    {
        href: "/dashboard/tutor",
        icon: Brain,
        label: "AI Tutor",
        desc: "Ask anything",
        color: "from-sky-500 to-blue-600",
    },
    {
        href: "/dashboard/planner",
        icon: BookOpen,
        label: "Study Plan",
        desc: "Your roadmap",
        color: "from-teal-500 to-emerald-600",
    },
    {
        href: "/dashboard/documents",
        icon: FileText,
        label: "Documents",
        desc: "Upload & learn",
        color: "from-violet-500 to-purple-600",
    },
    {
        href: "/dashboard/flashcards",
        icon: Layers,
        label: "Flashcards",
        desc: "Active recall",
        color: "from-orange-500 to-red-500",
    },
    {
        href: "/dashboard/diagrams",
        icon: ImageIcon,
        label: "Diagrams",
        desc: "Visual learning",
        color: "from-pink-500 to-rose-600",
    },
    {
        href: "/dashboard/revision",
        icon: Zap,
        label: "Revision",
        desc: "Exam mode",
        color: "from-amber-500 to-yellow-600",
    },
];

const fadeUp = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
};

export default function DashboardPage() {
    const [analytics, setAnalytics] = useState<{
        overview: {
            studyTimeMinutes: number;
            topicsCovered: number;
            masteryScore: number;
            flashcardsDue: number;
            totalFlashcards: number;
            totalDocuments: number;
            totalRevisions: number;
        };
        weakChapters: { id: string; name: string; masteryScore: number }[];
        recentQuizzes: { id: string; topic: string; score: number; total: number }[];
    } | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch("/api/analytics")
            .then((r) => r.json())
            .then(setAnalytics)
            .catch(() => {})
            .finally(() => setLoading(false));
    }, []);

    const formatTime = (minutes: number) => {
        const h = Math.floor(minutes / 60);
        const m = minutes % 60;
        return `${h}h ${m}m`;
    };

    const stats = analytics
        ? [
              {
                  icon: Clock,
                  label: "Study Time",
                  value: formatTime(analytics.overview.studyTimeMinutes),
                  change: analytics.overview.studyTimeMinutes > 0 ? "Keep it up!" : "Start studying!",
              },
              {
                  icon: Target,
                  label: "Topics Covered",
                  value: String(analytics.overview.topicsCovered),
                  change:
                      analytics.overview.topicsCovered > 0
                          ? `${analytics.overview.totalDocuments} docs uploaded`
                          : "Add subjects first",
              },
              {
                  icon: TrendingUp,
                  label: "Mastery Score",
                  value: analytics.overview.masteryScore > 0 ? `${analytics.overview.masteryScore}%` : "—",
                  change:
                      analytics.overview.masteryScore > 0
                          ? `Based on ${analytics.overview.topicsCovered} quizzes`
                          : "Take quizzes to track",
              },
              {
                  icon: BarChart3,
                  label: "Flashcards Due",
                  value: String(analytics.overview.flashcardsDue),
                  change:
                      analytics.overview.totalFlashcards > 0
                          ? `${analytics.overview.totalFlashcards} total cards`
                          : "Generate cards",
              },
          ]
        : [];

    return (
        <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-8">
            {/* Welcome */}
            <motion.div {...fadeUp} transition={{ duration: 0.5 }}>
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl md:text-3xl font-bold">
                            Welcome back! 👋
                        </h1>
                        <p className="text-muted-foreground mt-1">
                            Ready to continue your study session?
                        </p>
                    </div>
                </div>
            </motion.div>

            {/* Stats Overview */}
            <motion.div
                {...fadeUp}
                transition={{ delay: 0.1, duration: 0.5 }}
                className="grid grid-cols-2 md:grid-cols-4 gap-4"
            >
                {loading
                    ? Array.from({ length: 4 }).map((_, i) => (
                          <Card key={i} className="border-border/50">
                              <CardContent className="p-4">
                                  <div className="flex items-center gap-3">
                                      <Skeleton className="w-10 h-10 rounded-xl" />
                                      <div className="space-y-2 flex-1">
                                          <Skeleton className="h-3 w-20" />
                                          <Skeleton className="h-6 w-12" />
                                      </div>
                                  </div>
                              </CardContent>
                          </Card>
                      ))
                    : stats.map((stat) => (
                    <Card
                        key={stat.label}
                        className="border-border/50 hover:shadow-md transition-shadow"
                    >
                        <CardContent className="p-4">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                                    <stat.icon className="w-5 h-5 text-primary" />
                                </div>
                                <div className="min-w-0">
                                    <p className="text-xs text-muted-foreground truncate">
                                        {stat.label}
                                    </p>
                                    <p className="text-xl font-bold">{stat.value}</p>
                                    <p className="text-[10px] text-muted-foreground truncate">
                                        {stat.change}
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </motion.div>

            {/* Quick Actions */}
            <motion.div {...fadeUp} transition={{ delay: 0.2, duration: 0.5 }}>
                <h2 className="text-lg font-semibold mb-4">Quick Actions</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                    {quickActions.map((action) => (
                        <Link key={action.href} href={action.href}>
                            <Card className="border-border/50 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 hover:-translate-y-1 transition-all duration-300 cursor-pointer group h-full">
                                <CardContent className="p-4 text-center">
                                    <div
                                        className={`w-12 h-12 rounded-xl bg-gradient-to-br ${action.color} flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform duration-300`}
                                    >
                                        <action.icon className="w-6 h-6 text-white" />
                                    </div>
                                    <p className="font-medium text-sm">{action.label}</p>
                                    <p className="text-xs text-muted-foreground mt-0.5">
                                        {action.desc}
                                    </p>
                                </CardContent>
                            </Card>
                        </Link>
                    ))}
                </div>
            </motion.div>

            {/* Recent Activity + Study Progress */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Study Progress */}
                <motion.div {...fadeUp} transition={{ delay: 0.3, duration: 0.5 }}>
                    <Card className="border-border/50">
                        <CardHeader>
                            <CardTitle className="text-lg">Study Progress</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="text-center py-8 text-muted-foreground">
                                <BookOpen className="w-12 h-12 mx-auto mb-3 opacity-30" />
                                <p className="font-medium">No subjects yet</p>
                                <p className="text-sm mt-1">
                                    Add your first subject to start tracking progress
                                </p>
                                <Link href="/dashboard/planner">
                                    <Button
                                        className="mt-4 bg-gradient-to-r from-sky-500 to-teal-500 hover:from-sky-600 hover:to-teal-600 text-white border-0"
                                        size="sm"
                                    >
                                        Setup Study Plan
                                        <ArrowRight className="ml-1 w-4 h-4" />
                                    </Button>
                                </Link>
                            </div>
                        </CardContent>
                    </Card>
                </motion.div>

                {/* AI Tutor Quick Start */}
                <motion.div {...fadeUp} transition={{ delay: 0.4, duration: 0.5 }}>
                    <Card className="border-border/50 bg-gradient-to-br from-sky-500/5 to-teal-500/5">
                        <CardHeader>
                            <CardTitle className="text-lg flex items-center gap-2">
                                <Brain className="w-5 h-5 text-primary" />
                                Quick AI Tutor
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-sm text-muted-foreground mb-4">
                                Jump into any topic and get instant AI-powered explanations,
                                quizzes, mnemonics, and more.
                            </p>
                            <div className="grid grid-cols-2 gap-2">
                                {[
                                    "Explain a Concept",
                                    "Generate MCQs",
                                    "Create Mnemonics",
                                    "Revision Sheet",
                                ].map((action) => (
                                    <Link key={action} href="/dashboard/tutor">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            className="w-full text-xs rounded-xl h-9"
                                        >
                                            {action}
                                        </Button>
                                    </Link>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </motion.div>
            </div>

            {/* Tip Bar */}
            <motion.div {...fadeUp} transition={{ delay: 0.5, duration: 0.5 }}>
                <div className="p-4 rounded-2xl bg-gradient-to-r from-violet-500/10 to-purple-500/10 border border-violet-500/10">
                    <div className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-lg bg-violet-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                            <Zap className="w-4 h-4 text-violet-500" />
                        </div>
                        <div>
                            <p className="font-medium text-sm">Pro Tip</p>
                            <p className="text-sm text-muted-foreground">
                                Upload your textbook pages in the Documents section — our AI can
                                answer questions directly from your study material.
                            </p>
                        </div>
                    </div>
                </div>
            </motion.div>
        </div>
    );
}
