"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    Layers,
    Loader2,
    RotateCcw,
    Check,
    X,
    Sparkles,
    Brain,
    Clock,
    CalendarClock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";

interface Flashcard {
    id: string;
    front: string;
    back: string;
    topic?: string;
    nextReview?: string;
    easeFactor?: number;
    interval?: number;
    repetitions?: number;
    status?: "correct" | "incorrect" | "unseen";
}

export default function FlashcardsPage() {
    const [topic, setTopic] = useState("");
    const [cards, setCards] = useState<Flashcard[]>([]);
    const [dueCards, setDueCards] = useState<Flashcard[]>([]);
    const [loading, setLoading] = useState(false);
    const [loadingCards, setLoadingCards] = useState(true);
    const [reviewMode, setReviewMode] = useState(false);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [flipped, setFlipped] = useState(false);
    const [stats, setStats] = useState({ correct: 0, incorrect: 0, total: 0 });
    const [reviewSource, setReviewSource] = useState<"generated" | "due">("generated");
    const initialLoadDone = useRef(false);

    // Load due flashcards on mount
    const loadDueCards = useCallback(async () => {
        try {
            const res = await fetch("/api/flashcards?mode=due");
            if (res.ok) {
                const data = await res.json();
                setDueCards(
                    (data.flashcards || []).map((c: Flashcard) => ({
                        ...c,
                        status: "unseen" as const,
                    }))
                );
            }
        } catch {
            // silent fail
        }
    }, []);

    useEffect(() => {
        if (initialLoadDone.current) return;
        initialLoadDone.current = true;
        loadDueCards().finally(() => setLoadingCards(false));
    }, [loadDueCards]);

    const handleGenerate = async () => {
        if (!topic.trim()) {
            toast.error("Enter a topic to generate flashcards");
            return;
        }

        setLoading(true);
        try {
            // Generate via AI
            const res = await fetch("/api/ai/flashcards", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ topic: topic.trim(), count: 10 }),
            });

            if (!res.ok) {
                const err = await res.json().catch(() => ({}));
                throw new Error(err.error || "Failed");
            }

            const data = await res.json();
            const generatedCards = data.flashcards || [];

            if (generatedCards.length === 0) {
                toast.error("No flashcards generated. Try a different topic.");
                return;
            }

            // Save to DB
            const saveRes = await fetch("/api/flashcards", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ cards: generatedCards, topic: topic.trim() }),
            });

            if (saveRes.ok) {
                const saved = await saveRes.json();
                const newCards: Flashcard[] = (saved.flashcards || generatedCards).map(
                    (c: Flashcard) => ({
                        ...c,
                        id: c.id || `card-${Date.now()}-${Math.random()}`,
                        status: "unseen" as const,
                    })
                );
                setCards(newCards);
                toast.success(`${newCards.length} flashcards generated & saved!`);
            } else {
                // Fallback: use unsaved cards
                const newCards: Flashcard[] = generatedCards.map(
                    (c: { front: string; back: string }, i: number) => ({
                        id: `card-${Date.now()}-${i}`,
                        front: c.front,
                        back: c.back,
                        status: "unseen" as const,
                    })
                );
                setCards(newCards);
                toast.success(`${newCards.length} flashcards generated!`);
            }
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : "Failed to generate flashcards";
            toast.error(msg);
        } finally {
            setLoading(false);
        }
    };

    const startReview = (source: "generated" | "due") => {
        const reviewCards = source === "due" ? dueCards : cards;
        if (reviewCards.length === 0) return;
        setReviewSource(source);
        setReviewMode(true);
        setCurrentIndex(0);
        setFlipped(false);
        setStats({ correct: 0, incorrect: 0, total: reviewCards.length });
    };

    const getReviewCards = () => (reviewSource === "due" ? dueCards : cards);

    const markCard = async (correct: boolean) => {
        const reviewCards = getReviewCards();
        const card = reviewCards[currentIndex];
        const quality = correct ? 4 : 1; // SM-2: 4 = correct with hesitation, 1 = incorrect

        // Update SM-2 in DB
        if (card.id && !card.id.startsWith("card-")) {
            try {
                await fetch("/api/flashcards", {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ cardId: card.id, quality }),
                });
            } catch {
                // silent
            }
        }

        // Update local state
        const setter = reviewSource === "due" ? setDueCards : setCards;
        setter((prev) => {
            const updated = [...prev];
            updated[currentIndex] = {
                ...updated[currentIndex],
                status: correct ? "correct" : "incorrect",
            };
            return updated;
        });

        setStats((prev) => ({
            ...prev,
            correct: prev.correct + (correct ? 1 : 0),
            incorrect: prev.incorrect + (correct ? 0 : 1),
        }));

        setFlipped(false);
        if (currentIndex < reviewCards.length - 1) {
            setTimeout(() => setCurrentIndex(currentIndex + 1), 200);
        } else {
            setReviewMode(false);
        }
    };

    const reviewCards = getReviewCards();
    const currentCard = reviewCards[currentIndex];
    const reviewComplete =
        !reviewMode &&
        stats.total > 0 &&
        stats.correct + stats.incorrect === stats.total;

    if (loadingCards) {
        return (
            <div className="p-4 md:p-8 max-w-4xl mx-auto flex items-center justify-center min-h-[400px]">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
        );
    }

    return (
        <div className="p-4 md:p-8 max-w-4xl mx-auto">
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-6"
            >
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center">
                        <Layers className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold">Flashcards</h1>
                        <p className="text-sm text-muted-foreground">
                            AI-generated flashcards with spaced repetition
                        </p>
                    </div>
                </div>
            </motion.div>

            {/* Due Cards Banner */}
            {!reviewMode && dueCards.length > 0 && (
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-4"
                >
                    <Card className="border-orange-500/20 bg-gradient-to-r from-orange-500/5 to-red-500/5">
                        <CardContent className="p-4 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <CalendarClock className="w-5 h-5 text-orange-500" />
                                <div>
                                    <p className="font-medium text-sm">
                                        {dueCards.length} cards due for review
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        Spaced repetition keeps knowledge fresh
                                    </p>
                                </div>
                            </div>
                            <Button
                                onClick={() => startReview("due")}
                                size="sm"
                                className="rounded-xl bg-gradient-to-r from-orange-500 to-red-500 text-white border-0 gap-1"
                            >
                                <Brain className="w-4 h-4" />
                                Review Now
                            </Button>
                        </CardContent>
                    </Card>
                </motion.div>
            )}

            {/* Generate Section */}
            {!reviewMode && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="mb-6"
                >
                    <Card className="border-border/50">
                        <CardContent className="p-4">
                            <div className="flex gap-2">
                                <Input
                                    value={topic}
                                    onChange={(e) => setTopic(e.target.value)}
                                    placeholder="Enter a medical topic (e.g., Heart Valves, Enzymes)"
                                    className="h-11 rounded-xl"
                                    onKeyDown={(e) => {
                                        if (e.key === "Enter") handleGenerate();
                                    }}
                                />
                                <Button
                                    onClick={handleGenerate}
                                    disabled={loading || !topic.trim()}
                                    className="h-11 rounded-xl bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white border-0 gap-1"
                                >
                                    {loading ? (
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                    ) : (
                                        <Sparkles className="h-4 w-4" />
                                    )}
                                    Generate
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </motion.div>
            )}

            {/* Review Complete */}
            {reviewComplete && (
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="mb-6"
                >
                    <Card className="border-border/50 bg-gradient-to-br from-green-500/5 to-emerald-500/5">
                        <CardContent className="p-8 text-center">
                            <div className="w-16 h-16 rounded-full bg-green-500/10 flex items-center justify-center mx-auto mb-4">
                                <Check className="w-8 h-8 text-green-500" />
                            </div>
                            <h2 className="text-xl font-bold mb-2">Review Complete!</h2>
                            <div className="flex items-center justify-center gap-6 mb-6">
                                <div>
                                    <p className="text-2xl font-bold text-green-500">
                                        {stats.correct}
                                    </p>
                                    <p className="text-xs text-muted-foreground">Correct</p>
                                </div>
                                <div>
                                    <p className="text-2xl font-bold text-red-500">
                                        {stats.incorrect}
                                    </p>
                                    <p className="text-xs text-muted-foreground">Incorrect</p>
                                </div>
                                <div>
                                    <p className="text-2xl font-bold">
                                        {Math.round(
                                            (stats.correct / stats.total) * 100
                                        )}
                                        %
                                    </p>
                                    <p className="text-xs text-muted-foreground">Score</p>
                                </div>
                            </div>
                            <div className="flex gap-2 justify-center">
                                <Button
                                    variant="outline"
                                    className="rounded-xl gap-1"
                                    onClick={() => {
                                        setStats({ correct: 0, incorrect: 0, total: 0 });
                                        loadDueCards();
                                    }}
                                >
                                    <RotateCcw className="w-4 h-4" />
                                    Done
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </motion.div>
            )}

            {/* Flashcard Review Mode */}
            {reviewMode && currentCard && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="space-y-4"
                >
                    <div className="flex items-center gap-3">
                        <span className="text-sm text-muted-foreground">
                            {currentIndex + 1} / {reviewCards.length}
                        </span>
                        <Progress
                            value={((currentIndex + 1) / reviewCards.length) * 100}
                            className="flex-1 h-2"
                        />
                    </div>

                    <div
                        className="cursor-pointer"
                        onClick={() => setFlipped(!flipped)}
                    >
                        <Card className="border-border/50 min-h-[300px] max-h-[500px] flex items-center justify-center hover:shadow-lg transition-shadow">
                            <CardContent className="p-8 text-center w-full overflow-y-auto max-h-[480px]">
                                <Badge variant="outline" className="mb-4">
                                    {flipped ? "Answer" : "Question"}
                                </Badge>
                                <AnimatePresence mode="wait">
                                    <motion.div
                                        key={flipped ? "back" : "front"}
                                        initial={{ opacity: 0, rotateX: 90 }}
                                        animate={{ opacity: 1, rotateX: 0 }}
                                        exit={{ opacity: 0, rotateX: -90 }}
                                        transition={{ duration: 0.3 }}
                                        className="text-lg md:text-xl font-medium leading-relaxed whitespace-pre-wrap"
                                    >
                                        {flipped ? currentCard.back : currentCard.front}
                                    </motion.div>
                                </AnimatePresence>
                                {!flipped && (
                                    <p className="text-xs text-muted-foreground mt-6">
                                        Tap to reveal answer
                                    </p>
                                )}
                            </CardContent>
                        </Card>
                    </div>

                    {flipped && (
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="flex gap-3 justify-center"
                        >
                            <Button
                                variant="outline"
                                className="rounded-xl gap-2 border-red-500/30 text-red-500 hover:bg-red-500/10"
                                onClick={() => markCard(false)}
                            >
                                <X className="w-4 h-4" />
                                Incorrect
                            </Button>
                            <Button
                                className="rounded-xl gap-2 bg-green-500 hover:bg-green-600 text-white"
                                onClick={() => markCard(true)}
                            >
                                <Check className="w-4 h-4" />
                                Correct
                            </Button>
                        </motion.div>
                    )}
                </motion.div>
            )}

            {/* Cards Grid */}
            {!reviewMode && cards.length > 0 && !reviewComplete && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                >
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-lg font-semibold">
                            {cards.length} Cards Ready
                        </h2>
                        <Button
                            onClick={() => startReview("generated")}
                            className="rounded-xl bg-gradient-to-r from-orange-500 to-red-500 text-white border-0 gap-1"
                        >
                            <Brain className="w-4 h-4" />
                            Start Review
                        </Button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {cards.map((card, i) => (
                            <Card
                                key={card.id}
                                className="border-border/50 hover:shadow-md transition-shadow"
                            >
                                <CardContent className="p-4">
                                    <Badge variant="outline" className="mb-2 text-xs">
                                        Card {i + 1}
                                    </Badge>
                                    <p className="text-sm font-medium mb-2 line-clamp-4">
                                        {card.front}
                                    </p>
                                    <p className="text-xs text-muted-foreground line-clamp-4">
                                        {card.back}
                                    </p>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </motion.div>
            )}

            {/* Empty State */}
            {!reviewMode && cards.length === 0 && dueCards.length === 0 && !reviewComplete && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.2 }}
                >
                    <Card className="border-border/50">
                        <CardContent className="p-12 text-center">
                            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-orange-500/10 to-red-500/10 flex items-center justify-center mx-auto mb-4">
                                <Layers className="w-10 h-10 text-primary/40" />
                            </div>
                            <p className="font-medium text-muted-foreground">
                                No flashcards yet
                            </p>
                            <p className="text-sm text-muted-foreground/60 mt-1">
                                Enter a medical topic above to generate AI flashcards
                            </p>
                        </CardContent>
                    </Card>
                </motion.div>
            )}
        </div>
    );
}
