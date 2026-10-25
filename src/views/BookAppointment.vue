<template>
  <div class="booking-page">
    <div class="booking-container">
      <!-- Breadcrumb & Header -->
      <div class="booking-header">
        <RouterLink to="/dashboard" class="back-link">
          <i class="fas fa-arrow-left" aria-hidden="true"></i> Back to Dashboard
        </RouterLink>
        <h1>Book a Clinic Appointment</h1>
        <p class="booking-subtitle">Select your consultation preferences, preferred branch, doctor, and convenient time slot.</p>
      </div>

      <!-- Stepper Indicator -->
      <div class="stepper" aria-label="Appointment booking steps">
        <div class="step-item" :class="{ active: currentStep === 1, completed: currentStep > 1 }">
          <div class="step-circle"><i v-if="currentStep > 1" class="fas fa-check"></i><span v-else>1</span></div>
          <span class="step-label">Branch & Type</span>
        </div>
        <div class="step-connector" :class="{ active: currentStep > 1 }"></div>
        <div class="step-item" :class="{ active: currentStep === 2, completed: currentStep > 2 }">
          <div class="step-circle"><i v-if="currentStep > 2" class="fas fa-check"></i><span v-else>2</span></div>
          <span class="step-label">Date</span>
        </div>
        <div class="step-connector" :class="{ active: currentStep > 2 }"></div>
        <div class="step-item" :class="{ active: currentStep === 3, completed: currentStep > 3 }">
          <div class="step-circle"><i v-if="currentStep > 3" class="fas fa-check"></i><span v-else>3</span></div>
          <span class="step-label">Doctor & Slot</span>
        </div>
        <div class="step-connector" :class="{ active: currentStep > 3 }"></div>
        <div class="step-item" :class="{ active: currentStep === 4, completed: isConfirmed }">
          <div class="step-circle"><i v-if="isConfirmed" class="fas fa-check"></i><span v-else>4</span></div>
          <span class="step-label">Confirm</span>
        </div>
      </div>

      <!-- Error Alert -->
      <div v-if="error" class="alert-box alert-error" role="alert">
        <i class="fas fa-circle-exclamation"></i>
        <span>{{ error }}</span>
      </div>

      <!-- SUCCESS CONFIRMATION VIEW -->
      <div v-if="isConfirmed" class="confirmed-card">
        <div class="confirmed-icon">
          <i class="fas fa-calendar-check"></i>
        </div>
        <h2>Appointment Request Submitted!</h2>
        <p class="confirmed-desc">
          Your appointment has been registered. Our reception desk will verify and send you an SMS confirmation.
        </p>

        <div class="summary-details">
          <div class="summary-row">
            <span class="summary-key">Appointment Number:</span>
            <span class="summary-val highlight">{{ confirmedData.appointment_number }}</span>
          </div>
          <div class="summary-row">
            <span class="summary-key">Patient Type:</span>
            <span class="summary-val">{{ patientTypeLabel }}</span>
          </div>
          <div class="summary-row">
            <span class="summary-key">Appointment Media:</span>
            <span class="summary-val">{{ mediaLabel }}</span>
          </div>
          <div class="summary-row">
            <span class="summary-key">Date & Time:</span>
            <span class="summary-val">{{ confirmedData.request_date }} ({{ confirmedData.slot }})</span>
          </div>
          <div class="summary-row">
            <span class="summary-key">Doctor:</span>
            <span class="summary-val">{{ formatDoctorName(selectedDoctor) }}</span>
          </div>
          <div class="summary-row">
            <span class="summary-key">Clinic Location:</span>
            <span class="summary-val">{{ selectedLocation?.name }}</span>
          </div>
        </div>

        <div class="confirmed-actions">
          <RouterLink to="/dashboard" class="btn btn-primary">Go to Dashboard</RouterLink>
          <!-- <button type="button" class="btn btn-secondary" @click="resetBooking">Book Another Appointment</button> -->
        </div>
      </div>

      <!-- STEP 1: PREFERENCES & BRANCH LOCATION -->
      <div v-else-if="currentStep === 1" class="step-content">
        <h2 class="step-title"><i class="fas fa-sliders"></i> Consultation Preferences & Branch</h2>
        <p class="step-desc">Select your patient type, clinic branch, and appointment media.</p>

        <!-- Dropdown 1: Patient Type -->
        <div class="form-section-block">
          <label class="section-label" for="patient-type-select">
            <i class="fas fa-user-tag"></i> 1. Patient Type
          </label>
          <div class="custom-select-wrapper">
            <select
              id="patient-type-select"
              v-model="selectedPatientType"
              class="form-select-input"
            >
              <option v-for="opt in patientTypeOptions" :key="opt.value" :value="opt.value">
                {{ opt.label }}
              </option>
            </select>
            <i class="fas fa-chevron-down select-chevron" aria-hidden="true"></i>
          </div>
        </div>

        <!-- Dropdown 2: Branch Location -->
        <div class="form-section-block">
          <label class="section-label" for="branch-location-select">
            <i class="fas fa-hospital"></i> 2. Clinic Branch Location
          </label>
          <div v-if="loadingLocations" class="loading-state">
            <div class="spinner"></div> Loading available branches...
          </div>
          <div v-else class="custom-select-wrapper">
            <select
              id="branch-location-select"
              v-model="selectedLocationId"
              class="form-select-input"
              @change="onLocationChange"
            >
              <option value="" disabled>-- Select Clinic Branch --</option>
              <option v-for="loc in locations" :key="loc.id" :value="loc.id">
                {{ loc.name }}{{ [loc.city, loc.state].filter(Boolean).length ? ` (${[loc.city, loc.state].filter(Boolean).join(', ')})` : '' }}
              </option>
            </select>
            <i class="fas fa-chevron-down select-chevron" aria-hidden="true"></i>
          </div>
        </div>

        <!-- Dropdown 3: Appointment Media -->
        <div class="form-section-block">
          <label class="section-label" for="appointment-media-select">
            <i class="fas fa-headset"></i> 3. Appointment Media
          </label>
          <div class="custom-select-wrapper">
            <select
              id="appointment-media-select"
              v-model="selectedMedia"
              class="form-select-input"
            >
              <option v-for="opt in mediaOptions" :key="opt.value" :value="opt.value">
                {{ opt.label }}
              </option>
            </select>
            <i class="fas fa-chevron-down select-chevron" aria-hidden="true"></i>
          </div>
        </div>

        <div class="step-nav">
          <div></div>
          <button class="btn btn-primary" :disabled="!selectedLocation" @click="goToStep(2)">
            Next: Select Date <i class="fas fa-arrow-right"></i>
          </button>
        </div>
      </div>

      <!-- STEP 2: SELECT DATE -->
      <div v-else-if="currentStep === 2" class="step-content">
        <h2 class="step-title"><i class="fas fa-calendar-day"></i> Choose Consultation Date</h2>
        <p class="step-desc">Showing available consultation dates at <strong>{{ selectedLocation?.name }}</strong>.</p>

        <div class="date-selection-box">
          <label class="form-label">Available Dates (Next 30 Days)</label>
          <div v-if="loadingDates" class="loading-state">
            <div class="spinner"></div> Finding available consultation dates...
          </div>
          <div v-else-if="availableDates.length === 0" class="empty-state">
            <i class="fas fa-calendar-xmark"></i>
            <p>No open consultation dates found in the next 30 days for this branch. Please check back soon or try selecting another branch.</p>
          </div>
          <div v-else class="date-chips-wrap">
            <button
              v-for="d in availableDates"
              :key="d"
              type="button"
              class="date-chip"
              :class="{ selected: selectedDate === d }"
              @click="selectDate(d)"
            >
              <span class="chip-weekday">{{ formatWeekday(d) }}</span>
              <span class="chip-date">{{ formatDateDay(d) }}</span>
            </button>
          </div>
        </div>

        <div class="step-nav">
          <button class="btn btn-secondary" @click="goToStep(1)">
            <i class="fas fa-arrow-left"></i> <span>Back</span>
          </button>
          <button class="btn btn-primary" :disabled="!selectedDate" @click="goToStep(3)">
            <span>Next: Doctor & Slot</span> <i class="fas fa-arrow-right"></i>
          </button>
        </div>
      </div>

      <!-- STEP 3: SELECT DOCTOR (DROPDOWN) & TIME SLOT -->
      <div v-else-if="currentStep === 3" class="step-content">
        <h2 class="step-title"><i class="fas fa-user-doctor"></i> Select Doctor & Time Slot</h2>
        <p class="step-desc">
          Available medical doctors at <strong>{{ selectedLocation?.name }}</strong> on <strong>{{ selectedDate }}</strong>.
        </p>

        <div v-if="loadingDoctors" class="loading-state">
          <div class="spinner"></div> Finding scheduled doctors for this date...
        </div>

        <div v-else-if="doctors.length === 0" class="empty-state">
          <i class="fas fa-user-slash"></i>
          <p>No medical doctors are currently scheduled at this branch on <strong>{{ selectedDate }}</strong>.</p>
          <button class="btn btn-secondary" style="margin-top: 1rem;" @click="goToStep(2)">
            <i class="fas fa-arrow-left"></i> Choose Another Date
          </button>
        </div>

        <div v-else class="doctor-slot-flow">
          <!-- Doctor Dropdown Selector -->
          <div class="doctor-dropdown-box">
            <label class="form-label" for="doctor-select">
              <i class="fas fa-stethoscope"></i> Select Doctor from Schedule
            </label>
            <div class="custom-select-wrapper">
              <select
                id="doctor-select"
                v-model="selectedDoctorId"
                class="doctor-select-input"
                @change="onDoctorChange"
              >
                <option value="" disabled>-- Select an available doctor --</option>
                <option v-for="doc in doctors" :key="doc.id" :value="doc.id">
                  {{ formatDoctorName(doc) }} — {{ doc.specialist || doc.designation || 'Consultant' }}
                </option>
              </select>
              <i class="fas fa-chevron-down select-chevron" aria-hidden="true"></i>
            </div>
          </div>

          <!-- Doctor Summary Card (Preview - Zero fee display) -->
          <div v-if="selectedDoctor" class="selected-doctor-summary-card">
            <div class="doc-summary-header">
              <div class="doc-avatar">
                <i class="fas fa-user-md"></i>
              </div>
              <div class="doc-meta">
                <h3>{{ formatDoctorName(selectedDoctor) }}</h3>
                <div class="doc-tags">
                  <span class="badge-designation">{{ selectedDoctor.designation || 'Consultant' }}</span>
                  <span v-if="selectedDoctor.specialist" class="badge-specialist">{{ selectedDoctor.specialist }}</span>
                </div>
              </div>
            </div>
            <div class="doc-meta-row">
              <span v-if="selectedDoctor.room" class="meta-tag"><i class="fas fa-door-open"></i> Room: {{ selectedDoctor.room }}</span>
              <span v-if="selectedDoctor.gender" class="meta-tag"><i class="fas fa-venus-mars"></i> {{ selectedDoctor.gender }}</span>
              <span class="meta-tag"><i class="fas fa-hospital"></i> {{ selectedLocation?.name }}</span>
            </div>
            <p v-if="selectedDoctor.description" class="doc-desc">{{ selectedDoctor.description }}</p>
          </div>

          <!-- Time Slots for Selected Doctor -->
          <div v-if="selectedDoctor" class="slots-box">
            <label class="form-label"><i class="fas fa-clock"></i> Available Time Slots for {{ selectedDate }}</label>
            <div v-if="loadingSlots" class="loading-state">
              <div class="spinner"></div> Checking open slots for {{ formatDoctorName(selectedDoctor) }}...
            </div>
            <div v-else-if="slots.length === 0" class="empty-state">
              <i class="fas fa-hourglass-end"></i>
              <p>No open slots available for this doctor on {{ selectedDate }}. Please select another doctor from the dropdown or choose a different date.</p>
            </div>
            <div v-else class="slots-grid">
              <button
                v-for="slot in slots"
                :key="slot.index"
                type="button"
                class="slot-btn"
                :class="{
                  selected: selectedSlot?.index === slot.index,
                  disabled: !slot.is_available
                }"
                :disabled="!slot.is_available"
                @click="selectSlot(slot)"
              >
                <span class="slot-time">{{ slot.time_label }}</span>
                <span class="slot-capacity-badge" :class="slot.is_available ? 'badge-open' : 'badge-full'">
                  {{ slot.is_available ? `${slot.available} spots left` : 'Full' }}
                </span>
              </button>
            </div>
          </div>
        </div>

        <div class="step-nav">
          <button class="btn btn-secondary" @click="goToStep(2)">
            <i class="fas fa-arrow-left"></i> <span>Change Date</span>
          </button>
          <button class="btn btn-primary" :disabled="!selectedDoctor || !selectedSlot" @click="goToStep(4)">
            <span>Review & Confirm</span> <i class="fas fa-arrow-right"></i>
          </button>
        </div>
      </div>

      <!-- STEP 4: REVIEW & CONFIRM -->
      <div v-else-if="currentStep === 4" class="step-content">
        <h2 class="step-title"><i class="fas fa-clipboard-check"></i> Review & Submit Request</h2>
        <p class="step-desc">Please verify your booking details before confirmation.</p>

        <div class="review-card">
          <div class="review-item">
            <span class="review-label"><i class="fas fa-user-tag"></i> Patient Type</span>
            <span class="review-value">{{ patientTypeLabel }}</span>
          </div>
          <div class="review-item">
            <span class="review-label"><i class="fas fa-hospital"></i> Branch</span>
            <span class="review-value">{{ selectedLocation?.name }}</span>
          </div>
          <div class="review-item">
            <span class="review-label"><i class="fas fa-headset"></i> Appointment Media</span>
            <span class="review-value">{{ mediaLabel }}</span>
          </div>
          <div class="review-item">
            <span class="review-label"><i class="fas fa-calendar-day"></i> Consultation Date</span>
            <span class="review-value">{{ selectedDate }}</span>
          </div>
          <div class="review-item">
            <span class="review-label"><i class="fas fa-user-doctor"></i> Doctor</span>
            <span class="review-value">{{ formatDoctorName(selectedDoctor) }} ({{ selectedDoctor?.specialist || selectedDoctor?.designation || 'Consultant' }})</span>
          </div>
          <div class="review-item">
            <span class="review-label"><i class="fas fa-clock"></i> Time Slot</span>
            <span class="review-value">{{ selectedSlot?.time_label }}</span>
          </div>
          <div class="review-item" v-if="selectedDoctor?.room">
            <span class="review-label"><i class="fas fa-door-open"></i> Room</span>
            <span class="review-value">Room {{ selectedDoctor?.room }}</span>
          </div>
        </div>

        <div class="field-group" style="margin-top: 1.5rem;">
          <label for="booking-remarks">Consultation Reason or Symptoms (Optional)</label>
          <textarea
            id="booking-remarks"
            v-model="bookingRemarks"
            rows="3"
            class="form-textarea"
            placeholder="Briefly state your primary complaint or reason for visit..."
          ></textarea>
        </div>

        <div class="step-nav">
          <button class="btn btn-secondary" @click="goToStep(3)">
            <i class="fas fa-arrow-left"></i> <span>Back</span>
          </button>
          <button class="btn btn-primary btn-confirm" :disabled="submitting" @click="submitBooking">
            <span v-if="submitting" class="spinner"></span>
            <span>{{ submitting ? 'Confirming...' : 'Confirm Appointment' }}</span>
            <i v-if="!submitting" class="fas fa-check"></i>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import {
  getBookingLocations,
  getBookingDoctors,
  getBookingAvailableDates,
  getBookingAvailableSlots,
  bookAppointment,
} from '../services/portalApi'

