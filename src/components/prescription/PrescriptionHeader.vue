<template>
  <div class="prescription-header w-full bg-white">
    <div class="max-w-4xl mx-auto px-3 py-2 sm:px-6 sm:py-3">
      <div class="doctor-info flex justify-between items-start gap-2">
        <div class="clinic-logo flex-shrink-0">
          <img :src="logoUrl" alt="Clinic Logo" class="h-10 sm:h-16 object-contain">
        </div>
        <div class="doctor-details text-right min-w-0">
          <h2 class="text-sm sm:text-xl font-bold text-gray-900 leading-snug">
            {{ prescription.assigned_doctor_first_name }} {{ prescription.assigned_doctor_last_name }}
          </h2>
          <div class="qualifications text-[9.5px] sm:text-xs text-gray-700 mt-0.5 leading-snug" v-html="cleanedQualifications"></div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  prescription: {
    type: Object,
    default: () => ({})
  },
  logoUrl: {
    type: String,
    default: '/awc_logo.png'
  }
})

// Clean rogue encoding artifacts like 'Â' often caused by UTF-8 non-breaking spaces in Latin-1
const cleanedQualifications = computed(() => {
  if (!props.prescription?.show_in_pad) return ''
  return String(props.prescription.show_in_pad)
    .replace(/Â/g, '')
    .replace(/&nbsp;/g, ' ')
})
</script>

<style scoped>
.prescription-header {
  position: relative;
  width: 100%;
  background: white;
  z-index: 2;
  border-bottom: 1.5px solid #e5e7eb;
}
.qualifications :deep(p),
.qualifications :deep(div) {
  margin: 0;
  line-height: 1.35;
}
</style>
