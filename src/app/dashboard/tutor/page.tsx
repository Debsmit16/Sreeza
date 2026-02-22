"use client";

import { useState, useRef, useEffect } from "react";
import { useCompletion } from "@ai-sdk/react";
import { motion } from "framer-motion";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
    Brain,
    BookOpen,
    List,
    GitBranch,
    Lightbulb,
    HelpCircle,
    FileText,
    MessageSquare,
    Stethoscope,
    Zap,
    Loader2,
    Copy,
    Check,
    RotateCcw,
    Send,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "sonner";

const actions = [
    { type: "explain_simple", label: "Simple Explain", icon: BookOpen, color: "bg-sky-500" },
    { type: "explain_exam", label: "Exam Explain", icon: Stethoscope, color: "bg-teal-500" },
    { type: "summarize", label: "Bullet Points", icon: List, color: "bg-emerald-500" },
    { type: "flowchart", label: "Flowchart", icon: GitBranch, color: "bg-violet-500" },
    { type: "mnemonics", label: "Mnemonics", icon: Lightbulb, color: "bg-amber-500" },
    { type: "mcq", label: "10 MCQs", icon: HelpCircle, color: "bg-blue-500" },
    { type: "short_answer", label: "Short Answers", icon: FileText, color: "bg-indigo-500" },
    { type: "long_answer", label: "Long Answers", icon: MessageSquare, color: "bg-purple-500" },
    { type: "viva", label: "Viva Questions", icon: Brain, color: "bg-pink-500" },
    { type: "revision_sheet", label: "Revision Sheet", icon: Zap, color: "bg-rose-500" },
];

export default function TutorPage() {
    const [topic, setTopic] = useState("");
    const [activeAction, setActiveAction] = useState<string | null>(null);
    const [copied, setCopied] = useState(false);
    const responseRef = useRef<HTMLDivElement>(null);

    const { completion, complete, isLoading, error } = useCompletion({
        api: "/api/ai/explain",
        streamProtocol: "text",
    });

    const handleAction = async (actionType: string) => {
        if (!topic.trim()) {
            toast.error("Please enter a medical topic first");
            return;
        }

        setActiveAction(actionType);
        try {
            await complete(topic, {
                body: { topic: topic.trim(), action: actionType },
            });
        } catch {
            toast.error("Failed to generate response. Please try again.");
        }
    };

    const handleCopy = async () => {
        if (completion) {
            await navigator.clipboard.writeText(completion);
            setCopied(true);
            toast.success("Copied to clipboard!");
            setTimeout(() => setCopied(false), 2000);
        }
    };

    useEffect(() => {
        if (responseRef.current && completion) {
            responseRef.current.scrollTop = responseRef.current.scrollHeight;
        }
    }, [completion]);

    return (
        <div className="p-4 md:p-8 max-w-5xl mx-auto">
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-6"
            >
                <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center">
                        <Brain className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold">AI Tutor</h1>
                        <p className="text-sm text-muted-foreground">
                            Enter any medical topic and choose an action
                        </p>
                    </div>
                </div>
            </motion.div>

            {/* Topic Input */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="mb-6"
            >
                <div className="relative">
                    <Textarea
                        value={topic}
                        onChange={(e) => setTopic(e.target.value)}
                        placeholder="Enter a medical topic... (e.g., Krebs Cycle, Heart Anatomy, Cranial Nerves, Drug Pharmacokinetics)"
                        className="min-h-[80px] rounded-xl resize-none pr-12 text-base"
                        onKeyDown={(e) => {
                            if (e.key === "Enter" && !e.shiftKey) {
                                e.preventDefault();
                                if (topic.trim()) handleAction("explain_simple");
                            }
                        }}
                    />
                    <Button
                        size="icon"
                        disabled={!topic.trim() || isLoading}
                        onClick={() => handleAction("explain_simple")}
                        className="absolute right-3 bottom-3 rounded-lg bg-primary hover:bg-primary/90"
                    >
                        <Send className="w-4 h-4" />
                    </Button>
                </div>
            </motion.div>

            {/* Action Buttons */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="mb-6"
            >
                <p className="text-sm font-medium text-muted-foreground mb-3">
                    Choose an action:
                </p>
                <div className="flex flex-wrap gap-2">
                    {actions.map((action) => (
                        <Button
                            key={action.type}
                            variant={activeAction === action.type ? "default" : "outline"}
                            size="sm"
                            disabled={isLoading}
                            onClick={() => handleAction(action.type)}
                            className={`rounded-xl gap-2 transition-all ${activeAction === action.type
                                ? "bg-gradient-to-r from-sky-500 to-teal-500 text-white border-0"
                                : ""
                                }`}
                        >
                            <action.icon className="w-4 h-4" />
                            {action.label}
                        </Button>
                    ))}
                </div>
            </motion.div>

            {/* Response Area */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
            >
                <Card className="border-border/50 overflow-hidden">
                    <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-muted/30">
                        <div className="flex items-center gap-2">
                            <Brain className="w-4 h-4 text-primary" />
                            <span className="text-sm font-medium">
                                {isLoading
                                    ? "Generating..."
                                    : activeAction
                                        ? `${actions.find((a) => a.type === activeAction)?.label
                                        } — ${topic}`
                                        : "AI Response"}
                            </span>
                            {isLoading && (
                                <Loader2 className="w-4 h-4 animate-spin text-primary" />
                            )}
                        </div>
                        {completion && (
                            <div className="flex items-center gap-1">
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8 rounded-lg"
                                    onClick={handleCopy}
                                >
                                    {copied ? (
                                        <Check className="w-4 h-4 text-green-500" />
                                    ) : (
                                        <Copy className="w-4 h-4" />
                                    )}
                                </Button>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8 rounded-lg"
                                    onClick={() => activeAction && handleAction(activeAction)}
                                    disabled={isLoading}
                                >
                                    <RotateCcw className="w-4 h-4" />
                                </Button>
                            </div>
                        )}
                    </div>
                    <CardContent className="p-0">
                        <ScrollArea
                            ref={responseRef}
                            className="h-[500px] md:h-[600px]"
                        >
                            <div className="p-6">
                                {error && (
                                    <div className="text-center py-12">
                                        <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center mx-auto mb-4">
                                            <Brain className="w-8 h-8 text-destructive" />
                                        </div>
                                        <p className="font-medium text-destructive mb-2">
                                            Failed to generate response
                                        </p>
                                        <p className="text-sm text-muted-foreground mb-4">
                                            Please check your AI API key and try again.
                                        </p>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() =>
                                                activeAction && handleAction(activeAction)
                                            }
                                        >
                                            <RotateCcw className="w-4 h-4 mr-2" />
                                            Retry
                                        </Button>
                                    </div>
                                )}

                                {!completion && !isLoading && !error && (
                                    <div className="text-center py-16">
                                        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-sky-500/10 to-teal-500/10 flex items-center justify-center mx-auto mb-4">
                                            <Brain className="w-10 h-10 text-primary/40" />
                                        </div>
                                        <p className="font-medium text-muted-foreground">
                                            Enter a topic and choose an action
                                        </p>
                                        <p className="text-sm text-muted-foreground/60 mt-1">
                                            Try &quot;Nephron Structure&quot; or &quot;Pharmacokinetics of Paracetamol&quot;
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
                            </div>
                        </ScrollArea>
                    </CardContent>
                </Card>
            </motion.div>
        </div>
    );
}
