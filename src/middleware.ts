export { auth as middleware } from "@/lib/auth";

export const config = {
    matcher: [
        "/dashboard/:path*",
        "/api/ai/:path*",
        "/api/documents/:path*",
        "/api/flashcards/:path*",
        "/api/quiz-results/:path*",
        "/api/study-plans/:path*",
        "/api/revision-logs/:path*",
        "/api/analytics/:path*",
        "/api/subjects/:path*",
        "/api/chapters/:path*",
    ],
};
