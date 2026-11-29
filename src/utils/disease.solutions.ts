import { DiseaseSolutionSchema } from "@/schemas/DiseaseSolutionSchema"

//

/**
 * Field management guidance for each coffee leaf class the CLD model detects.
 * Keys in `class` must match the labels in `VITE_AI_CLD_CLASSES`; "Healthy" has no entry.
 */
const DISEASE_SOLUTIONS = DiseaseSolutionSchema.array().parse([
	{
		class: "Leaf Rust",
		name: "Coffee Leaf Rust",
		agent: "Hemileia vastatrix",
		type: "Fungal Disease",
		symptoms: "Yellow-orange powdery spots on the underside of leaves with pale yellow patches above. Severe infection causes early leaf drop and weak branches.",
		solutions: [
			{
				category: "Cultural",
				steps: [
					"Prune coffee and thin shade trees to improve airflow and let leaves dry faster.",
					"Remove and destroy heavily infected leaves; do not leave them under the plant.",
					"Keep plants well fed with balanced fertilizer (especially nitrogen and potassium) so they can hold on to their leaves.",
					"Control weeds and avoid overcrowding to lower humidity around the canopy.",
					"Replant or renovate with rust-resistant varieties (e.g., Catimor or Sarchimor lines) when possible.",
				],
			},
			{
				category: "Biological",
				steps: [
					"Encourage natural antagonists such as the white fungus Lecanicillium lecanii that parasitizes rust spots.",
					"Use registered Bacillus-based biofungicides as a supplement to good farm practice.",
				],
			},
			{
				category: "Chemical",
				steps: [
					"Spray copper-based protectant fungicides (copper hydroxide or copper oxychloride) before and early in the rainy season.",
					"When infection rises, use systemic fungicides such as triazoles (e.g., cyproconazole, hexaconazole) or strobilurins (e.g., azoxystrobin).",
					"Rotate fungicide groups to prevent resistance, and cover the underside of leaves when spraying.",
				],
			},
		],
	},
	{
		class: "Brown Eye Spot",
		name: "Brown Eye Spot",
		agent: "Cercospora coffeicola",
		type: "Fungal Disease",
		symptoms: "Round brown spots with a light gray or white center and a yellow ring, like an eye. Can also cause dark sunken spots on berries.",
		solutions: [
			{
				category: "Cultural",
				steps: [
					"Correct nutrient deficiencies, especially nitrogen and potassium; poorly fed plants are most affected.",
					"Provide moderate shade to reduce sun and drought stress.",
					"Water regularly during dry periods and improve soil drainage during wet periods.",
					"Collect and destroy fallen infected leaves to reduce spores.",
					"In nurseries, space seedlings well and avoid overhead watering late in the day.",
				],
			},
			{
				category: "Chemical",
				steps: [
					"Apply copper-based fungicides as a protective spray when spots begin to appear.",
					"For heavy infections, use registered systemic fungicides (e.g., triazole and strobilurin mixtures), rotating groups between sprays.",
				],
			},
		],
	},
	{
		class: "Leaf Minor",
		name: "Coffee Leaf Miner",
		agent: "Leucoptera coffeella",
		type: "Insect Pest",
		symptoms: "Irregular brown, dry blotches on the upper leaf surface caused by small larvae feeding inside the leaf. Heavy damage leads to leaf drop.",
		solutions: [
			{
				category: "Cultural",
				steps: [
					"Pick and destroy mined leaves to kill the larvae inside.",
					"Keep moderate shade; leaf miners thrive in full-sun, dry conditions.",
					"Water during long dry spells to reduce plant stress.",
					"Monitor regularly and only treat when mined leaves exceed roughly 20-30%.",
				],
			},
			{
				category: "Biological",
				steps: [
					"Protect natural enemies such as parasitic and predatory wasps by avoiding broad-spectrum insecticides.",
					"Spray neem oil (azadirachtin) products to deter egg laying and feeding.",
				],
			},
			{
				category: "Chemical",
				steps: [
					"If damage passes the threshold, use registered selective insecticides (e.g., chlorantraniliprole) following the label.",
					"Avoid repeated use of the same insecticide group to prevent resistance.",
				],
			},
		],
	},
	{
		class: "Red Spider Mite",
		name: "Red Spider Mite",
		agent: "Oligonychus coffeae",
		type: "Mite Pest",
		symptoms: "Upper leaf surface turns dull, bronze or reddish-brown with tiny mites and fine webbing. Outbreaks are common in hot, dry, and dusty conditions.",
		solutions: [
			{
				category: "Cultural",
				steps: [
					"Irrigate or spray plants with water during dry periods; mites dislike humidity.",
					"Reduce dust on leaves (e.g., wet or cover nearby dirt roads) as dust favors mites.",
					"Maintain shade and avoid stressing plants with drought.",
					"Avoid pyrethroid insecticides that kill natural predators and trigger mite outbreaks.",
				],
			},
			{
				category: "Biological",
				steps: [
					"Conserve or release predatory mites (Phytoseiidae) and mite-eating ladybird beetles (Stethorus).",
					"Spray neem oil or insecticidal soap, covering the upper surface of affected leaves.",
				],
			},
			{
				category: "Chemical",
				steps: [
					"Use wettable sulfur or a registered acaricide (e.g., abamectin or spiromesifen) when infestation is heavy.",
					"Rotate acaricide groups between sprays to prevent resistance.",
				],
			},
		],
	},
])

//

/** Returns the solutions for the detected classes, once per disease and in detection order. */
const getDiseaseSolutions = (classes: string[]) => {
	const keys = [...new Set(classes.map(c => c.trim().toLowerCase()))]
	return keys
		.map(key => DISEASE_SOLUTIONS.find(s => s.class.toLowerCase() === key))
		.filter((s): s is DiseaseSolutionSchema => !!s)
}

//

export { DISEASE_SOLUTIONS, getDiseaseSolutions }
