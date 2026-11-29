import { assessReadings, formatReadingValue } from "@/utils/reading.guides"
import type { ReadingGuideSchema } from "@/schemas/ReadingGuideSchema"
import type { ReadingSchema } from "@/schemas/ReadingSchema"
import type { ReportFormat } from "@/schemas/ReportSchema"
import { Chart } from "chart.js/auto"
import { jsPDF } from "jspdf"
import Papa from "papaparse"

//

type ReportRow = Record<string, string | number | Date>
type ReportReading = Pick<ReadingSchema, "createdAt" | "value" | "unit">
type ReportSection = { title: string, readings: ReportReading[], guide?: ReadingGuideSchema }

type PdfColor = number | readonly [number, number, number]
type PdfNote = { lines: string[], bold: boolean, color: PdfColor, bullet: boolean, gap: number }

const reportMimes: Record<ReportFormat, string> = {
    csv: "text/csv",
    xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
}

// --- PDF positions and sizes are in points on a letter page
const pdfLayout = {
    margin: 36,
    titleY: 55,
    periodY: 74,
    sectionsY: 87,
    lineHeight: 12,
    sectionTitleY: 16,
    sectionEmptyY: 36,
    sectionGap: 14,
    chartY: 21,
    chartHeight: 100,
    notesY: 135,
    noteFontSize: 9,
    noteLineHeight: 11,
    noteGap: 5,
    noteIndent: 10,
    noteMuted: 65,
    noteGood: [46, 125, 50],
    noteBad: [198, 40, 40],
    chartScale: 2,
    chartFontSize: 18,
    chartTextColor: "#333",
} as const

const pdfTickFormat = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
})

const halfDay = 12 * 60 * 60 * 1000

//