const router = useRouter()

const currentStep = ref(1)
const error = ref('')
const submitting = ref(false)
const isConfirmed = ref(false)
const confirmedData = ref(null)

// Patient Type options (matches ERP /new-doctor: New, Followup, Old)
const patientTypeOptions = [
  { value: 'New', label: 'New Patient', icon: 'fas fa-user-plus' },
  { value: 'Followup', label: 'Follow Up', icon: 'fas fa-arrows-rotate' },
  { value: 'Old', label: 'Old Patient', icon: 'fas fa-user-clock' },
]
const selectedPatientType = ref('New')

// Appointment Media options (matches ERP: 1 = In-Person Visit, 2 = Online Consultation)
const mediaOptions = [
  { value: '1', label: 'In-Person Visit', icon: 'fas fa-hospital-user' },
  { value: '2', label: 'Online Consultation', icon: 'fas fa-video' },
]
const selectedMedia = ref('1')

const patientTypeLabel = computed(() => {
  return patientTypeOptions.find((p) => p.value === selectedPatientType.value)?.label || selectedPatientType.value
})

const mediaLabel = computed(() => {
  return mediaOptions.find((m) => m.value === selectedMedia.value)?.label || 'In-Person Visit'
})

// Doctor Name Formatter (prevents duplicate prefix like "Dr. Dr. Tanvina")
const formatDoctorName = (doc) => {
  if (!doc) return ''
  const fullName = `${doc.first_name || ''} ${doc.last_name || ''}`.trim()
  if (/^(dr\b|dr\.|prof\b|prof\.|professor\b)/i.test(fullName)) {
    return fullName
  }
  return `Dr. ${fullName}`
}

