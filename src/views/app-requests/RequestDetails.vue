<template>
  <div class="py-8">
    <VCard>
      <VCardTitle class="headline">
        Request Details
      </VCardTitle>
      <VDivider />

      <VContainer>
        <VRow>
          <!-- Request Info Section -->
          <VCol
            cols="12"
            md="6"
          >
            <VAlert variant="outlined">
              <VRow>
                <VCol cols="6">
                  <VLabel>Request No:</VLabel>
                  <VTextField
                    v-model="request.id"
                    disabled
                  />
                </VCol>
                <VCol cols="6">
                  <VLabel>Created:</VLabel>
                  <VTextField
                    v-model="createdDisplay"
                    disabled
                  />
                </VCol>
              </VRow>
              <VRow class="mt-4">
                <VCol cols="6">
                  <VLabel>Channel:</VLabel>
                  <VTextField
                    v-model="request.channel"
                    disabled
                  />
                </VCol>
                <VCol cols="6">
                  <VLabel>Current Status:</VLabel>
                  <StatusChip :status="request.status" />
                </VCol>
              </VRow>
              <VRow class="mt-4">
                <VCol cols="6">
                  <VLabel>Platform:</VLabel>
                  <VTextField
                    v-model="request.platform"
                    disabled
                  />
                </VCol>
              </VRow>
            </VAlert>
          </VCol>

          <!-- Actions Section -->
          <VCol
            cols="12"
            md="6"
          >
            <!-- Transition Header -->
            <VAlert
              variant="outlined"
              :title="transitionStatusMessage"
            >
              <div v-if="allowedTransitions.length > 0">
                <!-- Allowed Transitions -->
                <div class="text-subtitle-2 mb-2">
                  Select a target status:
                </div>
                <VRow class="mb-2">
                  <VCol
                    v-for="toStatus in allowedTransitions"
                    :key="toStatus"
                    cols="6"
                  >
                    <VBtn
                      :color="pendingTarget === toStatus ? 'primary' : 'secondary'"
                      :variant="pendingTarget === toStatus ? 'flat' : 'outlined'"
                      small
                      @click="selectTarget(toStatus)"
                    >
                      {{ formatStatus(toStatus) }}
                    </VBtn>
                  </VCol>
                </VRow>

                <!-- Reason Selection (required for not_completed / cancelled) -->
                <VRow v-if="pendingTarget && reasonRequiredForTarget" class="mb-4">
                  <VCol cols="12">
                    <VSelect
                      v-model="selectedReason"
                      :items="reasonOptions"
                      item-title="label"
                      item-value="code"
                      label="Reason *"
                      clearable
                      density="compact"
                    />
                  </VCol>
                </VRow>

                <!-- Reason Note (conditional for "other") -->
                <VRow v-if="selectedReason === 'other'" class="mb-4">
                  <VCol cols="12">
                    <VTextArea
                      v-model="reasonNote"
                      :counter="200"
                      :rows="3"
                      label="Reason Note *"
                      variant="outlined"
                    />
                  </VCol>
                </VRow>

                <!-- Confirmation Button -->
                <VRow>
                  <VCol cols="12">
                    <VBtn
                      color="error"
                      small
                      :disabled="!canConfirm"
                      :loading="submitting"
                      @click="confirmTransition"
                    >
                      <VIcon small>
                        mdi-alert-circle-outline
                      </VIcon>
                      Confirm Transition
                    </VBtn>
                  </VCol>
                </VRow>
              </div>

              <!-- No allowed transitions -->
              <VAlert
                v-else
                variant="info"
                class="mt-4"
              >
                <VIcon start>
                  mdi-information-outline
                </VIcon>
                <span>No further transitions allowed from <strong>{{ request.status }}</strong> status.</span>
              </VAlert>
            </VAlert>
          </VCol>
        </VRow>

        <!-- Services Section -->
        <VRow class="mt-4">
          <VCol
            cols="12"
            md="6"
          >
            <VAlert variant="outlined">
              <VRow v-if="request.services.length > 0">
                <VCol
                  v-for="service in request.services"
                  :key="service.id"
                  cols="6"
                >
                  <VLabel>{{ serviceName(service) }}</VLabel>
                  <VTextField disabled />
                </VCol>
              </VRow>
              <VRow v-else class="mt-4">
                <VCol cols="12">
                  <span>No services selected</span>
                </VCol>
              </VRow>
            </VAlert>
          </VCol>
        </VRow>

        <!-- Driver/Vehicle Information -->
        <VRow class="mt-4">
          <VCol cols="12">
            <VAlert variant="outlined">
              <VRow>
                <VCol cols="6">
                  <VLabel>Driver:</VLabel>
                  <VTextField
                    v-model="driverDisplay"
                    disabled
                  />
                </VCol>
                <VCol cols="6">
                  <VLabel>Vehicle:</VLabel>
                  <VTextField
                    v-model="vehicleDisplay"
                    disabled
                  />
                </VCol>
              </VRow>
              <VRow class="mt-4">
                <VCol cols="6">
                  <VLabel>Branch:</VLabel>
                  <VTextField
                    v-model="branchDisplay"
                    disabled
                  />
                </VCol>
                <VCol cols="6">
                  <VLabel>Company:</VLabel>
                  <VTextField
                    v-model="companyDisplay"
                    disabled
                  />
                </VCol>
              </VRow>
            </VAlert>
          </VCol>
        </VRow>

        <!-- Status History -->
        <VRow class="mt-4">
          <VCol cols="12">
            <VCard variant="outlined">
              <VCardTitle class="text-subtitle-1">
                Status History
              </VCardTitle>
              <VDivider />
              <VTable v-if="statusHistory.length > 0">
                <thead>
                  <tr>
                    <th>Changed</th>
                    <th>From</th>
                    <th>To</th>
                    <th>Actor</th>
                    <th>Reasons</th>
                    <th>Note</th>
                  </tr>
                </thead>
                <tbody>
                  <tr
                    v-for="entry in statusHistory"
                    :key="entry.id"
                  >
                    <td>{{ formatDateTime(entry.created_at) }}</td>
                    <td>{{ formatStatus(entry.from_status) }}</td>
                    <td>{{ formatStatus(entry.to_status) }}</td>
                    <td>
                      {{ entry.actor_type || '—' }}<span v-if="entry.actor_id"> #{{ entry.actor_id }}</span>
                    </td>
                    <td>{{ reasonLabels(entry.reasons) }}</td>
                    <td>{{ entry.reason_note || '—' }}</td>
                  </tr>
                </tbody>
              </VTable>
              <VCardText v-else>
                No history recorded.
              </VCardText>
            </VCard>
          </VCol>
        </VRow>
      </VContainer>
    </VCard>

    <VSnackbar
      v-model="snackbar.visible"
      :color="snackbar.color"
      location="top"
      timeout="5000"
    >
      {{ snackbar.message }}
    </VSnackbar>
  </div>
