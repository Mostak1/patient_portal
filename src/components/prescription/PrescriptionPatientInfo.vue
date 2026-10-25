<template>
  <div class="prescription-patient-info patient-info border border-black rounded-xl sm:rounded-2xl py-2 px-2 sm:py-3 sm:px-4 mb-3 sm:mb-4 grid grid-cols-12 text-center mt-1 items-center">
    <!-- Patient Name: 4 cols on mobile, 4 cols on desktop -->
    <div class="col-span-4 min-w-0 pr-1 text-center">
      <p class="text-[9px] sm:text-xs text-gray-600 font-medium uppercase tracking-tight leading-normal mb-1">Patient Name</p>
      <p class="font-bold text-[10px] sm:text-sm text-gray-900 leading-normal overflow-visible">
        {{ fullName }}
      </p>
      <p v-if="prescription.customerId" class="text-[9px] sm:text-xs text-gray-600 leading-normal mt-0.5">
        ({{ prescription.customerId }})
      </p>
    </div>

    <!-- Age: 2 cols on mobile, 2 cols on desktop -->
    <div class="col-span-2 min-w-0 px-0.5 text-center">
      <p class="text-[9px] sm:text-xs text-gray-600 font-medium uppercase tracking-tight leading-normal mb-1">Age</p>
      <p class="text-[10px] sm:text-sm text-gray-900 font-semibold leading-normal">{{ prescription.age || 'N/A' }}</p>
    </div>

    <!-- Sex: 2 cols on mobile, 2 cols on desktop -->
    <div class="col-span-2 min-w-0 px-0.5 text-center">
      <p class="text-[9px] sm:text-xs text-gray-600 font-medium uppercase tracking-tight leading-normal mb-1">Sex</p>
      <p class="text-[10px] sm:text-sm text-gray-900 font-semibold leading-normal">{{ capitalizeFirstLetter(prescription.gender) || 'N/A' }}</p>
    </div>

    <!-- Date: 2 cols on mobile, 2 cols on desktop -->
    <div class="col-span-2 min-w-0 px-0.5 text-center">
      <p class="text-[9px] sm:text-xs text-gray-600 font-medium uppercase tracking-tight leading-normal mb-1">Date</p>
      <p class="text-[9px] sm:text-xs text-gray-900 font-semibold leading-normal whitespace-nowrap">{{ formatDate(prescription.visit_date) }}</p>
    </div>

    <!-- Barcode: 2 cols on mobile, 2 cols on desktop -->
    <div class="col-span-2 min-w-0 flex items-center justify-center pl-1">
      <img
        v-if="barcodeSrc"
        :src="barcodeSrc"
        alt="Barcode"
        class="h-5 sm:h-8 max-w-full object-contain"
      >
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { API_URLS } from '../../config/api'

const props = defineProps({
  prescription: {
    type: Object,
    default: () => ({})
  }
})

const barcodeSrc = computed(() => {
  if (props.prescription.barcode_data_url) {
    return props.prescription.barcode_data_url
  }
  return props.prescription.customerId ? generateBarcode(props.prescription.customerId) : null
})

const fullName = computed(() => {
  return `${props.prescription.patient_first_name || ''} ${props.prescription.patient_last_name || ''}`.trim() || 'N/A'
})

const formatDate = (dateString) => {
  if (!dateString) return 'N/A'
  const date = new Date(dateString)
  return date.toLocaleDateString('en-GB')
}

const capitalizeFirstLetter = (string) => {
  if (!string) return ''
  return string.charAt(0).toUpperCase() + string.slice(1)
}

const generateBarcode = (text) => {
  return API_URLS.barcode(text)
}
</script>

<style scoped>
.prescription-patient-info {
  width: 100%;
}
</style>