const locations = ref([])
const loadingLocations = ref(false)
const selectedLocationId = ref('')
const selectedLocation = ref(null)

const availableDates = ref([])
const loadingDates = ref(false)
const selectedDate = ref('')

const doctors = ref([])
const loadingDoctors = ref(false)
const selectedDoctorId = ref('')
const selectedDoctor = ref(null)

const slots = ref([])
const loadingSlots = ref(false)
const selectedSlot = ref(null)

const bookingRemarks = ref('')

onMounted(async () => {
  loadingLocations.value = true
  try {
    const res = await getBookingLocations()
    locations.value = res.data || []
    if (locations.value.length === 1) {
      selectLocation(locations.value[0])
    }
  } catch (err) {
    error.value = 'Failed to load clinic locations. Please try again.'
  } finally {
    loadingLocations.value = false
  }
})

const selectLocation = (loc) => {
  selectedLocation.value = loc
  selectedLocationId.value = loc ? loc.id : ''
  selectedDate.value = ''
  selectedDoctor.value = null
  selectedDoctorId.value = ''
  selectedSlot.value = null
  availableDates.value = []
  doctors.value = []
  slots.value = []
}

const onLocationChange = () => {
  const loc = locations.value.find((l) => l.id === Number(selectedLocationId.value))
  selectLocation(loc || null)
}

