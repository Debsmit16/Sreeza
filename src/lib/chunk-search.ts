/**
 * Keyword-based chunk search for document Q&A.
 * Zero-cost alternative to vector embeddings.
 */

/**
 * Score a chunk by keyword overlap with the query.
 * Returns a score from 0 to 1.
 */
export function scoreChunkByKeywords(chunk: string, query: string): number {
    const chunkLower = chunk.toLowerCase();
    const queryWords = query
        .toLowerCase()
        .split(/\s+/)
        .filter((w) => w.length > 2); // ignore short words

    if (queryWords.length === 0) return 0;

    let matches = 0;
    for (const word of queryWords) {
        if (chunkLower.includes(word)) {
            matches++;
            // Bonus for exact phrase matches
            if (chunkLower.includes(query.toLowerCase())) {
                matches += 2;
            }
        }
    }

    return Math.min(matches / queryWords.length, 1);
}

/**
 * Get the top K most relevant chunks for a query.
 */
export function getTopChunks(
    chunks: { text: string; index: number }[],
    query: string,
    topK: number = 3
): { text: string; index: number; score: number }[] {
    const scored = chunks.map((c) => ({
        ...c,
        score: scoreChunkByKeywords(c.text, query),
    }));

    scored.sort((a, b) => b.score - a.score);

    return scored.slice(0, topK).filter((c) => c.score > 0);
}

/**
 * Simple chunk splitter for document text.
 * Uses the existing chunkText from utils but provides the adapter interface.
 */
export function buildSearchableChunks(
    text: string,
    chunkSize: number = 500,
    overlap: number = 50
): { text: string; index: number }[] {
    const words = text.split(/\s+/);
    const chunks: { text: string; index: number }[] = [];
    let i = 0;
    let chunkIndex = 0;

    while (i < words.length) {
        const chunk = words.slice(i, i + chunkSize).join(" ");
        if (chunk.trim()) {
            chunks.push({ text: chunk.trim(), index: chunkIndex });
            chunkIndex++;
        }
        i += chunkSize - overlap;
    }

    return chunks;
}
