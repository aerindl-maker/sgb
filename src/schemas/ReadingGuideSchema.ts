import { z } from "zod"

//

/**
 * How the low bound is checked:
 * - "each": any reading below `min` counts (e.g. temperature).
 * - "peak": only the brightest reading must reach `min`, so night-time zeros don't count (e.g. light).
 */
const ReadingGuideCheck = ["each", "peak"] as const
type ReadingGuideCheck = (typeof ReadingGuideCheck)[number]

const ReadingGuideSide = ["low", "high"] as const
type ReadingGuideSide = (typeof ReadingGuideSide)[number]

//

const ReadingGuideAdviceSchema = z.object({
	cause: z.string(),
	steps: z.array(z.string()).min(1),
})

const ReadingGuideSchema = z.object({
	reading: z.string(),
	min: z.number(),
	max: z.number(),
	lowCheck: z.enum(ReadingGuideCheck).default("each"),
	low: ReadingGuideAdviceSchema,
	high: ReadingGuideAdviceSchema,
}).refine(guide => guide.min < guide.max, { path: ["max"], message: "max must be greater than min." })

//

type ReadingGuideAdviceSchema = z.infer<typeof ReadingGuideAdviceSchema>
type ReadingGuideSchema = z.infer<typeof ReadingGuideSchema>

//

export {
	ReadingGuideCheck,
	ReadingGuideSide,
	ReadingGuideAdviceSchema,
	ReadingGuideSchema,
}
