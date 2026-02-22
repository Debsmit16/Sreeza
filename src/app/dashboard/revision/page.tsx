"use client";

import { useState } from "react";
import { useCompletion } from "@ai-sdk/react";
import { motion } from "framer-motion";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
    Zap,
    Clock,
    Brain,
    Loader2,
    AlertCircle,
    Sparkles,
    FileText,
    HelpCircle,
    Copy,
    Check,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";

export default function RevisionPage() {
    const [topic, setTopic] = useState("");
    const [copied, setCopied] = useState(false);

    const {
        completion: sheetContent,
        complete: generateSheet,
        isLoading: sheetLoading,
    } = useCompletion({ api: "/api/ai/revision", id: "sheet", streamProtocol: "text" });

    const {
        completion: quizContent,
        complete: generateQuiz,
        isLoading: quizLoading,
    } = useCompletion({ api: "/api/ai/revision", id: "quiz", streamProtocol: "text" });

    const handleGenerateSheet = async () => {
        if (!topic.trim()) {
            toast.error("Enter a topic");
            return;
        }
        try {
            await generateSheet(topic, {
                body: { topic: topic.trim(), mode: "sheet" },
            });
        } catch {
            toast.error("Failed to generate revision sheet");
        }
    };

    const handleRapidQuiz = async () => {
        if (!topic.trim()) {
            toast.error("Enter a topic");
            return;
        }
        try {
            await generateQuiz(topic, {
                body: { topic: topic.trim(), mode: "rapid" },
            });
        } catch {
            toast.error("Failed to generate quiz");
        }
    };

    const handleCopy = async (text: string) => {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        toast.success("Copied!");
        setTimeout(() => setCopied(false), 2000);
    };

    const isLoading = sheetLoading || quizLoading;

    return (
        <div className="p-4 md:p-8 max-w-5xl mx-auto">
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-6"
            >
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-500 to-rose-600 flex items-center justify-center animate-pulse-glow">
                        <Zap className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold">Rapid Revision</h1>
                        <p className="text-sm text-muted-foreground">
                            Exam Night Mode — high-yield content only
                        </p>
                    </div>
                    <Badge
                        variant="outline"
                        className="ml-auto text-red-500 border-red-500/30 animate-pulse"
                    >
                        <Clock className="w-3 h-3 mr-1" />
                        Exam Mode
                    </Badge>
                </div>
            </motion.div>

            {/* Exam Night Banner */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="mb-6"
            >
                <div className="p-4 rounded-2xl bg-gradient-to-r from-red-500/10 to-rose-500/10 border border-red-500/20">
                    <div className="flex items-start gap-3">
                        <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                        <div>
                            <p className="font-medium text-sm">Exam Night Protocol</p>
                            <p className="text-xs text-muted-foreground mt-1">
                                Focus on high-yield summaries, mnemonics, and frequently asked
                                patterns only. No new topics — revise what you know.
                            </p>
                        </div>
                    </div>
                </div>
            </motion.div>

            {/* Input */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 }}
                className="mb-6"
            >
                <div className="flex flex-col sm:flex-row gap-2">
                    <Input
                        value={topic}
                        onChange={(e) => setTopic(e.target.value)}
                        placeholder="Enter topic for revision (e.g., Cardiac Cycle, Drug Interactions)"
                        className="h-12 rounded-xl flex-1"
                        onKeyDown={(e) => {
                            if (e.key === "Enter") handleGenerateSheet();
                        }}
                    />
                    <div className="flex gap-2">
                        <Button
                            onClick={handleGenerateSheet}
                            disabled={isLoading || !topic.trim()}
                            className="h-12 rounded-xl bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700 text-white border-0 gap-1"
                        >
                            {sheetLoading ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                                <FileText className="h-4 w-4" />
                            )}
                            Revision Sheet
                        </Button>
                        <Button
                            onClick={handleRapidQuiz}
                            disabled={isLoading || !topic.trim()}
                            variant="outline"
                            className="h-12 rounded-xl gap-1"
                        >
                            {quizLoading ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                                <HelpCircle className="h-4 w-4" />
                            )}
                            Rapid Quiz
                        </Button>
                    </div>
                </div>
            </motion.div>

            {/* Content */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
            >
                <Tabs defaultValue="sheet">
                    <TabsList className="rounded-xl mb-4">
                        <TabsTrigger value="sheet" className="rounded-lg gap-1">
                            <FileText className="w-4 h-4" />
                            Revision Sheet
                        </TabsTrigger>
                        <TabsTrigger value="quiz" className="rounded-lg gap-1">
                            <HelpCircle className="w-4 h-4" />
                            Rapid Quiz
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="sheet">
                        <Card className="border-border/50">
                            <CardHeader className="flex-row items-center justify-between">
                                <CardTitle className="text-lg flex items-center gap-2">
                                    <Sparkles className="w-5 h-5 text-primary" />
                                    High-Yield Summary
                                </CardTitle>
                                {sheetContent && (
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        className="gap-1"
                                        onClick={() => handleCopy(sheetContent)}
                                    >
                                        {copied ? (
                                            <Check className="w-4 h-4 text-green-500" />
                                        ) : (
                                            <Copy className="w-4 h-4" />
                                        )}
                                    </Button>
                                )}
                            </CardHeader>
                            <CardContent>
                                <ScrollArea className="h-[500px]">
                                    {!sheetContent && !sheetLoading ? (
                                        <div className="text-center py-16">
                                            <Zap className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
                                            <p className="text-sm text-muted-foreground">
                                                Enter a topic to generate a last-minute revision sheet
                                            </p>
                                        </div>
                                    ) : (
                                        <div className="prose-medical">
                                            <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                                {sheetContent || ""}
                                            </ReactMarkdown>
                                            {sheetLoading && (
                                                <span className="inline-block w-2 h-5 bg-primary/50 animate-pulse ml-1" />
                                            )}
                                        </div>
                                    )}
                                </ScrollArea>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="quiz">
                        <Card className="border-border/50">
                            <CardHeader>
                                <CardTitle className="text-lg flex items-center gap-2">
                                    <Brain className="w-5 h-5 text-primary" />
                                    Quick-Fire Questions
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <ScrollArea className="h-[500px]">
                                    {!quizContent && !quizLoading ? (
                                        <div className="text-center py-16">
                                            <HelpCircle className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
                                            <p className="text-sm text-muted-foreground">
                                                Generate rapid-fire questions for quick revision
                                            </p>
                                        </div>
                                    ) : (
                                        <div className="prose-medical">
                                            <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                                {quizContent || ""}
                                            </ReactMarkdown>
                                            {quizLoading && (
                                                <span className="inline-block w-2 h-5 bg-primary/50 animate-pulse ml-1" />
                                            )}
                                        </div>
                                    )}
                                </ScrollArea>
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>
            </motion.div>
        </div>
    );
}
