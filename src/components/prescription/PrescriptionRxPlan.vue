<template>
  <div class="prescription-right-column min-w-0 border-l border-[#269E9A] pl-2.5 sm:pl-8">
    <div class="flex items-center mb-1.5 sm:mb-2">
      <i class="fas fa-prescription text-xl sm:text-3xl text-gray-300 mr-2" aria-hidden="true"></i>
    </div>

    <!-- Medicines -->
    <div>
      <div v-for="(medicine, index) in prescribedMedicines" :key="medicine.id || index" class="mb-2.5 sm:mb-3.5">
        <div class="border-b border-gray-200 pb-2 sm:pb-3">
          <div class="flex items-start">
            <span class="mr-1.5 sm:mr-2 font-bold text-[11px] sm:text-base text-gray-800">{{ index + 1 }}.</span>
            <div class="flex-grow min-w-0">
              <p class="font-bold text-[11px] sm:text-base text-gray-900 leading-snug">
                {{ medicine.x_medicine_name }}
              </p>
              
              <!-- Medicine Details Line: dosage, meal, duration -->
              <div class="flex flex-wrap items-center gap-x-2 sm:gap-x-4 gap-y-0.5 text-[10px] sm:text-sm mt-0.5 mb-1 sm:mb-1.5 text-gray-700">
                <span class="font-medium text-gray-900">{{ medicine.dosage }}</span>
                <span v-if="medicine.medicine_meal" class="text-gray-600">{{ medicine.medicine_meal }}</span>
                <span v-if="medicine.medication_duration" class="text-gray-600">
                  {{ medicine.medication_duration === '0' ? 'As needed' : medicine.medication_duration }}
                </span>
              </div>

              <div v-if="medicine.comment" class="text-[9.5px] sm:text-xs text-gray-500 italic mt-0.5 mb-0.5">
                {{ medicine.comment }}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div v-if="prescribedMedicines.length === 0" class="text-gray-400 text-xs sm:text-sm py-1">
        No medicines prescribed
      </div>
    </div>

    <!-- Therapies -->
    <div v-if="therapies.length > 0" class="mt-3 sm:mt-4 ml-0 sm:ml-4">
      <h3 class="font-bold text-xs sm:text-base mb-0.5 sm:mb-1 text-gray-900">Therapy:</h3>
      <ol class="list-decimal pl-4 sm:pl-5 text-[10px] sm:text-sm text-gray-800 leading-tight sm:leading-normal">
        <li v-for="(therapy, index) in therapies" :key="index">
          {{ therapy.therapy_name }}
          <span v-if="therapy.frequency">({{ therapy.frequency }})</span>
          <span v-if="therapy.comment"> - {{ therapy.comment }}</span>
        </li>
      </ol>
    </div>

    <!-- IPD Admission Section -->
    <div v-if="showIpdAdmission && advices.length === 0" class="mt-3 sm:mt-4 ml-0 sm:ml-4">
      <h3 class="font-bold text-xs sm:text-base mb-0.5 sm:mb-1 text-gray-900">Advice:</h3>
      <ol class="list-decimal pl-4 sm:pl-5 text-[10px] sm:text-sm text-gray-800 leading-tight sm:leading-normal">
        <li>Admission in IPD for {{ ipdAdmission.admission_days }} days</li>
      </ol>
    </div>

    <!-- Advices -->
    <div v-if="advices.length > 0" class="mt-3 sm:mt-4 ml-0 sm:ml-4">
      <h3 class="font-bold text-xs sm:text-base mb-0.5 sm:mb-1 text-gray-900">Advice:</h3>
      <ol class="list-decimal pl-4 sm:pl-5 text-[10px] sm:text-sm text-gray-800 leading-tight sm:leading-normal">
        <li v-for="(advice, index) in advices" :key="'advice-' + index">{{ advice }}</li>
        <li v-if="showIpdAdmission">Admission in IPD for {{ ipdAdmission.admission_days }} days</li>
      </ol>
    </div>

    <!-- Follow-up -->
    <div v-if="prescription.next_visit_date" class="mt-3 sm:mt-4 ml-0 sm:ml-4">
      <h3 class="font-bold text-xs sm:text-base mb-0.5 sm:mb-1 text-gray-900">Follow-up:</h3>
      <p class="text-[10px] sm:text-sm text-gray-800">
        Next visit: {{ formatDate(prescription.next_visit_date) }}
        <span v-if="prescription.follow_up_number && prescription.follow_up_type">
          (in {{ prescription.follow_up_number }} {{ prescription.follow_up_type }})
        </span>
      </p>
    </div>
  </div>
</template>

<script setup>
defineProps({
  prescription: {
    type: Object,
    default: () => ({})
  },
  prescribedMedicines: {
    type: Array,
    default: () => []
  },
  therapies: {
    type: Array,
    default: () => []
  },
  advices: {
    type: Array,
    default: () => []
  },
  showIpdAdmission: {
    type: Boolean,
    default: false
  },
  ipdAdmission: {
    type: Object,
    default: () => ({})
  }
})

const formatDate = (dateString) => {
  if (!dateString) return 'N/A'
  const date = new Date(dateString)
  return date.toLocaleDateString('en-GB')
}
</script>