const selectDate = (date) => {
  selectedDate.value = date
  selectedDoctor.value = null
  selectedDoctorId.value = ''
  selectedSlot.value = null
  doctors.value = []
  slots.value = []
}

const onDoctorChange = async () => {
  const doc = doctors.value.find((d) => d.id === Number(selectedDoctorId.value))
  selectedDoctor.value = doc || null
  selectedSlot.value = null
  slots.value = []

  if (selectedDoctor.value && selectedDate.value) {
    loadingSlots.value = true
    try {
      const res = await getBookingAvailableSlots(
        selectedDoctor.value.id,
        selectedDate.value,
        selectedLocation.value?.id
      )
      slots.value = res.data || []
    } catch (err) {
      error.value = 'Failed to load time slots for this doctor.'
    } finally {
      loadingSlots.value = false
    }
  }
}

const selectSlot = (slot) => {
  if (slot.is_available) {
    selectedSlot.value = slot
  }
}

const goToStep = async (step) => {
  error.value = ''
  if (step === 2 && selectedLocation.value) {
    loadingDates.value = true
    try {
      const res = await getBookingAvailableDates(selectedLocation.value.id)
      availableDates.value = res.data || []
      currentStep.value = 2
    } catch (err) {
      error.value = 'Failed to load available dates for this branch.'
    } finally {
      loadingDates.value = false
    }
  } else if (step === 3 && selectedDate.value && selectedLocation.value) {
    loadingDoctors.value = true
    try {
      const res = await getBookingDoctors(
        selectedLocation.value.id,
        selectedDate.value
      )
      doctors.value = res.data || []
      currentStep.value = 3

      // If already has selected doctor, keep them; otherwise if only 1 doctor, auto-select
      if (selectedDoctor.value && doctors.value.some((d) => d.id === selectedDoctor.value.id)) {
        selectedDoctorId.value = selectedDoctor.value.id
        await onDoctorChange()
      } else if (doctors.value.length === 1) {
        selectedDoctorId.value = doctors.value[0].id
        await onDoctorChange()
      } else {
        selectedDoctor.value = null
        selectedDoctorId.value = ''
        selectedSlot.value = null
        slots.value = []
      }
    } catch (err) {
      error.value = 'Failed to load available doctors for this date.'
    } finally {
      loadingDoctors.value = false
    }
  } else {
    currentStep.value = step
  }
}

