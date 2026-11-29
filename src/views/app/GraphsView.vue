<template>
    <v-container>
        <v-row dense>
            <v-col cols="12">
                <EspBreadcrumbs :items="[{ title: 'Graphs' }]"></EspBreadcrumbs>
            </v-col>
            <v-col cols="12" class="d-flex align-center justify-space-between">
                <h4 class="text-grey-darken-1">GRAPHS</h4>
                <v-btn
                    text="Export PDF"
                    color="accent"
                    prepend-icon="mdi-file"
                    :loading="isPDFExporting"
                    :disabled="isGraphLoading || hasGraphError"
                    @click="onClickExportPDF"
                ></v-btn>
            </v-col>
        </v-row>
        <v-row dense>
            <v-col cols="6">
                <v-date-input
                    v-model="graphFrom"
                    label="From"
                    color="accent"
                    prepend-icon=""
                    prepend-inner-icon="mdi-calendar"
                    :max="graphTo ?? undefined"
                    :disabled="isGraphLoading"
                    clearable
                ></v-date-input>
            </v-col>
            <v-col cols="6">
                <v-date-input
                    v-model="graphTo"
                    label="To"
                    color="accent"
                    prepend-icon=""
                    prepend-inner-icon="mdi-calendar"
                    :min="graphFrom ?? undefined"
                    :disabled="isGraphLoading"
                    clearable
                ></v-date-input>
            </v-col>
        </v-row>
        <v-row dense>
            <v-col cols="12" lg="6">
                <v-card class="pt-4" elevation="1">
                    <template #prepend>
                        <v-icon color="blue">mdi-water</v-icon>
                    </template>
                    <template #title>
                        <span>Humidity</span>
                    </template>
                    <template #append>
                        <ReportExportMenu
                            :loading="exportingReport == `humidity`"
                            :disabled="exportingReport != undefined"
                            @select="(format) => onSelectExport(`humidity`, format)"
                        ></ReportExportMenu>
                    </template>
                    <template #subtitle>
                        <span>{{ graphRangeTitle }}</span>
                    </template>
                    <template #text>
                        <v-skeleton-loader v-if="isGraphLoading" type="image"></v-skeleton-loader>
                        <v-empty-state
                            v-else-if="humidities.length === 0"
                            class="chart-empty-state"
                            size="36"
                            icon="mdi-chart-line"
                            title="No humidity readings in this date range"
                        ></v-empty-state>
                        <ReadingChart
                            v-else
                            :color="themeCmp.current.value.colors.accent"
                            :readings="humidities"
                        ></ReadingChart>
                    </template>
                </v-card>
            </v-col>
            <v-col cols="12" lg="6">
                <v-card class="pt-4" elevation="1">
                    <template #prepend>
                        <v-icon color="red">mdi-thermometer</v-icon>
                    </template>
                    <template #title>
                        <span>Temperature</span>
                    </template>
                    <template #append>
                        <ReportExportMenu
                            :loading="exportingReport == `temperature`"
                            :disabled="exportingReport != undefined"
                            @select="(format) => onSelectExport(`temperature`, format)"
                        ></ReportExportMenu>
                    </template>
                    <template #subtitle>
                        <span>{{ graphRangeTitle }}</span>
                    </template>
                    <template #text>
                        <v-skeleton-loader v-if="isGraphLoading" type="image"></v-skeleton-loader>
                        <v-empty-state
                            v-else-if="temperatures.length === 0"
                            class="chart-empty-state"
                            size="36"
                            icon="mdi-chart-line"
                            title="No temperature readings in this date range"
                        ></v-empty-state>
                        <ReadingChart
                            v-else
                            :color="themeCmp.current.value.colors.accent"
                            :readings="temperatures"
                        ></ReadingChart>
                    </template>
                </v-card>
            </v-col>
            <v-col cols="12" lg="6">
                <v-card class="pt-4" elevation="1">
                    <template #prepend>
                        <v-icon color="blue">mdi-water-outline</v-icon>
                    </template>
                    <template #title>
                        <span>Soil Moisture</span>
                    </template>
                    <template #append>
                        <ReportExportMenu
                            :loading="exportingReport == `soilMoisture`"
                            :disabled="exportingReport != undefined"
                            @select="(format) => onSelectExport(`soilMoisture`, format)"
                        ></ReportExportMenu>
                    </template>
                    <template #subtitle>
                        <span>{{ graphRangeTitle }}</span>
                    </template>
                    <template #text>
                        <v-skeleton-loader v-if="isGraphLoading" type="image"></v-skeleton-loader>
                        <v-empty-state
                            v-else-if="soilMoistures.length === 0"
                            class="chart-empty-state"
                            size="36"
                            icon="mdi-chart-line"
                            title="No soil moisture readings in this date range"
                        ></v-empty-state>
                        <ReadingChart
                            v-else
                            :color="themeCmp.current.value.colors.accent"
                            :readings="soilMoistures"
                        ></ReadingChart>
                    </template>
                </v-card>
            </v-col>
            <v-col cols="12" lg="6">
                <v-card class="pt-4" elevation="1">
                    <template #prepend>
                        <v-icon color="orange">mdi-white-balance-sunny</v-icon>
                    </template>
                    <template #title>
                        <span>Light</span>
                    </template>
                    <template #append>
                        <ReportExportMenu
                            :loading="exportingReport == `light`"
                            :disabled="exportingReport != undefined"
                            @select="(format) => onSelectExport(`light`, format)"
                        ></ReportExportMenu>
                    </template>
                    <template #subtitle>
                        <span>{{ graphRangeTitle }}</span>
                    </template>
                    <template #text>
                        <v-skeleton-loader v-if="isGraphLoading" type="image"></v-skeleton-loader>
                        <v-empty-state
                            v-else-if="lights.length === 0"
                            class="chart-empty-state"
                            size="36"
                            icon="mdi-chart-line"
                            title="No light readings in this date range"
                        ></v-empty-state>
                        <ReadingChart
                            v-else
                            :color="themeCmp.current.value.colors.accent"
                            :readings="lights"
                        ></ReadingChart>
                    </template>
                </v-card>
            </v-col>
            <v-col cols="12" lg="6">
                <v-card class="pt-4" elevation="1">
                    <template #prepend>
                        <v-icon color="green">mdi-sprout</v-icon>
                    </template>
                    <template #title>
                        <span>Height History</span>
                    </template>
                    <template #append>
                        <ReportExportMenu
                            :loading="exportingReport == `height`"
                            :disabled="exportingReport != undefined"
                            @select="(format) => onSelectExport(`height`, format)"
                        ></ReportExportMenu>
                    </template>
                    <template #subtitle>
                        <span>{{ graphRangeTitle }} - Estimated plant height</span>
                    </template>
                    <template #text>
                        <v-skeleton-loader v-if="isGraphLoading" type="image"></v-skeleton-loader>
                        <v-empty-state
                            v-else-if="plantHeights.length === 0"
                            class="chart-empty-state"
                            size="36"
                            icon="mdi-chart-line"
                            title="No height history in this date range"
                        ></v-empty-state>
                        <PlantHeightChart
                            v-else
                            :color="themeCmp.current.value.colors.accent"
                            :heights="plantHeights"
                            :centimeters-per-pixel="plantCentimetersPerPixel"
                        ></PlantHeightChart>
                    </template>
                </v-card>
            </v-col>
        </v-row>
        <v-dialog v-model="showExportDialog" max-width="500">
            <v-card class="py-5">
                <v-card-title class="text-center font-weight-bold">Export {{ exportTitle }}</v-card-title>
                <v-card-subtitle class="text-center">Filter and paginate the rows to download.</v-card-subtitle>
                <ReportExportForm
                    :key="exportFormKey"
                    :format="exportFormat"
                    :total="exportTotal"
                    :counting="isCountingExport"
                    :disabled="exportingReport != undefined"
                    @filter="onFilterExport"
                    @submit="onSubmitExport"
                ></ReportExportForm>
            </v-card>
        </v-dialog>
    </v-container>
