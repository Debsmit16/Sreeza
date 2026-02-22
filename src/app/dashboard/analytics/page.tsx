"use client";

import { motion } from "framer-motion";
import {
    BarChart3,
    TrendingUp,
    TrendingDown,
    Target,
    Brain,
    Clock,
    BookOpen,
    AlertTriangle,
    CheckCircle,
    XCircle,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";

const fadeUp = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
};

export default function AnalyticsPage() {
    return (
        <div className="p-4 md:p-8 max-w-6xl mx-auto">
            {/* Header */}
            <motion.div {...fadeUp} className="mb-6">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-yellow-600 flex items-center justify-center">
                        <BarChart3 className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold">Analytics & Weakness Detection</h1>
                        <p className="text-sm text-muted-foreground">
                            Track your progress, identify weak areas, and improve
                        </p>
                    </div>
                </div>
            </motion.div>

            {/* Overview Stats */}
            <motion.div
                {...fadeUp}
                transition={{ delay: 0.1 }}
                className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6"
            >
                {[
                    {
                        icon: Target,
                        label: "Overall Mastery",
                        value: "—",
                        color: "text-sky-500",
                        bg: "bg-sky-500/10",
                    },
                    {
                        icon: Brain,
                        label: "Quizzes Taken",
                        value: "0",
                        color: "text-violet-500",
                        bg: "bg-violet-500/10",
                    },
                    {
                        icon: Clock,
                        label: "Study Hours",
                        value: "0h",
                        color: "text-teal-500",
                        bg: "bg-teal-500/10",
                    },
                    {
                        icon: BookOpen,
                        label: "Chapters Covered",
                        value: "0",
                        color: "text-amber-500",
                        bg: "bg-amber-500/10",
                    },
                ].map((stat) => (
                    <Card key={stat.label} className="border-border/50">
                        <CardContent className="p-4">
                            <div className="flex items-center gap-3">
                                <div
                                    className={`w-10 h-10 rounded-xl ${stat.bg} flex items-center justify-center flex-shrink-0`}
                                >
                                    <stat.icon className={`w-5 h-5 ${stat.color}`} />
                                </div>
                                <div>
                                    <p className="text-xs text-muted-foreground">{stat.label}</p>
                                    <p className="text-xl font-bold">{stat.value}</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Weak Areas */}
                <motion.div {...fadeUp} transition={{ delay: 0.2 }}>
                    <Card className="border-border/50">
                        <CardHeader>
                            <CardTitle className="text-lg flex items-center gap-2">
                                <AlertTriangle className="w-5 h-5 text-amber-500" />
                                Weak Areas
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-center py-8">
                                <BarChart3 className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
                                <p className="text-sm font-medium text-muted-foreground">
                                    No data yet
                                </p>
                                <p className="text-xs text-muted-foreground mt-1">
                                    Take quizzes in the AI Tutor to start tracking weak areas
                                </p>
                            </div>

                            {/* Example of what populated data looks like */}
                            <div className="space-y-3 mt-4 border-t border-border pt-4">
                                <p className="text-xs text-muted-foreground font-medium">
                                    Preview (with data):
                                </p>
                                {[
                                    { topic: "Cardiac Physiology", score: 45, trend: "down" },
                                    { topic: "Renal Pathology", score: 52, trend: "up" },
                                    { topic: "Neuroanatomy", score: 38, trend: "down" },
                                ].map((item) => (
                                    <div
                                        key={item.topic}
                                        className="flex items-center gap-3 p-3 rounded-xl bg-muted/30"
                                    >
                                        <div className="flex-1">
                                            <p className="text-sm font-medium">{item.topic}</p>
                                            <Progress value={item.score} className="h-1.5 mt-1" />
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <span className="text-sm font-bold">{item.score}%</span>
                                            {item.trend === "down" ? (
                                                <TrendingDown className="w-4 h-4 text-red-500" />
                                            ) : (
                                                <TrendingUp className="w-4 h-4 text-green-500" />
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </motion.div>

                {/* Performance Trends */}
                <motion.div {...fadeUp} transition={{ delay: 0.3 }}>
                    <Card className="border-border/50">
                        <CardHeader>
                            <CardTitle className="text-lg flex items-center gap-2">
                                <TrendingUp className="w-5 h-5 text-green-500" />
                                Performance Trends
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-center py-8">
                                <TrendingUp className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
                                <p className="text-sm font-medium text-muted-foreground">
                                    No performance data yet
                                </p>
                                <p className="text-xs text-muted-foreground mt-1">
                                    Complete study sessions to see your trends
                                </p>
                            </div>

                            {/* Mastery Score Formula */}
                            <div className="mt-4 p-4 rounded-xl bg-muted/30 border-t border-border">
                                <p className="text-xs font-medium mb-2">Mastery Score Formula:</p>
                                <code className="text-xs text-muted-foreground">
                                    Score = (Avg Quiz × 0.6) + (Revision × 0.2) - (Mistakes × 0.2)
                                </code>
                                <div className="mt-3 space-y-2">
                                    <div className="flex items-center gap-2 text-xs">
                                        <XCircle className="w-3 h-3 text-red-500" />
                                        <span className="text-muted-foreground">
                                            Weak: Score &lt; 60% OR 2+ consecutive low scores
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2 text-xs">
                                        <CheckCircle className="w-3 h-3 text-green-500" />
                                        <span className="text-muted-foreground">
                                            Strong: Score ≥ 80% with consistent results
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </motion.div>

                {/* Recent Quiz Results */}
                <motion.div {...fadeUp} transition={{ delay: 0.4 }} className="lg:col-span-2">
                    <Card className="border-border/50">
                        <CardHeader>
                            <CardTitle className="text-lg flex items-center gap-2">
                                <Brain className="w-5 h-5 text-primary" />
                                Recent Quiz Results
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-center py-8">
                                <Brain className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
                                <p className="text-sm font-medium text-muted-foreground">
                                    No quiz results yet
                                </p>
                                <p className="text-xs text-muted-foreground mt-1">
                                    Use the AI Tutor to generate MCQs and track your performance
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                </motion.div>
            </div>
        </div>
    );
}