const submitBooking = async () => {
  error.value = ''
  submitting.value = true
  try {
    const payload = {
      doctor_profile_id: selectedDoctor.value.id,
      location_id: selectedLocation.value.id,
      calendar_date: selectedDate.value,
      slot_time: selectedSlot.value.time_label,
      slot_index: selectedSlot.value.index,
      patient_type: selectedPatientType.value,
      appointment_media: selectedMedia.value,
      remarks: bookingRemarks.value || 'Booked via Patient Portal',
    }
    const res = await bookAppointment(payload)
    if (res.success) {
      confirmedData.value = res.data
      isConfirmed.value = true
    } else {
      error.value = res.message || 'Booking could not be completed.'
    }
  } catch (err) {
    error.value = err.response?.data?.message || 'An error occurred while booking. Please try another time slot.'
  } finally {
    submitting.value = false
  }
}

const resetBooking = () => {
  isConfirmed.value = false
  confirmedData.value = null
  selectedLocation.value = null
  selectedLocationId.value = ''
  selectedDate.value = ''
  selectedDoctor.value = null
  selectedDoctorId.value = ''
  selectedSlot.value = null
  availableDates.value = []
  doctors.value = []
  slots.value = []
  bookingRemarks.value = ''
  selectedPatientType.value = 'New'
  selectedMedia.value = '1'
  currentStep.value = 1
}

const formatWeekday = (dateStr) => {
  try {
    const d = new Date(dateStr)
    return d.toLocaleDateString('en-US', { weekday: 'short' })
  } catch {
    return ''
  }
}

const formatDateDay = (dateStr) => {
  try {
    const d = new Date(dateStr)
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  } catch {
    return dateStr
  }
}
</script>

<style scoped>
.booking-page {
  padding: 2.5rem 1rem 4rem;
  background: var(--surface-bg, #f8fafc);
  min-height: calc(100dvh - 120px);
}

.booking-container {
  max-width: 860px;
  margin: 0 auto;
}

.booking-header {
  margin-bottom: 2rem;
}

.back-link {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  color: #0e7490;
  font-weight: 600;
  font-size: 0.9rem;
  text-decoration: none;
  margin-bottom: 0.75rem;
}

.back-link:hover {
  text-decoration: underline;
}

.booking-header h1 {
  font-size: 1.85rem;
  font-weight: 800;
  color: #0f172a;
  margin: 0 0 0.4rem;
}

.booking-subtitle {
  color: #64748b;
  font-size: 0.95rem;
  margin: 0;
}

/* Stepper */
.stepper {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  background: #fff;
  padding: 1.25rem 2rem;
  border-radius: 16px;
  border: 1px solid #e2e8f0;
  margin-bottom: 2rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.03);
}

.step-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.4rem;
  text-align: center;
}

.step-circle {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  font-size: 0.88rem;
  font-weight: 700;
  background: #f1f5f9;
  color: #64748b;
  border: 2px solid #cbd5e1;
  transition: all 0.2s ease;
  flex-shrink: 0;
}

.step-label {
  font-size: 0.82rem;
  font-weight: 600;
  color: #64748b;
  text-align: center;
  line-height: 1.25;
}

.step-item.active .step-circle {
  background: #0e7490;
  color: #fff;
  border-color: #0e7490;
}