</template>

<script setup lang="ts">
import EspBreadcrumbs from "@/components/app/EspBreadcrumbs.vue"
import PlantHeightChart from "@/components/app/growth/PlantHeightChart.vue"
import ReadingChart from "@/components/app/monitor/ReadingChart.vue"
import ReportExportForm from "@/components/app/monitor/ReportExportForm.vue"
import ReportExportMenu from "@/components/app/monitor/ReportExportMenu.vue"
import useFileSave from "@/composables/use-file-save"
import usePlantHeight from "@/composables/use-plant-height"
import useReport from "@/composables/use-report"
import type { ReportReading, ReportRow, ReportSection } from "@/composables/use-report"
import useToast from "@/composables/use-toast"
import { useEspStore } from "@/stores/esp"
import { useReadingStore } from "@/stores/reading"
import { toCentimeters } from "@/utils/plant-height"
import { getReadingGuide } from "@/utils/reading.guides"
import type { GraphQuerySchema } from "@/schemas/GraphSchema"
import type { PlantHeightSchema } from "@/schemas/PlantHeightSchema"
import type { ReadingSchema } from "@/schemas/ReadingSchema"
import type { ReportExportSchema, ReportFilterSchema, ReportFormat, ReportQuerySchema } from "@/schemas/ReportSchema"
import { storeToRefs } from "pinia"
import { computed, onMounted, ref, watch } from "vue"
import { useDate, useTheme } from "vuetify"

