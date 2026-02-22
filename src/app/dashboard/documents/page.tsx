"use client";

import { useState, useRef, useCallback } from "react";
import { useCompletion } from "@ai-sdk/react";
import { motion } from "framer-motion";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
    FileText,
    Upload,
    Camera,
    X,
    Loader2,
    FileImage,
    MessageSquare,
    Send,
    Sparkles,
    List,
    BookOpen,
    Layers,
    AlertTriangle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";

export default function DocumentsPage() {
    const [documents, setDocuments] = useState<
        { id: string; title: string; content: string; sourceType: string }[]
    >([]);
    const [activeDoc, setActiveDoc] = useState<string | null>(null);
    const [ocrLoading, setOcrLoading] = useState(false);
    const [ocrProgress, setOcrProgress] = useState(0);
    const [question, setQuestion] = useState("");
    const fileInputRef = useRef<HTMLInputElement>(null);

    const { completion, complete, isLoading } = useCompletion({
        api: "/api/ai/document-qa",
        streamProtocol: "text",
    });

    const activeDocument = documents.find((d) => d.id === activeDoc);

    const processImage = async (file: File) => {
        setOcrLoading(true);
        setOcrProgress(10);

        try {
            // Resize image for performance
            const resizedBlob = await resizeImage(file, 1200);
            setOcrProgress(30);

            // Dynamic import of Tesseract.js
            const Tesseract = await import("tesseract.js");
            setOcrProgress(50);

            const result = await Tesseract.recognize(resizedBlob, "eng", {
                logger: (m: { status: string; progress: number }) => {
                    if (m.status === "recognizing text") {
                        setOcrProgress(50 + Math.round(m.progress * 40));
                    }
                },
            });

            setOcrProgress(95);

            const cleanedText = cleanOcrText(result.data.text);

            const newDoc = {
                id: crypto.randomUUID(),
                title: file.name.replace(/\.[^.]+$/, "") || "Scanned Image",
                content: cleanedText,
                sourceType: "image",
            };

            setDocuments((prev) => [...prev, newDoc]);
            setActiveDoc(newDoc.id);
            setOcrProgress(100);
            toast.success("Text extracted successfully!");
        } catch (error) {
            console.error("OCR error:", error);
            toast.error("Failed to extract text. Try a clearer image.");
        } finally {
            setOcrLoading(false);
            setOcrProgress(0);
        }
    };

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (file.type.startsWith("image/")) {
            await processImage(file);
        } else if (file.type === "text/plain") {
            const text = await file.text();
            const newDoc = {
                id: crypto.randomUUID(),
                title: file.name.replace(/\.[^.]+$/, ""),
                content: text,
                sourceType: "text",
            };
            setDocuments((prev) => [...prev, newDoc]);
            setActiveDoc(newDoc.id);
            toast.success("Document uploaded!");
        } else {
            toast.error("Supported formats: Images (JPG, PNG) and Text files");
        }

        if (fileInputRef.current) fileInputRef.current.value = "";
    };

    const handleAskQuestion = async () => {
        if (!question.trim() || !activeDocument?.content) return;

        try {
            await complete(question, {
                body: {
                    context: activeDocument.content.slice(0, 4000),
                    question: question.trim(),
                },
            });
        } catch {
            toast.error("Failed to answer question");
        }
    };

    const handleDocAction = async (action: string) => {
        if (!activeDocument?.content) return;

        const actionMap: Record<string, { api: string; body: Record<string, string> }> = {
            summarize: {
                api: "/api/ai/summarize",
                body: { content: activeDocument.content.slice(0, 4000) },
            },
        };

        if (actionMap[action]) {
            try {
                await complete(activeDocument.content.slice(0, 4000), {
                    body: actionMap[action].body,
                });
            } catch {
                toast.error("Failed to process document");
            }
        }
    };

    const removeDocument = (id: string) => {
        setDocuments((prev) => prev.filter((d) => d.id !== id));
        if (activeDoc === id) setActiveDoc(null);
    };

    return (
        <div className="p-4 md:p-8 max-w-7xl mx-auto">
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-6"
            >
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center">
                        <FileText className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold">Document Intelligence</h1>
                        <p className="text-sm text-muted-foreground">
                            Upload textbooks, scan pages, and ask AI questions
                        </p>
                    </div>
                </div>
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left: Upload & Document List */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                >
                    {/* Upload Zone */}
                    <Card className="border-border/50 mb-4">
                        <CardContent className="p-4">
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/*,text/plain"
                                className="hidden"
                                onChange={handleFileUpload}
                            />

                            {ocrLoading ? (
                                <div className="text-center py-6">
                                    <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto mb-3" />
                                    <p className="text-sm font-medium">Extracting text...</p>
                                    <div className="w-full h-2 bg-muted rounded-full mt-3 overflow-hidden">
                                        <div
                                            className="h-full bg-gradient-to-r from-sky-500 to-teal-500 rounded-full transition-all duration-300"
                                            style={{ width: `${ocrProgress}%` }}
                                        />
                                    </div>
                                    <p className="text-xs text-muted-foreground mt-2">
                                        {ocrProgress}%
                                    </p>
                                </div>
                            ) : (
                                <div
                                    className="border-2 border-dashed border-border rounded-xl p-6 text-center cursor-pointer hover:border-primary/50 transition-colors"
                                    onClick={() => fileInputRef.current?.click()}
                                >
                                    <Upload className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                                    <p className="text-sm font-medium">Upload Document</p>
                                    <p className="text-xs text-muted-foreground mt-1">
                                        Images (OCR) or text files
                                    </p>
                                </div>
                            )}

                            <div className="flex gap-2 mt-3">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="flex-1 rounded-xl gap-1"
                                    onClick={() => fileInputRef.current?.click()}
                                    disabled={ocrLoading}
                                >
                                    <Camera className="w-4 h-4" />
                                    Scan Page
                                </Button>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Document List */}
                    <Card className="border-border/50">
                        <CardHeader className="pb-3">
                            <CardTitle className="text-sm flex items-center gap-2">
                                <Layers className="w-4 h-4" />
                                Documents ({documents.length})
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="p-2">
                            <ScrollArea className="h-[300px]">
                                {documents.length === 0 && (
                                    <div className="text-center py-8">
                                        <FileText className="w-8 h-8 text-muted-foreground/30 mx-auto mb-2" />
                                        <p className="text-xs text-muted-foreground">
                                            No documents yet
                                        </p>
                                    </div>
                                )}
                                {documents.map((doc) => (
                                    <div
                                        key={doc.id}
                                        className={`flex items-center gap-2 p-3 rounded-xl cursor-pointer transition-colors mb-1 ${activeDoc === doc.id
                                            ? "bg-primary/10 text-primary"
                                            : "hover:bg-muted"
                                            }`}
                                        onClick={() => setActiveDoc(doc.id)}
                                    >
                                        <FileImage className="w-4 h-4 flex-shrink-0" />
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-medium truncate">
                                                {doc.title}
                                            </p>
                                            <p className="text-xs text-muted-foreground">
                                                {doc.sourceType} • {doc.content.length} chars
                                            </p>
                                        </div>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-6 w-6 flex-shrink-0"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                removeDocument(doc.id);
                                            }}
                                        >
                                            <X className="w-3 h-3" />
                                        </Button>
                                    </div>
                                ))}
                            </ScrollArea>
                        </CardContent>
                    </Card>
                </motion.div>

                {/* Right: Document Viewer + Chat */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="lg:col-span-2"
                >
                    {activeDocument ? (
                        <div className="space-y-4">
                            {/* Document Content */}
                            <Card className="border-border/50">
                                <Tabs defaultValue="content">
                                    <CardHeader className="pb-0">
                                        <div className="flex items-center justify-between">
                                            <CardTitle className="text-lg">
                                                {activeDocument.title}
                                            </CardTitle>
                                            <TabsList className="rounded-xl">
                                                <TabsTrigger value="content" className="rounded-lg">
                                                    Content
                                                </TabsTrigger>
                                                <TabsTrigger value="chat" className="rounded-lg">
                                                    AI Chat
                                                </TabsTrigger>
                                            </TabsList>
                                        </div>
                                    </CardHeader>
                                    <CardContent className="pt-4">
                                        <TabsContent value="content">
                                            {/* Action buttons */}
                                            <div className="flex flex-wrap gap-2 mb-4">
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    className="rounded-xl gap-1"
                                                    onClick={() => handleDocAction("summarize")}
                                                    disabled={isLoading}
                                                >
                                                    <Sparkles className="w-4 h-4" />
                                                    Summarize
                                                </Button>
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    className="rounded-xl gap-1"
                                                    onClick={() => handleDocAction("summarize")}
                                                    disabled={isLoading}
                                                >
                                                    <List className="w-4 h-4" />
                                                    Key Points
                                                </Button>
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    className="rounded-xl gap-1"
                                                    onClick={() => handleDocAction("summarize")}
                                                    disabled={isLoading}
                                                >
                                                    <Layers className="w-4 h-4" />
                                                    Flashcards
                                                </Button>
                                            </div>
                                            <ScrollArea className="h-[400px]">
                                                <div className="prose-medical whitespace-pre-wrap text-sm">
                                                    {activeDocument.content}
                                                </div>
                                            </ScrollArea>
                                        </TabsContent>

                                        <TabsContent value="chat">
                                            <ScrollArea className="h-[400px] mb-4">
                                                {!completion && !isLoading ? (
                                                    <div className="text-center py-12">
                                                        <MessageSquare className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
                                                        <p className="text-sm text-muted-foreground">
                                                            Ask questions about this document
                                                        </p>
                                                    </div>
                                                ) : (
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

                                            <div className="flex gap-2">
                                                <Input
                                                    value={question}
                                                    onChange={(e) => setQuestion(e.target.value)}
                                                    placeholder="Ask about this document..."
                                                    className="rounded-xl"
                                                    onKeyDown={(e) => {
                                                        if (e.key === "Enter") handleAskQuestion();
                                                    }}
                                                />
                                                <Button
                                                    size="icon"
                                                    className="rounded-xl flex-shrink-0"
                                                    onClick={handleAskQuestion}
                                                    disabled={isLoading || !question.trim()}
                                                >
                                                    <Send className="w-4 h-4" />
                                                </Button>
                                            </div>
                                        </TabsContent>
                                    </CardContent>
                                </Tabs>
                            </Card>

                            <div className="flex items-start gap-2 p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-sm">
                                <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
                                <p className="text-muted-foreground text-xs">
                                    OCR text extraction may contain errors. Always verify important content with your original source.
                                </p>
                            </div>
                        </div>
                    ) : (
                        <Card className="border-border/50 h-full min-h-[500px] flex items-center justify-center">
                            <div className="text-center p-8">
                                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-violet-500/10 to-purple-500/10 flex items-center justify-center mx-auto mb-4">
                                    <FileText className="w-10 h-10 text-primary/40" />
                                </div>
                                <p className="font-medium text-muted-foreground">
                                    Select or upload a document
                                </p>
                                <p className="text-sm text-muted-foreground/60 mt-1">
                                    Upload a textbook page or scan your notes to get started
                                </p>
                            </div>
                        </Card>
                    )}
                </motion.div>
            </div>
        </div>
    );
}

// ============================================
// HELPER FUNCTIONS
// ============================================

function resizeImage(file: File, maxWidth: number): Promise<Blob> {
    return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => {
            const canvas = document.createElement("canvas");
            const ratio = maxWidth / img.width;
            canvas.width = maxWidth;
            canvas.height = img.height * ratio;
            const ctx = canvas.getContext("2d")!;
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            canvas.toBlob(
                (blob) => resolve(blob || file),
                "image/jpeg",
                0.85
            );
        };
        img.src = URL.createObjectURL(file);
    });
}

function cleanOcrText(raw: string): string {
    let text = raw;
    text = text.replace(/\n{3,}/g, "\n\n");
    text = text.replace(/[ \t]+/g, " ");
    text = text
        .split("\n")
        .map((line) => line.trim())
        .join("\n");
    text = text.replace(
        /^([A-Z][A-Z\s]{3,})$/gm,
        "\n## $1\n"
    );
    return text.trim();
}
