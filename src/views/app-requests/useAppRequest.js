import { useUtils } from '@/libs/i18n'
import { ref } from 'vue'
import { store } from '@/store'
import { useRoute } from 'vue-router'

export default function useAppRequest () {
  const { t } = useUtils()
  const route = useRoute()

  const tableColumns = [
    { title: t('Request No'), key: 'id' },
    { title: t('Created'), key: 'createdAt' },
    { title: t('Customer'), key: 'customerName' },
    { title: t('Driver/Provider'), key: 'driverName' },
    { title: t('Vehicle'), key: 'vehicleId' },
    { title: t('Channel'), key: 'channel' },
    { title: t('Current Status'), key: 'status' },
    { title: t('Services'), key: 'services' },
    { title: t('Actions'), key: 'actions' },
  ]

  const dataList = ref([])
  const loading = ref(false)
  const currentPage = ref(1)
  const itemsPerPage = ref(10)
  const pageInfo = ref({})
  const isOpenCreateDialog = ref(false)
  const isOpenUpdateDialog = ref(false)
  const itemData = ref(null)
  const isOutlinedSnackbarVisible = ref(false)
  const msgSnackbarVisible = ref('')
  const isOutlinedSnackbarColor = ref('')

  const statusFilter = ref('')
  const channelFilter = ref('')
  const searchQuery = ref('')

  const options = ref({
    sortBy: ['id'],
    sortDesc: [true],
    itemsPerPage: parseInt(itemsPerPage.value),
  })

  const valid = ref(false)
  const form = ref(null)

  const validate = () => {
    form.value.validate()
  }

  const resetForm = () => {
    form.value.reset()
  }

  const modelObject=ref(
    {
      name: null,
      status: "active",
      photo: null,
      licenseExpiredAt: "2024-06-01",
      email: null,
      phoneNum: null,
      password: null,
      branchId: null,
      companyId: route.params.id,
    },
  )


  const fetchDataList = () => {
    loading.value = true
    store.dispatch('fetchAppRequests', {
      limit: itemsPerPage.value,
      page: currentPage.value ? currentPage.value : 1,
      sort: options.value.sortDesc? "DESC" : "ASC",
      companyId: route.params.id,
      query: searchQuery.value || undefined,
      status: statusFilter.value || undefined,
      channel: channelFilter.value || undefined,
    })
      .then(response => {
        dataList.value = response.data.data.list
        pageInfo.value = {
          totalPages: response.data.data.metaData?.lastPage,
        }
        loading.value = false
      }).catch(error => {
        isOutlinedSnackbarVisible.value = true
        msgSnackbarVisible.value = error.response.data.message
        isOutlinedSnackbarColor.value = 'error'
      })
  }

  const fetchRequestDetails = requestId => {
    store.dispatch('fetchRequestDetails', requestId)
      .then(response => {
        itemData.value = response.data.data
        isOpenUpdateDialog.value = true
      }).catch(error => {
        isOutlinedSnackbarVisible.value = true
        msgSnackbarVisible.value = error.response.data.message
        isOutlinedSnackbarColor.value = 'error'
      })
  }

  const updateItemsPerPage = value => {
    itemsPerPage.value = value
    options.value.itemsPerPage = itemsPerPage.value
    fetchDataList()
  }

  const updateCurrentPage = value => {
    currentPage.value = value
    fetchDataList()
  }

  const editItem = item => {
    itemData.value = item
    isOpenUpdateDialog.value = true
  }

  return {
    tableColumns,
    loading,
    options,
    pageInfo,
    currentPage,
    itemsPerPage,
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
    route,
    fetchRequestDetails,
  }
}