//

// --- Utils
const dateCmp = useDate()
const toastCmp = useToast()
const themeCmp = useTheme()

// --- Reading
const readingStore = useReadingStore()
const { humidities, temperatures, soilMoistures, lights } = storeToRefs(readingStore)
const espStore = useEspStore()

// --- Plant Height
const plantHeightCmp = usePlantHeight()
const { heights: plantHeights, centimetersPerPixel: plantCentimetersPerPixel } = plantHeightCmp

// --- Graph Date Filter
const graphFrom = ref<Date | null>(new Date())
const graphTo = ref<Date | null>(new Date())
const graphRangeTitle = ref("")
const isGraphLoading = ref(false)
const hasGraphError = ref(false)

const loadGraphs = async () => {
    if (!graphFrom.value || !graphTo.value) return

    const alpha = dateCmp.startOfDay(graphFrom.value) as Date
    const omega = dateCmp.endOfDay(graphTo.value) as Date
    if (!Number.isFinite(alpha.getTime()) || !Number.isFinite(omega.getTime())) return
    if (alpha > omega) return toastCmp.error("From must be on or before To.")

    isGraphLoading.value = true
    const query: GraphQuerySchema = { alpha, omega, graph: true }
    const results = await Promise.allSettled([readingStore.getReadings(query), plantHeightCmp.list(query)])
        .finally(() => isGraphLoading.value = false)

    // --- A failed fetch leaves older data behind, so the title must not claim the new range
    hasGraphError.value = results.some(result => result.status == "rejected")
    if (hasGraphError.value) return toastCmp.error("Something went wrong.")
    graphRangeTitle.value = dateCmp.format(alpha, "keyboardDate") + " to " + dateCmp.format(omega, "keyboardDate")
}

watch([graphFrom, graphTo], loadGraphs)

// --- PDF Exporting
const reportCmp = useReport()
const fileSaveCmp = useFileSave()
const isPDFExporting = ref(false)

const byCreatedAt = (a: ReportReading, b: ReportReading) => a.createdAt.getTime() - b.createdAt.getTime()

const toHeightReading = (h: PlantHeightSchema): ReportReading => ({
    createdAt: h.createdAt,
    value: toCentimeters(h.pixelHeight, h.frameHeight, plantCentimetersPerPixel.value),
    unit: "cm",
})

const pdfPeriod = computed(() => [espStore.selected?.name, graphRangeTitle.value].filter(Boolean).join(" | "))

const pdfSections = computed<ReportSection[]>(() => [
    { title: "Humidity", readings: humidities.value },
    { title: "Temperature", readings: temperatures.value },
    { title: "Soil Moisture", readings: soilMoistures.value },
    { title: "Light", readings: lights.value },
    { title: "Height History", readings: plantHeights.value.map(toHeightReading) },
].map(section => ({
    ...section,
    readings: [...section.readings].sort(byCreatedAt),
    guide: getReadingGuide(section.title),
})))

const onClickExportPDF = async () => {
    isPDFExporting.value = true

    const { err } = await reportCmp.generatePDF(pdfPeriod.value, pdfSections.value, themeCmp.current.value.colors.accent)
        .then((pdf) => pdf.output("datauristring").split(",")[1]!)
        .then((base64) => fileSaveCmp.saveFile(base64, "application/pdf", `report-${Date.now()}.pdf`))
        .then(() => ({ err: undefined }))
        .catch((err) => ({ err }))
        .finally(() => isPDFExporting.value = false)

    if (err) toastCmp.error(err?.message || "Could not export the monitoring report.")
}

// --- Report Exporting
type ReportKey = "humidity" | "temperature" | "soilMoisture" | "light" | "height"
type Report = {
    title: string
    count: (filter: ReportFilterSchema) => Promise<number>
    rows: (query: ReportQuerySchema) => Promise<ReportRow[]>
}

