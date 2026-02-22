import { generateAIResponse } from "@/lib/ai";
import { getRequiredSession } from "@/lib/session";
import { checkAndIncrementAiLimit } from "@/lib/rate-limit";
import { validateBody, diagramSchema } from "@/lib/validations";
import { errorResponse, InternalError } from "@/lib/errors";

const SVG_SYSTEM_PROMPT = `You are a professional medical diagram generator. Generate a JSON diagram layout for medical topics.

STRICT RULES:
1. Return ONLY valid JSON — no markdown, no code blocks, no explanations
2. The title text MUST be short (max 5 words)
3. Label text MUST be short (max 3 words per label). Use abbreviations freely.
4. Arrows should point FROM one element TO another to show flow/connection
5. Use a canvas of width=800, height=600. Keep ALL elements within bounds (x: 20-780, y: 40-560)
6. NEVER overlap elements. Space them evenly. Rects: at least 30px gap between them.
7. For flowcharts: lay elements top-to-bottom (y: 60, 150, 240, 330, 420, 510) centered at x=400
8. For anatomy: use a spatial map layout showing relative positions
9. Include 8-14 elements total (not counting labels)

JSON Structure (EXACTLY this format):
{
  "title": "Short Title",
  "width": 800,
  "height": 600,
  "elements": [
    { "type": "rect", "x": 100, "y": 80, "w": 160, "h": 50, "rx": 10, "fill": "#EFF6FF", "stroke": "#3B82F6", "strokeWidth": 2, "label": "Name" },
    { "type": "circle", "cx": 400, "cy": 200, "r": 45, "fill": "#F0FDF4", "stroke": "#22C55E", "strokeWidth": 2, "label": "Name" },
    { "type": "arrow", "x1": 180, "y1": 130, "x2": 355, "y2": 200, "stroke": "#64748B", "strokeWidth": 2, "label": "" },
    { "type": "text", "x": 400, "y": 32, "content": "Subtitle or category", "fontSize": 13, "fill": "#64748B", "textAnchor": "middle" },
    { "type": "diamond", "cx": 400, "cy": 300, "w": 140, "h": 60, "fill": "#FFF7ED", "stroke": "#F97316", "strokeWidth": 2, "label": "Decision" }
  ]
}

Element palette:
- rect: boxes for structures/organs/steps
- circle: nodes/cells/junctions  
- arrow: connections and flow (include label only if needed for the connection name)
- text: standalone labels, titles, legends
- diamond: decision points in flowcharts

Color coding:
- Primary structures: fill="#EFF6FF" stroke="#3B82F6" (blue)
- Output/product: fill="#F0FDF4" stroke="#22C55E" (green)  
- Pathological/input: fill="#FEF2F2" stroke="#EF4444" (red)
- Intermediate: fill="#FFF7ED" stroke="#F97316" (orange)
- Neural/electrical: fill="#FAF5FF" stroke="#A855F7" (purple)
- Text labels: fill="#1E293B"
- Subtitle text: fill="#64748B"
- Arrow stroke: "#94A3B8"`;

export async function POST(req: Request) {
    try {
        const session = await getRequiredSession();
        await checkAndIncrementAiLimit(session.userId);

        const body = await req.json();
        const { topic, style } = validateBody(diagramSchema, body);

        const styleGuide =
            style === "simplified"
                ? "Create a simplified overview with 6-8 key structures only. Use large clear boxes."
                : style === "detailed"
                    ? "Create a detailed diagram with 12-14 elements showing all major components and connections."
                    : "Create a flowchart showing the process/pathway step by step top-to-bottom. Use arrows to show flow direction.";

        const response = await generateAIResponse(
            SVG_SYSTEM_PROMPT,
            `Generate a professional medical diagram JSON for: "${topic}". ${styleGuide}
            
IMPORTANT: Keep ALL labels short (max 3 words). Return ONLY the JSON object, nothing else.`,
            { temperature: 0.2 }
        );

        // Parse JSON from response — strip any accidental markdown
        let diagramData;
        try {
            const cleaned = response
                .replace(/```json\n?/gi, "")
                .replace(/```\n?/g, "")
                .trim();
            const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
            diagramData = jsonMatch
                ? JSON.parse(jsonMatch[0])
                : JSON.parse(cleaned);
        } catch {
            throw new InternalError("Failed to parse diagram data from AI response");
        }

        if (!diagramData.elements || !Array.isArray(diagramData.elements)) {
            throw new InternalError("Invalid diagram structure returned by AI");
        }

        return Response.json({
            diagram: diagramData,
            topic,
            style,
            note: "AI-generated diagram. Verify anatomical details with your textbook before exam use.",
        });
    } catch (error) {
        return errorResponse(error);
    }
}
