"use client";

import { useState, useRef, useCallback } from "react";
import { motion } from "framer-motion";
import {
    Image as ImageIcon,
    Sparkles,
    Loader2,
    Download,
    AlertTriangle,
    ZoomIn,
    ZoomOut,
    RotateCcw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

interface DiagramElement {
    type: "rect" | "circle" | "line" | "arrow" | "text" | "diamond";
    x?: number;
    y?: number;
    w?: number;
    h?: number;
    rx?: number;
    cx?: number;
    cy?: number;
    r?: number;
    x1?: number;
    y1?: number;
    x2?: number;
    y2?: number;
    fill?: string;
    stroke?: string;
    strokeWidth?: number;
    label?: string;
    content?: string;
    fontSize?: number;
    textAnchor?: string;
}

interface DiagramData {
    title: string;
    width: number;
    height: number;
    elements: DiagramElement[];
}

const sampleTopics = [
    "Nephron Structure",
    "Heart Anatomy",
    "Krebs Cycle",
    "Brachial Plexus",
    "Cardiac Cycle",
    "Clotting Cascade",
    "Hepatic Portal System",
    "Action Potential",
];

// Helper: wrap text into tspan lines
function wrapText(text: string, maxChars = 14): string[] {
    if (!text) return [];
    if (text.length <= maxChars) return [text];
    const words = text.split(" ");
    const lines: string[] = [];
    let curr = "";
    for (const word of words) {
        if ((curr + " " + word).trim().length > maxChars) {
            if (curr) lines.push(curr.trim());
            curr = word;
        } else {
            curr = (curr + " " + word).trim();
        }
    }
    if (curr) lines.push(curr.trim());
    return lines;
}

function LabelText({
    text,
    x,
    y,
    fontSize = 12,
}: {
    text: string;
    x: number;
    y: number;
    fontSize?: number;
}) {
    const lines = wrapText(text, 14);
    const lineHeight = fontSize + 3;
    const startY = y - ((lines.length - 1) * lineHeight) / 2;
    return (
        <>
            {lines.map((line, i) => (
                <text
                    key={i}
                    x={x}
                    y={startY + i * lineHeight}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fill="#1E293B"
                    fontSize={fontSize}
                    fontWeight="600"
                    fontFamily="Inter, system-ui, sans-serif"
                >
                    {line}
                </text>
            ))}
        </>
    );
}

export default function DiagramsPage() {
    const [topic, setTopic] = useState("");
    const [style, setStyle] = useState<"simplified" | "detailed" | "flowchart">("flowchart");
    const [loading, setLoading] = useState(false);
    const [diagram, setDiagram] = useState<DiagramData | null>(null);
    const [diagramTopic, setDiagramTopic] = useState("");
    const [diagramNote, setDiagramNote] = useState("");
    const [zoom, setZoom] = useState(1);
    const svgRef = useRef<SVGSVGElement>(null);

    const handleGenerate = async () => {
        if (!topic.trim()) {
            toast.error("Please enter a topic");
            return;
        }

        setLoading(true);
        try {
            const res = await fetch("/api/ai/diagram", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ topic: topic.trim(), style }),
            });

            if (!res.ok) {
                const err = await res.json().catch(() => ({}));
                throw new Error(err.error || "Failed");
            }

            const data = await res.json();
            setDiagram(data.diagram);
            setDiagramTopic(data.topic);
            setDiagramNote(data.note);
            setZoom(1);
            toast.success("Diagram generated!");
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : "Failed to generate diagram";
            toast.error(msg);
        } finally {
            setLoading(false);
        }
    };

    const handleDownload = useCallback(() => {
        if (!svgRef.current) return;
        const svgData = new XMLSerializer().serializeToString(svgRef.current);
        const blob = new Blob([svgData], { type: "image/svg+xml" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `${diagramTopic || "diagram"}.svg`;
        link.click();
        URL.revokeObjectURL(url);
        toast.success("SVG downloaded!");
    }, [diagramTopic]);

    const renderElement = (el: DiagramElement, i: number) => {
        const sw = el.strokeWidth ?? 2;

        switch (el.type) {
            case "rect": {
                const cx = (el.x ?? 0) + (el.w ?? 120) / 2;
                const cy = (el.y ?? 0) + (el.h ?? 50) / 2;
                return (
                    <g key={i}>
                        <rect
                            x={el.x}
                            y={el.y}
                            width={el.w ?? 120}
                            height={el.h ?? 50}
                            fill={el.fill ?? "#EFF6FF"}
                            stroke={el.stroke ?? "#3B82F6"}
                            strokeWidth={sw}
                            rx={el.rx ?? 10}
                        />
                        {el.label && (
                            <LabelText
                                text={el.label}
                                x={cx}
                                y={cy}
                                fontSize={12}
                            />
                        )}
                    </g>
                );
            }

            case "circle":
                return (
                    <g key={i}>
                        <circle
                            cx={el.cx}
                            cy={el.cy}
                            r={el.r ?? 40}
                            fill={el.fill ?? "#F0FDF4"}
                            stroke={el.stroke ?? "#22C55E"}
                            strokeWidth={sw}
                        />
                        {el.label && (
                            <LabelText
                                text={el.label}
                                x={el.cx ?? 0}
                                y={el.cy ?? 0}
                                fontSize={11}
                            />
                        )}
                    </g>
                );

            case "diamond": {
                const cx2 = el.cx ?? (el.x ?? 0) + (el.w ?? 120) / 2;
                const cy2 = el.cy ?? (el.y ?? 0) + (el.h ?? 60) / 2;
                const hw = (el.w ?? 120) / 2;
                const hh = (el.h ?? 60) / 2;
                const pts = `${cx2},${cy2 - hh} ${cx2 + hw},${cy2} ${cx2},${cy2 + hh} ${cx2 - hw},${cy2}`;
                return (
                    <g key={i}>
                        <polygon
                            points={pts}
                            fill={el.fill ?? "#FFF7ED"}
                            stroke={el.stroke ?? "#F97316"}
                            strokeWidth={sw}
                        />
                        {el.label && (
                            <LabelText
                                text={el.label}
                                x={cx2}
                                y={cy2}
                                fontSize={11}
                            />
                        )}
                    </g>
                );
            }

            case "line":
                return (
                    <line
                        key={i}
                        x1={el.x1}
                        y1={el.y1}
                        x2={el.x2}
                        y2={el.y2}
                        stroke={el.stroke ?? "#94A3B8"}
                        strokeWidth={sw}
                        strokeDasharray={el.stroke === "dashed" ? "6 3" : undefined}
                    />
                );

            case "arrow": {
                const dx = (el.x2 ?? 0) - (el.x1 ?? 0);
                const dy = (el.y2 ?? 0) - (el.y1 ?? 0);
                const len = Math.sqrt(dx * dx + dy * dy) || 1;
                const ux = dx / len;
                const uy = dy / len;
                const arrowSize = 9;
                const tipX = el.x2 ?? 0;
                const tipY = el.y2 ?? 0;
                const midX = ((el.x1 ?? 0) + tipX) / 2;
                const midY = ((el.y1 ?? 0) + tipY) / 2;

                return (
                    <g key={i}>
                        <defs>
                            <marker
                                id={`arrow-${i}`}
                                markerWidth="10"
                                markerHeight="7"
                                refX="9"
                                refY="3.5"
                                orient="auto"
                            >
                                <polygon
                                    points="0 0, 10 3.5, 0 7"
                                    fill={el.stroke ?? "#64748B"}
                                />
                            </marker>
                        </defs>
                        <line
                            x1={el.x1}
                            y1={el.y1}
                            x2={tipX - ux * arrowSize}
                            y2={tipY - uy * arrowSize}
                            stroke={el.stroke ?? "#64748B"}
                            strokeWidth={sw}
                            markerEnd={`url(#arrow-${i})`}
                        />
                        {el.label && (
                            <text
                                x={midX + uy * 12}
                                y={midY - ux * 12}
                                textAnchor="middle"
                                dominantBaseline="middle"
                                fill="#475569"
                                fontSize="10"
                                fontFamily="Inter, system-ui, sans-serif"
                            >
                                {el.label}
                            </text>
                        )}
                    </g>
                );
            }

            case "text":
                return (
                    <text
                        key={i}
                        x={el.x}
                        y={el.y}
                        fill={el.fill ?? "#1E293B"}
                        fontSize={el.fontSize ?? 13}
                        fontWeight="600"
                        textAnchor={(el.textAnchor as "start" | "middle" | "end") ?? "start"}
                        fontFamily="Inter, system-ui, sans-serif"
                    >
                        {el.content ?? el.label}
                    </text>
                );

            default:
                return null;
        }
    };

    return (
        <div className="p-4 md:p-8 max-w-6xl mx-auto">
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-6"
            >
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-pink-500 to-rose-600 flex items-center justify-center">
                        <ImageIcon className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold">Medical Diagrams</h1>
                        <p className="text-sm text-muted-foreground">
                            AI-generated SVG diagrams for anatomy, pathways & cycles
                        </p>
                    </div>
                </div>
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                {/* Input Panel */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="lg:col-span-2"
                >
                    <Card className="border-border/50">
                        <CardHeader>
                            <CardTitle className="text-lg">Generate Diagram</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-5">
                            <Input
                                value={topic}
                                onChange={(e) => setTopic(e.target.value)}
                                placeholder="e.g., Krebs Cycle, Heart Anatomy"
                                className="h-12 rounded-xl"
                                onKeyDown={(e) => {
                                    if (e.key === "Enter") handleGenerate();
                                }}
                            />

                            <div>
                                <p className="text-xs text-muted-foreground mb-2">Quick select:</p>
                                <div className="flex flex-wrap gap-2">
                                    {sampleTopics.map((t) => (
                                        <Badge
                                            key={t}
                                            variant="outline"
                                            className="cursor-pointer hover:bg-primary/10 transition-colors text-xs"
                                            onClick={() => setTopic(t)}
                                        >
                                            {t}
                                        </Badge>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <p className="text-sm font-medium mb-2">Style:</p>
                                <div className="grid grid-cols-3 gap-2">
                                    {(
                                        [
                                            { id: "simplified", label: "Simple" },
                                            { id: "flowchart", label: "Flowchart" },
                                            { id: "detailed", label: "Detailed" },
                                        ] as const
                                    ).map((s) => (
                                        <Button
                                            key={s.id}
                                            variant={style === s.id ? "default" : "outline"}
                                            size="sm"
                                            className={`rounded-xl ${style === s.id
                                                    ? "bg-gradient-to-r from-pink-500 to-rose-500 text-white border-0"
                                                    : ""
                                                }`}
                                            onClick={() => setStyle(s.id)}
                                        >
                                            {s.label}
                                        </Button>
                                    ))}
                                </div>
                            </div>

                            <Button
                                onClick={handleGenerate}
                                disabled={loading || !topic.trim()}
                                className="w-full h-12 rounded-xl bg-gradient-to-r from-pink-500 to-rose-600 hover:from-pink-600 hover:to-rose-700 text-white border-0"
                            >
                                {loading ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        Generating...
                                    </>
                                ) : (
                                    <>
                                        <Sparkles className="mr-2 h-4 w-4" />
                                        Generate SVG
                                    </>
                                )}
                            </Button>
                        </CardContent>
                    </Card>
                </motion.div>

                {/* SVG Viewer */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="lg:col-span-3"
                >
                    <Card className="border-border/50 h-full">
                        <CardHeader>
                            <div className="flex items-center justify-between">
                                <CardTitle className="text-lg flex items-center gap-2">
                                    <Sparkles className="w-5 h-5 text-primary" />
                                    {diagram ? diagramTopic : "Preview"}
                                </CardTitle>
                                {diagram && (
                                    <div className="flex items-center gap-1">
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-8 w-8 rounded-lg"
                                            onClick={() => setZoom(Math.max(0.4, zoom - 0.2))}
                                        >
                                            <ZoomOut className="w-4 h-4" />
                                        </Button>
                                        <span className="text-xs text-muted-foreground w-12 text-center">
                                            {Math.round(zoom * 100)}%
                                        </span>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-8 w-8 rounded-lg"
                                            onClick={() => setZoom(Math.min(2, zoom + 0.2))}
                                        >
                                            <ZoomIn className="w-4 h-4" />
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-8 w-8 rounded-lg"
                                            onClick={() => { setDiagram(null); setZoom(1); }}
                                            title="Clear"
                                        >
                                            <RotateCcw className="w-4 h-4" />
                                        </Button>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            className="rounded-lg gap-1 ml-1"
                                            onClick={handleDownload}
                                        >
                                            <Download className="w-4 h-4" />
                                            SVG
                                        </Button>
                                    </div>
                                )}
                            </div>
                        </CardHeader>
                        <CardContent>
                            {loading ? (
                                <div className="flex flex-col items-center justify-center py-20 gap-4">
                                    <Loader2 className="w-10 h-10 animate-spin text-pink-500" />
                                    <p className="text-sm text-muted-foreground">
                                        Generating diagram for <strong>{topic}</strong>…
                                    </p>
                                </div>
                            ) : !diagram ? (
                                <div className="text-center py-16">
                                    <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-pink-500/10 to-rose-500/10 flex items-center justify-center mx-auto mb-4">
                                        <ImageIcon className="w-10 h-10 text-primary/40" />
                                    </div>
                                    <p className="font-medium text-muted-foreground">
                                        No diagram generated yet
                                    </p>
                                    <p className="text-sm text-muted-foreground/60 mt-1">
                                        Pick a topic and style, then click Generate
                                    </p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {/* SVG canvas */}
                                    <div className="overflow-auto rounded-xl bg-white dark:bg-slate-50 border p-3 max-h-[520px]">
                                        <svg
                                            ref={svgRef}
                                            width={(diagram.width ?? 800) * zoom}
                                            height={(diagram.height ?? 600) * zoom}
                                            viewBox={`0 0 ${diagram.width ?? 800} ${diagram.height ?? 600}`}
                                            xmlns="http://www.w3.org/2000/svg"
                                            className="mx-auto block"
                                        >
                                            {/* White background */}
                                            <rect
                                                width={diagram.width ?? 800}
                                                height={diagram.height ?? 600}
                                                fill="white"
                                            />
                                            {/* Subtle grid */}
                                            <defs>
                                                <pattern
                                                    id="smallGrid"
                                                    width="20"
                                                    height="20"
                                                    patternUnits="userSpaceOnUse"
                                                >
                                                    <path
                                                        d="M 20 0 L 0 0 0 20"
                                                        fill="none"
                                                        stroke="#F1F5F9"
                                                        strokeWidth="0.5"
                                                    />
                                                </pattern>
                                            </defs>
                                            <rect
                                                width={diagram.width ?? 800}
                                                height={diagram.height ?? 600}
                                                fill="url(#smallGrid)"
                                            />
                                            {/* Title bar */}
                                            <rect
                                                x={0}
                                                y={0}
                                                width={diagram.width ?? 800}
                                                height={44}
                                                fill="#F8FAFC"
                                            />
                                            <line
                                                x1={0}
                                                y1={44}
                                                x2={diagram.width ?? 800}
                                                y2={44}
                                                stroke="#E2E8F0"
                                                strokeWidth={1}
                                            />
                                            <text
                                                x={(diagram.width ?? 800) / 2}
                                                y={26}
                                                textAnchor="middle"
                                                dominantBaseline="middle"
                                                fill="#0F172A"
                                                fontSize="16"
                                                fontWeight="700"
                                                fontFamily="Inter, system-ui, sans-serif"
                                            >
                                                {diagram.title}
                                            </text>
                                            {/* Elements */}
                                            <g transform="translate(0, 0)">
                                                {diagram.elements.map((el, i) =>
                                                    renderElement(el, i)
                                                )}
                                            </g>
                                        </svg>
                                    </div>

                                    {/* Disclaimer */}
                                    <div className="flex items-start gap-2 p-3 rounded-xl bg-amber-500/10 border border-amber-500/20">
                                        <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
                                        <p className="text-xs text-muted-foreground">{diagramNote}</p>
                                    </div>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </motion.div>
            </div>
        </div>
    );
}