const toReadingRow = (r: ReadingSchema): ReportRow => ({
    "ID": r.id,
    "ESP": espStore.esps.find((e) => e.id == r.espId)?.name ?? "",
    "Reading": r.name,
    "Value": r.value,
    "Unit": r.unit,
    "Recorded At": r.createdAt,
})

const toHeightRow = (h: PlantHeightSchema): ReportRow => ({
    "ID": h.id,
    "Capture ID": h.captureId,
    "Height (cm)": Number(toCentimeters(h.pixelHeight, h.frameHeight, plantCentimetersPerPixel.value).toFixed(1)),
    "Height (%)": h.heightPercent,
    "Pixel Height": h.pixelHeight,
    "Frame Height": h.frameHeight,
    "Recorded At": h.createdAt,
})

const readingReport = (title: string, name: string): Report => ({
    title,
    count: (filter) => readingStore.countReadings(name, filter),
    rows: async (query) => (await readingStore.queryReadings(name, query)).map(toReadingRow),
})

const reports: Record<ReportKey, Report> = {
    humidity: readingReport("Humidity", "Humidity"),
    temperature: readingReport("Temperature", "Temperature"),
    soilMoisture: readingReport("Soil Moisture", "Soil Moisture"),
    light: readingReport("Light", "Light"),
    height: {
        title: "Height History",
        count: (filter) => plantHeightCmp.count(filter),
        rows: async (query) => (await plantHeightCmp.query(query)).map(toHeightRow),
    },
}

const exportReport = ref<ReportKey>("humidity")
const exportFormat = ref<ReportFormat>("csv")
const exportFormKey = ref(0)
const exportTotal = ref<number>()
const exportingReport = ref<ReportKey>()
const isCountingExport = ref(false)
const showExportDialog = ref(false)
const exportTitle = computed(() => reports[exportReport.value].title)

// --- Date inputs pick whole days, so the end date covers until its last moment
const toExportFilter = (filter: ReportFilterSchema) => ({
    alpha: filter.alpha ? dateCmp.startOfDay(filter.alpha) as Date : undefined,
    omega: filter.omega ? dateCmp.endOfDay(filter.omega) as Date : undefined,
})

const onSelectExport = (key: ReportKey, format: ReportFormat) => {
    exportReport.value = key
    exportFormat.value = format
    exportTotal.value = undefined
    exportFormKey.value++
    showExportDialog.value = true
}

let countRequest = 0
const onFilterExport = async (filter: ReportFilterSchema) => {
    // --- Only the latest filter may update the total
    const request = ++countRequest
    isCountingExport.value = true

    const { res, err } = await reports[exportReport.value].count(toExportFilter(filter))
        .then((res) => ({ res, err: undefined }))
        .catch((err) => ({ res: undefined, err }))

    if (request != countRequest) return
    isCountingExport.value = false
    exportTotal.value = res

    if (err) toastCmp.error(err?.message || "Something went wrong.")
}

const onSubmitExport = async (values: ReportExportSchema) => {
    const key = exportReport.value
    const report = reports[key]
    exportingReport.value = key

    const query: ReportQuerySchema = {
        ...toExportFilter(values),
        order: values.order,
        limit: values.limit,
        offset: (values.page - 1) * values.limit,
    }

    const { res, err } = await report.rows(query)
        .then((rows) => reportCmp.generateReport(rows, values.format, report.title))
        .then(({ base64, mime, extension }) => {
            const name = report.title.toLowerCase().replace(/\s+/g, "-")
            return fileSaveCmp.saveFile(base64, mime, `${name}-report-p${values.page}-${Date.now()}.${extension}`)
        })
        .then((res) => ({ res, err: undefined }))
        .catch((err) => ({ res: undefined, err }))
        .finally(() => exportingReport.value = undefined)

    if (err) return toastCmp.error(err?.message || "Something went wrong.")
    toastCmp.success(`${report.title} report exported successfully.`)
    showExportDialog.value = false
}

//

const onMountedCb = async () => {
    await Promise.all([
        loadGraphs(),
        // A missing calibration only falls the estimate back to the frame scale.
        plantHeightCmp.listRatios().catch(() => undefined),
    ])
}

onMounted(onMountedCb)

//

</script>

<style scoped>
.chart-empty-state {
    padding: 12px;
}

.chart-empty-state :deep(.v-empty-state__title) {
    font-size: 0.9375rem;
    margin-bottom: 3px;
}
</style>