</template>

<script setup>
import { ref, watch, computed } from 'vue'
import { useRoute } from 'vue-router'
import { useStore } from 'vuex'
import { formatDateTime } from '@/utils/date-display'
import StatusChip from '@/components/StatusChip.vue'

const route = useRoute()
const store = useStore()

// Request state
const request = ref({
  id: route.params.id || '',
  platform: '',
  channel: '',
  status: '',
  services: [],
})

const createdDisplay = ref('—')
const driverDisplay = ref('—')
const vehicleDisplay = ref('—')
const branchDisplay = ref('—')
const companyDisplay = ref('—')

// Status history and server-provided transition metadata
const statusHistory = ref([])
const reasonCatalog = ref([])
const allowedTransitions = ref([])

// Transition state
const pendingTarget = ref('')
const selectedReason = ref('')
const reasonNote = ref('')
const submitting = ref(false)
const snackbar = ref({ visible: false, message: '', color: 'error' })

const reasonOptions = computed(() => reasonCatalog.value.map(reason => ({
  code: reason.code,
  label: reason.labelAr ? `${reason.code} — ${reason.labelAr}` : reason.code,
})))

const reasonRequiredForTarget = computed(() =>
  ['not_completed', 'cancelled'].includes(pendingTarget.value),
)

const canConfirm = computed(() => {
  if (!pendingTarget.value || submitting.value) return false
  if (reasonRequiredForTarget.value && !selectedReason.value) return false
  if (selectedReason.value === 'other' && !reasonNote.value.trim()) return false
  return true
})

