import { ReadingGuideSchema } from "@/schemas/ReadingGuideSchema"
import type { ReadingGuideAdviceSchema, ReadingGuideSide } from "@/schemas/ReadingGuideSchema"

//

/**
 * General ideal ranges and fixes for coffee per sensor reading.
 * Keys in `reading` must match the report section titles (case-insensitive).
 */
const READING_GUIDES = ReadingGuideSchema.array().parse([
	{
		reading: "Temperature",
		min: 18,
		max: 28,
		low: {
			cause: "Cold slows growth and can damage young leaves. Coffee nearly stops growing below about 15 °C.",
			steps: [
				"Close vents or cover the plants at night to keep heat in.",
				"Move the plants away from cold drafts or to a warmer, sheltered spot.",
				"Avoid watering late in the day while it is cold.",
			],
		},
		high: {
			cause: "Heat above about 28 °C stresses the plant, scorches leaves and makes flowers drop.",
			steps: [
				"Add shade (e.g., a 30-50% shade net) during the hottest hours.",
				"Improve airflow with open vents or a fan.",
				"Water early in the morning so the plants stay cool through the day.",
			],
		},
	},
	{
		reading: "Humidity",
		min: 60,
		max: 85,
		low: {
			cause: "Dry air makes leaves lose water quickly and favors red spider mites and leaf miners.",
			steps: [
				"Mist around the plants or wet the floor to raise humidity.",
				"Shield the plants from hot, dry wind.",
				"Mulch the soil to keep moisture around the plants.",
			],
		},
		high: {
			cause: "Very humid air keeps leaves wet for long periods and favors leaf rust and brown eye spot.",
			steps: [
				"Open vents or run a fan to move the air.",
				"Prune and space the plants so leaves dry faster.",
				"Water at the soil, not the leaves, and do it in the morning.",
				"Check the underside of leaves for rust spots.",
			],
		},
	},
	{
		reading: "Soil Moisture",
		min: 40,
		max: 70,
		low: {
			cause: "Dry soil causes wilting and leaf drop, and the roots cannot take up nutrients.",
			steps: [
				"Water deeply until it drains, then wait until the top layer starts to dry.",
				"Mulch the soil to slow evaporation.",
				"Check that the irrigation or watering schedule is actually running.",
			],
		},
		high: {
			cause: "Waterlogged soil starves the roots of air and leads to root rot and yellowing leaves.",
			steps: [
				"Stop watering until the top layer of soil dries.",
				"Make sure pots and beds drain freely; clear blocked drainage holes.",
				"Water based on the soil moisture reading, not on a fixed schedule.",
			],
		},
	},
	{
		reading: "Light",
		min: 10000,
		max: 60000,
		lowCheck: "peak",
		low: {
			cause: "Too little light weakens growth, makes stems long and thin, and reduces flowering.",
			steps: [
				"Move the plants to a brighter spot or thin out the shade above them.",
				"Clean any covers or panels that block light.",
				"Add grow lights to extend the light period if needed.",
			],
		},
		high: {
			cause: "Strong direct sun can scorch leaves and dry out the plants, especially young ones.",
			steps: [
				"Use a 30-50% shade net or plant shade trees.",
				"Water more often on hot, sunny days.",
			],
		},
	},
])

//

type ReadingIssue = ReadingGuideAdviceSchema & { side: ReadingGuideSide, finding: string }

const numberFormat = new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 })

/** Formats a reading value with its unit, e.g. "1,250 lux". */
const formatReadingValue = (value: number, unit = "") => {
	const number = numberFormat.format(value)
	return unit ? `${number} ${unit}` : number
}

/** Returns the guide for a reading name, if one exists. */
const getReadingGuide = (reading: string) => {
	const key = reading.trim().toLowerCase()
	return READING_GUIDES.find(guide => guide.reading.toLowerCase() === key)
}

/** Lists the out-of-range findings with their fixes; empty when every reading is in range. */
const assessReadings = (guide: ReadingGuideSchema, values: number[], unit = "") => {
	const issues: ReadingIssue[] = []
	if (!values.length) return issues

	const total = values.length
	const below = values.filter(v => v < guide.min).length
	const above = values.filter(v => v > guide.max).length
	const peak = values.reduce((a, b) => Math.max(a, b), -Infinity)

	if (guide.lowCheck == "peak" && peak < guide.min) issues.push({
		side: "low",
		finding: `Too low: the highest reading (${formatReadingValue(peak, unit)}) never reached ${formatReadingValue(guide.min, unit)}.`,
		...guide.low,
	})

	if (guide.lowCheck == "each" && below > 0) issues.push({
		side: "low",
		finding: `Too low: ${below} of ${total} readings below ${formatReadingValue(guide.min, unit)}.`,
		...guide.low,
	})

	if (above > 0) issues.push({
		side: "high",
		finding: `Too high: ${above} of ${total} readings above ${formatReadingValue(guide.max, unit)}.`,
		...guide.high,
	})

	return issues
}

//

export { READING_GUIDES, formatReadingValue, getReadingGuide, assessReadings }
export type { ReadingIssue }
