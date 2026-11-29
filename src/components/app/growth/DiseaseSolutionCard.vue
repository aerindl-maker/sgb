<template>
	<v-card>
		<v-card-item>
			<v-card-title class="text-accent font-weight-bold">
				Recommended Solutions
			</v-card-title>
			<v-card-subtitle class="text-wrap">
				Detected coffee leaf diseases and how to manage them.
			</v-card-subtitle>
		</v-card-item>
		<v-card-text class="pt-2">
			<v-expansion-panels
				variant="accordion"
				:model-value="0"
			>
				<v-expansion-panel
					v-for="disease in diseases"
					:key="disease.name"
				>
					<v-expansion-panel-title>
						<div class="d-flex flex-column ga-1">
							<span class="font-weight-bold">{{ disease.name }}</span>
							<span class="text-caption text-grey-darken-1">
								<i>{{ disease.agent }}</i> &middot; {{ disease.type }}
							</span>
						</div>
					</v-expansion-panel-title>
					<v-expansion-panel-text>
						<v-alert
							density="compact"
							variant="tonal"
							color="accent"
							icon="mdi-leaf"
							class="text-body-2 mb-3"
							:text="disease.symptoms"
						></v-alert>
						<div
							v-for="solution in disease.solutions"
							:key="solution.category"
							class="mb-2"
						>
							<v-chip
								size="small"
								label
								:color="categoryColors[solution.category]"
								:prepend-icon="categoryIcons[solution.category]"
								:text="solution.category"
							></v-chip>
							<v-list
								density="compact"
								class="py-1"
							>
								<v-list-item
									v-for="(step, i) in solution.steps"
									:key="i"
									class="px-1"
									min-height="0"
								>
									<template #prepend>
										<v-icon
											size="small"
											icon="mdi-check-circle-outline"
											class="me-n4"
											:color="categoryColors[solution.category]"
										></v-icon>
									</template>
									<v-list-item-title class="text-body-2 text-wrap">
										{{ step }}
									</v-list-item-title>
								</v-list-item>
							</v-list>
						</div>
					</v-expansion-panel-text>
				</v-expansion-panel>
			</v-expansion-panels>
			<p class="text-caption text-grey-darken-1 mt-3">
				Always follow product labels and local regulations, wear protective gear when spraying,
				and consult your local agriculturist for the right product and dosage.
			</p>
		</v-card-text>
		<v-card-actions class="px-5">
			<v-spacer></v-spacer>
			<v-btn
				text="Close"
				color="red"
				@click="onClose"
			></v-btn>
		</v-card-actions>
	</v-card>
</template>

<script setup lang="ts">
import type { DiseaseSolutionViewSchema, SolutionCategory } from "@/schemas/DiseaseSolutionSchema"

//

// --- States
defineProps<{
	diseases: DiseaseSolutionViewSchema[]
	onClose?: () => any
}>()

const categoryColors: Record<SolutionCategory, string> = {
	Cultural: "accent",
	Biological: "green",
	Chemical: "orange-darken-2",
}

const categoryIcons: Record<SolutionCategory, string> = {
	Cultural: "mdi-sprout",
	Biological: "mdi-ladybug",
	Chemical: "mdi-spray",
}

//
</script>