.step-item.active .step-label {
  color: #0e7490;
}

.step-item.completed .step-circle {
  background: #059669;
  color: #fff;
  border-color: #059669;
}

.step-connector {
  flex: 1;
  height: 2px;
  background: #e2e8f0;
  margin: 17px 0.75rem 0;
  transition: background 0.2s ease;
}

.step-connector.active {
  background: #059669;
}

@media (max-width: 640px) {
  .stepper {
    padding: 1rem 0.75rem;
  }
  .step-connector {
    margin: 17px 0.35rem 0;
  }
  .step-label {
    font-size: 0.75rem;
  }
}

/* Step Content Box */
.step-content {
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 18px;
  padding: 2rem;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.03);
}

.step-title {
  font-size: 1.35rem;
  font-weight: 700;
  color: #0f172a;
  margin: 0 0 0.35rem;
  display: flex;
  align-items: center;
  gap: 0.65rem;
}

.step-title i {
  color: #0e7490;
}

.step-desc {
  color: #64748b;
  font-size: 0.92rem;
  margin: 0 0 1.75rem;
}

/* Form Section Blocks */
.form-section-block {
  margin-bottom: 1.25rem;
}

.section-label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.95rem;
  font-weight: 700;
  color: #1e293b;
  margin-bottom: 0.45rem;
}

.section-label i {
  color: #0e7490;
}

.pill-options-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.85rem;
}

.pill-options-grid.pill-options-2 {
  grid-template-columns: repeat(2, 1fr);
}

@media (max-width: 640px) {
  .pill-options-grid,
  .pill-options-grid.pill-options-2 {
    grid-template-columns: 1fr;
  }
}

.pill-option-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.65rem;
  padding: 0.9rem 1.15rem;
  background: #ffffff;
  border: 2px solid #e2e8f0;
  border-radius: 12px;
  font-size: 0.95rem;
  font-weight: 600;
  color: #475569;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
}

.pill-option-btn:hover {
  border-color: #0e7490;
  background: #f8fafc;
  color: #0f172a;
}

.pill-option-btn.selected {
  border-color: #0e7490;
  background: #ecfeff;
  color: #0e7490;
  box-shadow: 0 2px 8px rgba(14, 116, 144, 0.15);
}

.pill-option-btn i {
  font-size: 1.05rem;
}

/* Locations Grid */
.locations-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 1rem;
}

.location-card {
  border: 2px solid #e2e8f0;
  border-radius: 14px;
  padding: 1.25rem;
  cursor: pointer;
  display: flex;
  gap: 1rem;
  align-items: flex-start;
  position: relative;
  transition: all 0.2s ease;
}

.location-card:hover {
  border-color: #0e7490;
  background: #f8fafc;
}

.location-card.selected {
  border-color: #0e7490;
  background: #f0fdfa;
}

.location-icon {
  font-size: 1.5rem;
  color: #0e7490;
  padding-top: 0.15rem;
}

.location-info h3 {
  margin: 0 0 0.35rem;
  font-size: 1.05rem;
  color: #0f172a;
}

.location-address, .location-phone {
  margin: 0.2rem 0 0;
  font-size: 0.82rem;
  color: #64748b;
}

.location-check {
  position: absolute;
  top: 1rem;
  right: 1rem;
  color: #059669;
  opacity: 0;
  transition: opacity 0.2s ease;
}

.location-card.selected .location-check {
  opacity: 1;
}

