import { z } from "zod"

//

const DiseaseType = ["Fungal Disease", "Insect Pest", "Mite Pest"] as const
type DiseaseType = (typeof DiseaseType)[number]

const SolutionCategory = ["Cultural", "Biological", "Chemical"] as const
type SolutionCategory = (typeof SolutionCategory)[number]

//

const DiseaseSolutionSchema = z.object({
	class: z.string(),
	name: z.string(),
	agent: z.string(),
	type: z.enum(DiseaseType),
	symptoms: z.string(),
	solutions: z.array(z.object({
		category: z.enum(SolutionCategory),
		steps: z.array(z.string()).min(1),
	})).min(1),
})

const DiseaseSolutionViewSchema = DiseaseSolutionSchema.omit({ class: true })

//

type DiseaseSolutionSchema = z.infer<typeof DiseaseSolutionSchema>
type DiseaseSolutionViewSchema = z.infer<typeof DiseaseSolutionViewSchema>

//

export {
	DiseaseType,
	SolutionCategory,
	DiseaseSolutionSchema,
	DiseaseSolutionViewSchema,
}
