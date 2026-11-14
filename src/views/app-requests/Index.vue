<template>
  <div>
    <BreadcrumbsComponent
      v-if="!hiddenBreadcrumbs"
      :items="itemsBreadcrumbs"
      :title="$t('App Requests')"
    />

    <VCard id="$$example-list">
      <VCardText
        v-if="hiddenBreadcrumbs"
        class="pb-0"
      >
        <h2>{{ $t('App Requests') }}</h2>
      </VCardText>
      <!-- table -->
      <VDataTable
        :items-per-page="options.itemsPerPage"
        :headers="tableColumns"
        :items="dataList"
        :loading="loading"
        class="text-no-wrap"
        hide-default-footer
      >
        <template #item.status="{ item }">
          <StatusChip :status="item.status" />
        </template>
        <template #item.createdAt="{ item }">
          {{ formatDateTime(item.createdAt) }}
        </template>
        <template #item.customerName="{ item }">
          {{ item.user?.name || item.user?.email || '—' }}
        </template>
        <template #item.driverName="{ item }">
          {{ item.driver?.name || '—' }}
        </template>
        <template #item.vehicleId="{ item }">
          {{ item.vehicle?.labelNumber || item.vehicle?.modelName || item.vehicleId || '—' }}
        </template>
        <template #item.channel="{ item }">
          {{ item.channel || '—' }}
        </template>
        <template #item.services="{ item }">
          {{ servicesLabel(item.services) }}
        </template>
        <template #item.actions="{ item }">
          <VBtn
            variant="text"
            icon
            color="secondary"
            @click="openDetails(item)"
          >
            <VIcon size="small">
              mdi-eye
            </VIcon>
            <VTooltip
              activator="parent"
              location="top"
            >
              {{ $t('Details') }}
            </VTooltip>
          </VBtn>
        </template>
        <template #bottom>
          <Pagination
            :page-info="pageInfo"
            :current-page="currentPage"
            @update-current-page="updateCurrentPage"
            @update-items-per-page="updateItemsPerPage"
          />
        </template>
      </VDataTable>
    </VCard>

    <!-- Filters -->
    <VRow class="mt-4 mb-2">
      <VCol cols="12" sm="6" md="3">
        <VTextField
          v-model="searchQuery"
          label="Search"
          append-inner-icon="mdi-magnify"
          clearable
          dense
        />
      </VCol>
      <VCol cols="12" sm="6" md="3">
        <VTextField
          v-model="statusFilter"
          label="Status"
          append-icon="mdi-filter"
          clearable
          dense
        />
      </VCol>
      <VCol cols="12" sm="6" md="3">
        <VTextField
          v-model="channelFilter"
          label="Channel"
          append-icon="mdi-filter"
          clearable
          dense
        />
      </VCol>
      <VCol cols="12" sm="6" md="3">
        <VBtn
          text
          small
          color="primary"
          @click="fetchDataList"
        >
          {{ $t('Filter') }}
        </VBtn>
      </VCol>
      <VCol cols="12" sm="6" md="3" class="text-end">
        <VBtn
          text
          small
          color="error"
          @click="resetFilters"
        >
          {{ $t('Clear') }}
        </VBtn>
      </VCol>
    </VRow>

    <VSnackbar
      v-model="isOutlinedSnackbarVisible"
      value
      :color="isOutlinedSnackbarColor"
      bottom
      rounded="pill"
      top
    >
      {{ msgSnackbarVisible }}
    </VSnackbar>
  </div>
</template>

<script setup>
import { onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import useAppRequest from './useAppRequest'

import BreadcrumbsComponent from '@/components/BreadcrumbsComponent.vue'
import Pagination from '@/components/Pagination.vue'
import StatusChip from '@/components/StatusChip.vue'
import { formatDateTime } from '@/utils/date-display'

const props=defineProps({
  hiddenBreadcrumbs: {
    type: Boolean,
  },
})

const itemsBreadcrumbs = [
  {
    text: 'Dashboard',
    disabled: false,
    href: '/',
  },
  {
    text: 'App Requests',
    disabled: true,
    href: '/app-requests',
  },
]

const {
  tableColumns,
  loading,
  options,
  pageInfo,
  currentPage,
  isOutlinedSnackbarVisible,
  msgSnackbarVisible,
  isOutlinedSnackbarColor,
  statusFilter,
  channelFilter,
  searchQuery,
  fetchDataList,
  dataList,
  isOpenCreateDialog,
  isOpenUpdateDialog,
  editItem,
  itemData,
  updateItemsPerPage,
  updateCurrentPage,
  fetchRequestDetails,
  route,
} = useAppRequest()

const router = useRouter()

let searchTimer = null
watch(searchQuery, () => {
  clearTimeout(searchTimer)
  searchTimer = setTimeout(() => {
    currentPage.value = 1
    fetchDataList()
  }, 300)
})

// Watch filter changes and refetch
watch([statusFilter, channelFilter], () => {
  currentPage.value = 1
  fetchDataList()
})

onMounted(() => {
  fetchDataList()
})

const servicesLabel = services => {
  if (!Array.isArray(services) || services.length === 0) return '—'
  return services
    .map(service => service?.name?.en || service?.name?.ar || service?.name || '—')
    .join(', ')
}

const openDetails = item => {
  router.push({ name: 'app-requests-detail', params: { id: item.id } })
}

const resetFilters = () => {
  searchQuery.value = ''
  statusFilter.value = ''
  channelFilter.value = ''
  currentPage.value = 1
  fetchDataList()
}
</script>
