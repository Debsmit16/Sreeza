"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { AlertTriangle, RefreshCw } from "lucide-react";

export default function GlobalError({
    error,
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    useEffect(() => {
        console.error("Application error:", error);
    }, [error]);

    return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-background">
            <div className="max-w-md w-full text-center space-y-6">
                <div className="w-16 h-16 rounded-2xl bg-destructive/10 flex items-center justify-center mx-auto">
                    <AlertTriangle className="w-8 h-8 text-destructive" />
                </div>

                <div className="space-y-2">
                    <h1 className="text-2xl font-bold">Something went wrong</h1>
                    <p className="text-muted-foreground text-sm">
                        An unexpected error occurred. Please try again.
                    </p>
                    {error.message && (
                        <p className="text-xs text-muted-foreground/60 font-mono bg-muted p-2 rounded-lg mt-3">
                            {error.message}
                        </p>
                    )}
                </div>

                <Button
                    onClick={reset}
                    className="rounded-xl gap-2"
                    variant="outline"
                >
                    <RefreshCw className="w-4 h-4" />
                    Try Again
                </Button>
            </div>
        </div>
    );
}