/* Doctor Dropdown & Slot Flow */
.doctor-slot-flow {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.doctor-dropdown-box {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  padding: 1.25rem 1.5rem;
}

.custom-select-wrapper {
  position: relative;
  display: flex;
  align-items: center;
  margin-top: 0.5rem;
}

.doctor-select-input,
.form-select-input {
  width: 100%;
  appearance: none;
  -webkit-appearance: none;
  background: #fff;
  border: 2px solid #cbd5e1;
  border-radius: 10px;
  padding: 0.85rem 2.75rem 0.85rem 1rem;
  font-size: 0.95rem;
  font-weight: 500;
  color: #0f172a;
  cursor: pointer;
  transition: all 0.2s ease;
  outline: none;
}

.doctor-select-input:hover,
.form-select-input:hover {
  border-color: #0e7490;
}

.doctor-select-input:focus,
.form-select-input:focus {
  border-color: #0e7490;
  box-shadow: 0 0 0 3px rgba(14, 116, 144, 0.15);
}

.select-chevron {
  position: absolute;
  right: 1.15rem;
  pointer-events: none;
  color: #64748b;
  font-size: 0.9rem;
  transition: transform 0.2s ease;
}

/* Selected Doctor Summary Card */
.selected-doctor-summary-card {
  background: linear-gradient(135deg, #f0fdfa 0%, #ffffff 100%);
  border: 1.5px solid #99f6e4;
  border-radius: 14px;
  padding: 1.25rem 1.5rem;
  box-shadow: 0 2px 8px rgba(14, 116, 144, 0.05);
}

.doc-summary-header {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding-bottom: 0.85rem;
  border-bottom: 1px solid #ccfbf1;
}

.doc-summary-header .doc-avatar {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background: #0e7490;
  color: #fff;
  display: grid;
  place-items: center;
  font-size: 1.4rem;
  flex-shrink: 0;
}

.doc-meta {
  flex: 1;
}

.doc-meta h3 {
  margin: 0 0 0.3rem;
  font-size: 1.15rem;
  color: #0f172a;
  font-weight: 700;
}

.doc-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
}

.badge-designation {
  background: #e2e8f0;
  color: #334155;
  font-size: 0.76rem;
  font-weight: 600;
  padding: 0.15rem 0.55rem;
  border-radius: 6px;
}

.badge-specialist {
  background: #cffafe;
  color: #0891b2;
  font-size: 0.76rem;
  font-weight: 600;
  padding: 0.15rem 0.55rem;
  border-radius: 6px;
}

.doc-fee-box {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  text-align: right;
}

.fee-caption {
  font-size: 0.72rem;
  color: #64748b;
  text-transform: uppercase;
  font-weight: 600;
  letter-spacing: 0.03em;
}

.fee-val {
  font-size: 1.25rem;
  font-weight: 800;
  color: #0e7490;
}

.doc-meta-row {
  display: flex;
  flex-wrap: wrap;
  gap: 1.25rem;
  padding-top: 0.85rem;
  font-size: 0.85rem;
  color: #475569;
}

.meta-tag {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
}

.meta-tag i {
  color: #0e7490;
}

.doc-desc {
  margin: 0.75rem 0 0;
  font-size: 0.86rem;
  color: #64748b;
  line-height: 1.45;
}

/* Doctors Grid */
.doctors-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 1rem;
}

.doctor-card {
  border: 2px solid #e2e8f0;
  border-radius: 14px;
  padding: 1.25rem;
  cursor: pointer;
  display: flex;
  gap: 1rem;
  align-items: flex-start;
  position: relative;
  transition: all 0.2s ease;
}

.doctor-card:hover {
  border-color: #0e7490;
  background: #f8fafc;
}

.doctor-card.selected {
  border-color: #0e7490;
  background: #f0fdfa;
}

.doctor-avatar {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: #e0f2fe;
  color: #0369a1;
  display: grid;
  place-items: center;
  font-size: 1.2rem;
}

.doctor-info h3 {
  margin: 0 0 0.2rem;
  font-size: 1rem;
  color: #0f172a;
}

.doctor-designation {
  display: block;
  font-size: 0.82rem;
  color: #475569;
}

.doctor-specialty {
  display: inline-block;
  background: #e0f2fe;
  color: #0369a1;
  font-size: 0.75rem;
  font-weight: 600;
  padding: 0.15rem 0.5rem;
  border-radius: 6px;
  margin-top: 0.35rem;
}

.doctor-room {
  display: block;
  font-size: 0.78rem;
  color: #64748b;
  margin-top: 0.3rem;
}

.doctor-check {
  position: absolute;
  top: 1rem;
  right: 1rem;
  color: #059669;
  opacity: 0;
  transition: opacity 0.2s ease;
}

.doctor-card.selected .doctor-check {
  opacity: 1;
}

/* Date Chips */
.date-chips-wrap {
  display: flex;
  gap: 0.65rem;
  overflow-x: auto;
  padding-bottom: 0.75rem;
  margin-bottom: 1.5rem;
}

.date-chip {
  min-width: 80px;
  padding: 0.75rem 0.5rem;
  border-radius: 12px;
  border: 1.5px solid #cbd5e1;
  background: #fff;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.2rem;
  transition: all 0.2s ease;
}

.date-chip:hover {
  border-color: #0e7490;
}

.date-chip.selected {
  background: #0e7490;
  border-color: #0e7490;
  color: #fff;
}

.chip-weekday {
  font-size: 0.75rem;
  text-transform: uppercase;
  font-weight: 700;
  color: #64748b;
}

.date-chip.selected .chip-weekday {
  color: #e0f2fe;
}

.chip-date {
  font-size: 0.95rem;
  font-weight: 700;
  color: #0f172a;
}

.date-chip.selected .chip-date {
  color: #fff;
}

/* Slots Grid */
.slots-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(170px, 1fr));
  gap: 0.75rem;
}

.slot-btn {
  padding: 0.85rem;
  border-radius: 12px;
  border: 1.5px solid #cbd5e1;
  background: #fff;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.35rem;
  transition: all 0.2s ease;
  color: #0f172a;
}

.slot-btn:hover:not(.disabled) {
  border-color: #0e7490;
  background: #f8fafc;
}

.slot-btn.selected,
.slot-btn.selected:hover {
  background: #ecfeff !important;
  border-color: #0e7490 !important;
  color: #0f172a !important;
  box-shadow: 0 0 0 1px #0e7490, 0 2px 8px rgba(14, 116, 144, 0.16);
}