export default () => {

    //

    const generateCsv = async (json: Object[]) => {
        return Papa.unparse(json)
    }

    const formatDateTime = (date: Date) => {
        const pad = (n: number) => n.toString().padStart(2, "0")
        const day = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
        return `${day} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
    }

    const toBase64 = (buffer: ArrayBuffer) => {
        const bytes = new Uint8Array(buffer)
        let binary = ""
        // --- Chunked so large sheets don't overflow the call stack
        for (let i = 0; i < bytes.length; i += 0x8000) {
            binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
        }
        return btoa(binary)
    }

    const generateXlsx = async (rows: ReportRow[], sheetName: string) => {
        const ExcelJS = (await import("exceljs")).default
        const workbook = new ExcelJS.Workbook()
        const sheet = workbook.addWorksheet(sheetName, { views: [{ state: "frozen", ySplit: 1 }] })

        // --- Columns follow the keys of the first row
        const sample = rows[0] ?? {}
        sheet.columns = Object.entries(sample).map(([key, value]) => ({
            key,
            header: key,
            width: value instanceof Date ? 20 : Math.max(12, key.length + 4),
            ...(value instanceof Date && { style: { numFmt: "yyyy-mm-dd hh:mm:ss" } }),
        }))
        sheet.getRow(1).font = { bold: true }

        // --- Excel has no timezone, so shift dates to show the local wall-clock time
        const toCell = (value: ReportRow[string]) =>
            value instanceof Date ? new Date(value.getTime() - value.getTimezoneOffset() * 60000) : value
        sheet.addRows(rows.map(row => Object.fromEntries(Object.entries(row).map(([k, v]) => [k, toCell(v)]))))

        return await workbook.xlsx.writeBuffer() as ArrayBuffer
    }

    const generateReport = async (rows: ReportRow[], format: ReportFormat, sheetName: string) => {
        const mime = reportMimes[format]

        if (format == "xlsx") {
            const buffer = await generateXlsx(rows, sheetName)
            return { base64: toBase64(buffer), mime, extension: format }
        }

        const serialized = rows.map(row => Object.fromEntries(
            Object.entries(row).map(([k, v]) => [k, v instanceof Date ? formatDateTime(v) : v])
        ))
        const csv = await generateCsv(serialized)
        return { base64: btoa(unescape(encodeURIComponent(csv))), mime, extension: format }
    }

    // --- PDF

    // --- Lets the browser repaint (e.g. a loading button) between heavy chart renders
    const yieldToUi = () => new Promise(resolve => setTimeout(resolve))

    const renderChartImage = (readings: ReportReading[], width: number, color?: string) => {
        const canvas = document.createElement("canvas")
        canvas.width = width * pdfLayout.chartScale
        canvas.height = pdfLayout.chartHeight * pdfLayout.chartScale

        const data = readings.map(reading => ({ x: reading.createdAt.getTime(), y: reading.value }))
        const first = data[0]!.x
        const last = data[data.length - 1]!.x
        // --- A single timestamp would otherwise repeat the same tick label
        const padding = first == last ? halfDay : 0
        const ticks = { color: pdfLayout.chartTextColor, font: { size: pdfLayout.chartFontSize }, maxTicksLimit: 5 }

        const chart = new Chart(canvas, {
            type: "line",
            data: { datasets: [{ data, borderColor: color, borderWidth: 3, pointRadius: data.length == 1 ? 5 : 0 }] },
            options: {
                responsive: false,
                animation: false,
                devicePixelRatio: pdfLayout.chartScale,
                plugins: { legend: { display: false } },
                scales: {
                    x: {
                        type: "linear",
                        min: first - padding,
                        max: last + padding,
                        grid: { display: false },
                        ticks: { ...ticks, maxRotation: 0, callback: value => pdfTickFormat.format(Number(value)) },
                    },
                    y: { ticks },
                },
            },
        })

        try {
            return chart.toBase64Image()
        } finally {
            chart.destroy()
        }
    }

    const drawHeading = (pdf: jsPDF, period: string, width: number) => {
        const { margin, titleY, periodY, sectionsY, lineHeight } = pdfLayout

        pdf.setFont("helvetica", "bold").setFontSize(22).setTextColor(25)
        pdf.text("SGB Monitoring Report", margin, titleY)

        pdf.setFont("helvetica", "normal").setFontSize(10).setTextColor(65)
        const periodLines: string[] = pdf.splitTextToSize(period, width)
        pdf.text(periodLines, margin, periodY)

        return sectionsY + periodLines.length * lineHeight
    }

    const setNoteStyle = (pdf: jsPDF, bold: boolean, color: PdfColor) => {
        pdf.setFont("helvetica", bold ? "bold" : "normal").setFontSize(pdfLayout.noteFontSize)
        if (typeof color == "number") pdf.setTextColor(color)
        else pdf.setTextColor(...color)
    }

    // --- Wraps the text now so the section height is known before drawing
    const toNote = (pdf: jsPDF, text: string, width: number, options: Partial<Omit<PdfNote, "lines">> = {}) => {
        const { bold = false, color = pdfLayout.noteMuted, bullet = false, gap = 0 } = options
        setNoteStyle(pdf, bold, color)
        const lines: string[] = pdf.splitTextToSize(text, bullet ? width - pdfLayout.noteIndent * 2 : width)
        return { lines, bold, color, bullet, gap }
    }

    // --- Summary line, then either an in-range note or each issue with its cause and steps
    const buildNotes = (pdf: jsPDF, section: ReportSection, width: number) => {
        const { noteGap, noteGood, noteBad } = pdfLayout
        const values = section.readings.map(reading => reading.value)
        const unit = section.readings[0]?.unit ?? ""
        if (!values.length) return []

        const min = values.reduce((a, b) => Math.min(a, b), Infinity)
        const max = values.reduce((a, b) => Math.max(a, b), -Infinity)
        const avg = values.reduce((a, b) => a + b, 0) / values.length
        const summary = [
            `Min ${formatReadingValue(min, unit)}`,
            `Avg ${formatReadingValue(avg, unit)}`,
            `Max ${formatReadingValue(max, unit)}`,
        ]

        const { guide } = section
        if (guide) summary.push(`Ideal ${formatReadingValue(guide.min)} to ${formatReadingValue(guide.max, unit)}`)
        const notes = [toNote(pdf, summary.join("   |   "), width)]
        if (!guide) return notes

        const issues = assessReadings(guide, values, unit)
        if (!issues.length) {
            notes.push(toNote(pdf, "Within the ideal range for this period. No action needed.", width, { bold: true, color: noteGood, gap: noteGap }))
            return notes
        }

        for (const issue of issues) {
            notes.push(toNote(pdf, issue.finding, width, { bold: true, color: noteBad, gap: noteGap }))
            notes.push(toNote(pdf, issue.cause, width))
            notes.push(...issue.steps.map(step => toNote(pdf, step, width, { bullet: true })))
        }

        return notes
    }

    const measureSection = (section: ReportSection, notes: PdfNote[]) => {
        const { sectionEmptyY, sectionGap, notesY, noteLineHeight } = pdfLayout
        if (!section.readings.length) return sectionEmptyY + sectionGap

        const notesHeight = notes.reduce((sum, note) => sum + note.gap + note.lines.length * noteLineHeight, 0)
        return notesY + notesHeight - noteLineHeight + sectionGap
    }

    const drawNotes = (pdf: jsPDF, notes: PdfNote[], top: number) => {
        const { margin, notesY, noteLineHeight, noteIndent } = pdfLayout
        let y = top + notesY

        for (const note of notes) {
            setNoteStyle(pdf, note.bold, note.color)
            y += note.gap
            if (note.bullet) pdf.text("-", margin + noteIndent, y)
            for (const line of note.lines) {
                pdf.text(line, note.bullet ? margin + noteIndent * 2 : margin, y)
                y += noteLineHeight
            }
        }
    }

    const drawSection = (pdf: jsPDF, section: ReportSection, notes: PdfNote[], top: number, width: number, color?: string) => {
        const { margin, sectionTitleY, sectionEmptyY, chartY, chartHeight } = pdfLayout
        const unit = section.readings[0]?.unit

        pdf.setDrawColor(205).setLineWidth(0.5).line(margin, top, margin + width, top)
        pdf.setFont("helvetica", "bold").setFontSize(12).setTextColor(25)
        pdf.text(unit ? `${section.title} (${unit})` : section.title, margin, top + sectionTitleY)

        if (!section.readings.length) {
            pdf.setFont("helvetica", "normal").setFontSize(10).setTextColor(65)
            pdf.text("No readings available.", margin, top + sectionEmptyY)
            return
        }

        const image = renderChartImage(section.readings, width, color)
        pdf.addImage(image, "PNG", margin, top + chartY, width, chartHeight, undefined, "FAST")
        drawNotes(pdf, notes, top)
    }

    // --- Sections are drawn in the given order, with readings expected sorted by time
    const generatePDF = async (period: string, sections: ReportSection[], color?: string) => {
        const pdf = new jsPDF({ orientation: "portrait", unit: "pt", format: "letter" })
        pdf.setProperties({ title: "SGB Monitoring Report" })

        const { margin } = pdfLayout
        const width = pdf.internal.pageSize.getWidth() - margin * 2
        const bottom = pdf.internal.pageSize.getHeight() - margin
        let top = drawHeading(pdf, period, width)

        for (const section of sections) {
            const notes = buildNotes(pdf, section, width)
            const height = measureSection(section, notes)

            if (top + height > bottom) {
                pdf.addPage()
                top = margin
            }

            await yieldToUi()
            drawSection(pdf, section, notes, top, width, color)
            top += height
        }

        return pdf
    }

    //

    return { generateCsv, generateXlsx, generateReport, generatePDF }
}

//

export type { ReportRow, ReportReading, ReportSection }