const transitionStatusMessage = computed(() =>
  allowedTransitions.value.length > 0 ? 'Allowed Transitions' : 'No Further Transitions',
)

const formatStatus = status => {
  if (!status) return '—'
  return status
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

const serviceName = service => {
  if (!service) return '—'
  return service.name?.en || service.name?.ar || service.name || '—'
}

const reasonLabels = codes => {
  if (!Array.isArray(codes) || codes.length === 0) return '—'
  return codes
    .map(code => {
      const reason = reasonCatalog.value.find(item => item.code === code)
      return reason?.labelAr ? `${code} — ${reason.labelAr}` : code
    })
    .join(', ')
}

const showError = message => {
  snackbar.value = { visible: true, message, color: 'error' }
}

const showSuccess = message => {
  snackbar.value = { visible: true, message, color: 'success' }
}

const resetSelection = () => {
  pendingTarget.value = ''
  selectedReason.value = ''
  reasonNote.value = ''
}

const selectTarget = status => {
  pendingTarget.value = status
  selectedReason.value = ''
  reasonNote.value = ''
}

const loadRequest = async id => {
  try {
    const response = await store.dispatch('fetchRequestDetails', id)
    const payload = response.data.data || {}
    const data = payload.data || {}

    request.value = { ...data, services: data.services || [] }
    allowedTransitions.value = payload.allowedTransitions || []
    reasonCatalog.value = payload.availableReasons || []
    statusHistory.value = payload.statusHistory || []

    createdDisplay.value = data.createdAt ? formatDateTime(data.createdAt) : '—'
    driverDisplay.value = data.driver?.name || '—'
    branchDisplay.value = data.driver?.branch?.name || '—'
    companyDisplay.value = data.driver?.company?.name?.en || data.driver?.company?.name || '—'
    vehicleDisplay.value = data.vehicle?.labelNumber || data.vehicle?.modelName || data.vehicleId || '—'

    resetSelection()
  } catch (error) {
    showError(error.response?.data?.message || 'Failed to load request details')
  }
}

watch(() => route.params.id, id => {
  if (id) loadRequest(id)
}, { immediate: true })

const confirmTransition = async () => {
  if (!canConfirm.value) {
    if (reasonRequiredForTarget.value && !selectedReason.value) {
      showError('Please select a reason')
    } else if (selectedReason.value === 'other' && !reasonNote.value.trim()) {
      showError('Reason note is required when "other" is selected')
    }
    return
  }

  submitting.value = true
  const target = pendingTarget.value

  try {
    await store.dispatch('patchRequestStatus', {
      requestId: request.value.id,
      toStatus: target,
      expectedStatus: request.value.status,
      reasonCodes: reasonRequiredForTarget.value ? [selectedReason.value] : [],
      reasonNote: reasonNote.value.trim() || null,
    })

    showSuccess(`Request moved to ${formatStatus(target)}`)
    await loadRequest(request.value.id)
  } catch (error) {
    const status = error.response?.status
    const message = error.response?.data?.message

    if (status === 409) {
      showError(message
        ? `${message} — refreshing current state.`
        : 'Request state has changed. Refreshing current state.')
      await loadRequest(request.value.id)
    } else if (status === 422) {
      showError(message || 'Invalid transition or reasons')
    } else {
      showError(message || 'Failed to transition request. Please try again.')
    }
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped>
/* Status Chip styles if needed */
</style>