.slot-btn.disabled {
  opacity: 0.45;
  cursor: not-allowed;
  background: #f1f5f9;
}

.slot-time {
  font-weight: 700;
  font-size: 0.95rem;
  color: #0f172a;
}

.slot-btn.selected .slot-time {
  color: #0e7490;
}

.slot-capacity-badge {
  font-size: 0.72rem;
  font-weight: 600;
  padding: 0.15rem 0.5rem;
  border-radius: 6px;
  transition: all 0.2s ease;
}

.badge-open {
  background: #dcfce7;
  color: #166534;
}

.slot-btn.selected .badge-open {
  background: #cffafe;
  color: #0891b2;
  font-weight: 700;
}

.badge-full {
  background: #fee2e2;
  color: #991b1b;
}

/* Review Card */
.review-card {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  padding: 1.5rem;
  display: grid;
  gap: 1rem;
}

.review-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid #edf2f7;
  padding-bottom: 0.75rem;
}

.review-item:last-child {
  border-bottom: none;
  padding-bottom: 0;
}

.review-label {
  color: #64748b;
  font-size: 0.88rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.review-value {
  font-weight: 700;
  color: #0f172a;
  font-size: 0.92rem;
}

.form-textarea {
  width: 100%;
  box-sizing: border-box;
  padding: 0.75rem 1rem;
  border: 1.5px solid #cbd5e1;
  border-radius: 10px;
  font-family: inherit;
  font-size: 0.92rem;
  resize: vertical;
}

.form-textarea:focus {
  outline: none;
  border-color: #0e7490;
  box-shadow: 0 0 0 3px rgba(14, 116, 144, 0.12);
}

/* Confirmed Card */
.confirmed-card {
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 20px;
  padding: 3rem 2rem;
  text-align: center;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.04);
}

.confirmed-icon {
  width: 64px;
  height: 64px;
  background: #dcfce7;
  color: #166534;
  font-size: 2rem;
  border-radius: 50%;
  display: grid;
  place-items: center;
  margin: 0 auto 1.5rem;
}

.confirmed-card h2 {
  font-size: 1.6rem;
  font-weight: 800;
  color: #0f172a;
  margin: 0 0 0.5rem;
}

.confirmed-desc {
  color: #64748b;
  max-width: 480px;
  margin: 0 auto 2rem;
  font-size: 0.95rem;
}

.summary-details {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 1.25rem;
  max-width: 480px;
  margin: 0 auto 2rem;
  display: grid;
  gap: 0.75rem;
  text-align: left;
}

.summary-row {
  display: flex;
  justify-content: space-between;
  font-size: 0.9rem;
}

.summary-key {
  color: #64748b;
}

.summary-val {
  font-weight: 700;
  color: #0f172a;
}

.summary-val.highlight {
  color: #0e7490;
}

.confirmed-actions {
  display: flex;
  gap: 1rem;
  justify-content: center;
}

/* Nav & Buttons */
.step-nav {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.75rem;
  margin-top: 2rem;
  padding-top: 1.5rem;
  border-top: 1px solid #edf2f7;
}

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.75rem 1.35rem;
  font-weight: 700;
  font-size: 0.92rem;
  border-radius: 10px;
  border: none;
  cursor: pointer;
  text-decoration: none;
  transition: all 0.2s ease;
  line-height: 1.25;
}

@media (max-width: 640px) {
  .step-nav {
    margin-top: 1.5rem;
    padding-top: 1.25rem;
    gap: 0.65rem;
  }

  .step-nav .btn {
    flex: 1;
    padding: 0.7rem 0.6rem;
    font-size: 0.82rem;
    text-align: center;
    white-space: nowrap;
  }
}

@media (max-width: 380px) {
  .step-nav .btn {
    font-size: 0.76rem;
    padding: 0.65rem 0.4rem;
    gap: 0.35rem;
  }
}

.btn-primary {
  background: #0e7490;
  color: #fff;
}

.btn-primary:hover:not(:disabled) {
  background: #155e75;
}

.btn-primary:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-secondary {
  background: #f1f5f9;
  color: #334155;
}

.btn-secondary:hover {
  background: #e2e8f0;
}

.btn-confirm {
  background: #059669;
}

.btn-confirm:hover:not(:disabled) {
  background: #047857;
}

.alert-error {
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #b91c1c;
  padding: 0.85rem 1.25rem;
  border-radius: 10px;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 1.5rem;
  font-size: 0.9rem;
  font-weight: 600;
}

.loading-state, .empty-state {
  text-align: center;
  padding: 2rem 1rem;
  color: #64748b;
  font-size: 0.92rem;
}

.empty-state i {
  font-size: 2rem;
  color: #94a3b8;
  margin-bottom: 0.5rem;
  display: block;
}

.spinner {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(0, 0, 0, 0.2);
  border-top-color: currentColor;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
  display: inline-block;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}
</style>
