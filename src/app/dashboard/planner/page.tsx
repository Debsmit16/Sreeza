"use client";

import { useState } from "react";
import { useCompletion } from "@ai-sdk/react";
import { motion } from "framer-motion";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
    BookOpen,
    Calendar,
    Clock,
    Plus,
    X,
    Sparkles,
    Loader2,
    Target,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "sonner";

export default function PlannerPage() {
    const [subjects, setSubjects] = useState<string[]>([""]);
    const [weakTopics, setWeakTopics] = useState<string[]>([""]);
    const [examDate, setExamDate] = useState("");
    const [dailyHours, setDailyHours] = useState("4");
    const [planGenerated, setPlanGenerated] = useState(false);

    const { completion, complete, isLoading } = useCompletion({
        api: "/api/ai/explain",
        streamProtocol: "text",
    });

    const handleAddSubject = () => setSubjects([...subjects, ""]);
    const handleRemoveSubject = (i: number) =>
        setSubjects(subjects.filter((_, idx) => idx !== i));
    const handleSubjectChange = (i: number, v: string) => {
        const updated = [...subjects];
        updated[i] = v;
        setSubjects(updated);
    };

    const handleAddWeak = () => setWeakTopics([...weakTopics, ""]);
    const handleRemoveWeak = (i: number) =>
        setWeakTopics(weakTopics.filter((_, idx) => idx !== i));
    const handleWeakChange = (i: number, v: string) => {
        const updated = [...weakTopics];
        updated[i] = v;
        setWeakTopics(updated);
    };

    const handleGenerate = async () => {
        const validSubjects = subjects.filter((s) => s.trim());
        if (validSubjects.length === 0) {
            toast.error("Please add at least one subject");
            return;
        }
        if (!examDate) {
            toast.error("Please set your exam date");
            return;
        }

        const validWeak = weakTopics.filter((w) => w.trim());
        const topic = `Study Plan Request:\nSubjects: ${validSubjects.join(", ")}\nExam Date: ${examDate}\nDaily Hours: ${dailyHours}\nWeak Topics: ${validWeak.length > 0 ? validWeak.join(", ") : "None specified"}`;

        try {
            await complete(topic, {
                body: {
                    topic,
                    action: "revision_sheet", // Uses the planner-compatible prompt
                },
            });
            setPlanGenerated(true);
        } catch {
            toast.error("Failed to generate study plan");
        }
    };

    return (
        <div className="p-4 md:p-8 max-w-5xl mx-auto">
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-6"
            >
                <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-500 to-emerald-600 flex items-center justify-center">
                        <BookOpen className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold">Smart Study Planner</h1>
                        <p className="text-sm text-muted-foreground">
                            AI generates your personalized study roadmap
                        </p>
                    </div>
                </div>
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                {/* Input Form */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="lg:col-span-2"
                >
                    <Card className="border-border/50">
                        <CardHeader>
                            <CardTitle className="text-lg flex items-center gap-2">
                                <Target className="w-5 h-5 text-primary" />
                                Plan Setup
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            {/* Subjects */}
                            <div className="space-y-3">
                                <Label className="text-sm font-medium">Subjects</Label>
                                {subjects.map((subj, i) => (
                                    <div key={i} className="flex gap-2">
                                        <Input
                                            value={subj}
                                            onChange={(e) => handleSubjectChange(i, e.target.value)}
                                            placeholder={`e.g., Anatomy, Physiology`}
                                            className="h-10 rounded-xl"
                                        />
                                        {subjects.length > 1 && (
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-10 w-10 rounded-xl flex-shrink-0"
                                                onClick={() => handleRemoveSubject(i)}
                                            >
                                                <X className="w-4 h-4" />
                                            </Button>
                                        )}
                                    </div>
                                ))}
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="rounded-xl gap-1"
                                    onClick={handleAddSubject}
                                >
                                    <Plus className="w-4 h-4" />
                                    Add Subject
                                </Button>
                            </div>

                            {/* Exam Date */}
                            <div className="space-y-2">
                                <Label className="text-sm font-medium flex items-center gap-2">
                                    <Calendar className="w-4 h-4" />
                                    Exam Date
                                </Label>
                                <Input
                                    type="date"
                                    value={examDate}
                                    onChange={(e) => setExamDate(e.target.value)}
                                    className="h-10 rounded-xl"
                                />
                            </div>

                            {/* Daily Hours */}
                            <div className="space-y-2">
                                <Label className="text-sm font-medium flex items-center gap-2">
                                    <Clock className="w-4 h-4" />
                                    Daily Study Hours
                                </Label>
                                <Input
                                    type="number"
                                    min="1"
                                    max="16"
                                    value={dailyHours}
                                    onChange={(e) => setDailyHours(e.target.value)}
                                    className="h-10 rounded-xl"
                                />
                            </div>

                            {/* Weak Topics */}
                            <div className="space-y-3">
                                <Label className="text-sm font-medium">
                                    Weak Topics (Optional)
                                </Label>
                                {weakTopics.map((w, i) => (
                                    <div key={i} className="flex gap-2">
                                        <Input
                                            value={w}
                                            onChange={(e) => handleWeakChange(i, e.target.value)}
                                            placeholder="e.g., Cardiac Physiology"
                                            className="h-10 rounded-xl"
                                        />
                                        {weakTopics.length > 1 && (
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-10 w-10 rounded-xl flex-shrink-0"
                                                onClick={() => handleRemoveWeak(i)}
                                            >
                                                <X className="w-4 h-4" />
                                            </Button>
                                        )}
                                    </div>
                                ))}
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="rounded-xl gap-1"
                                    onClick={handleAddWeak}
                                >
                                    <Plus className="w-4 h-4" />
                                    Add Topic
                                </Button>
                            </div>

                            {/* Generate Button */}
                            <Button
                                onClick={handleGenerate}
                                disabled={isLoading}
                                className="w-full h-12 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-600 hover:from-teal-600 hover:to-emerald-700 text-white border-0"
                            >
                                {isLoading ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        Generating Plan...
                                    </>
                                ) : (
                                    <>
                                        <Sparkles className="mr-2 h-4 w-4" />
                                        Generate Study Plan
                                    </>
                                )}
                            </Button>
                        </CardContent>
                    </Card>
                </motion.div>

                {/* Plan Output */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="lg:col-span-3"
                >
                    <Card className="border-border/50 h-full">
                        <CardHeader>
                            <CardTitle className="text-lg flex items-center gap-2">
                                <Sparkles className="w-5 h-5 text-primary" />
                                Your Study Plan
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <ScrollArea className="h-[600px]">
                                {!completion && !isLoading && (
                                    <div className="text-center py-16">
                                        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-teal-500/10 to-emerald-500/10 flex items-center justify-center mx-auto mb-4">
                                            <BookOpen className="w-10 h-10 text-primary/40" />
                                        </div>
                                        <p className="font-medium text-muted-foreground">
                                            No study plan yet
                                        </p>
                                        <p className="text-sm text-muted-foreground/60 mt-1">
                                            Fill in your details and generate a personalized plan
                                        </p>
                                    </div>
                                )}

                                {(completion || isLoading) && (
                                    <div className="prose-medical">
                                        <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                            {completion || ""}
                                        </ReactMarkdown>
                                        {isLoading && (
                                            <span className="inline-block w-2 h-5 bg-primary/50 animate-pulse ml-1" />
                                        )}
                                    </div>
                                )}
                            </ScrollArea>
                        </CardContent>
                    </Card>
                </motion.div>
            </div>
        </div>
    );
}
