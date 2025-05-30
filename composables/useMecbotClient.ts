import { defineStore } from 'pinia'
import { ref } from 'vue'
import axios from 'axios'

export const useMecbotStore = defineStore('mecbot', () => {
  const rawData = ref<any | null>(null)
  const productNames = ref<string[]>([])
  const productPrices = ref<number[]>([])
  const error = ref<Error | null>(null)
  const loading = ref(false)
  const token = ref<string | null>(null)

  let timeoutId: ReturnType<typeof setTimeout> | null = null

  const user = 'intern@formcept.com'
  const password = 'Intern@2025$'

  async function fetchToken() {
    try {
      const authRes = await axios.post(
        'https://mecbot.io/fcauth/auth',
        { user, password },
        {
          headers: {
            'Content-Type': 'application/json',
          },
        }
      )

      const authHeader = authRes.headers.authorization
      if (!authHeader) {
        throw new Error('No authorization header found in response')
      }

      token.value = authHeader
    } catch (err) {
      throw new Error('Failed to fetch token: ' + (err as Error).message)
    }
  }

  async function fetchData(from = 0, query = {}) {
    loading.value = true
    error.value = null

    try {
      if (!token.value) {
        await fetchToken()
      }

      const res = await axios.post(
        'https://mecbot.io/fcfactordb/apps/clothes/view/clothes_sales_new/query',
        {
          q: {
            from,
            query: {
              bool: {
                must: [],
                should: [],
                must_not: [],
                minimum_should_match: 0,
              },
            },
            size: 100,
          },
        },
        {
          headers: {
            Authorization: token.value as string,
            'Content-Type': 'application/json',
          },
        }
      )

      // Store full response
      rawData.value = res.data

      // Extract values
      const hits = res.data?.hits?.hits ?? []

      productNames.value = hits.map((hit: any) => hit._source?.product_name ?? '')
      productPrices.value = hits.map((hit: any) => hit._source?.order_item_price ?? 0)

    } catch (err) {
      error.value = err instanceof Error ? err : new Error(String(err))
      rawData.value = null
      productNames.value = []
      productPrices.value = []
    } finally {
      loading.value = false
      timeoutId = setTimeout(() => fetchData(from, query), 50 * 1000)
    }
  }

  function stopFetching() {
    if (timeoutId) clearTimeout(timeoutId)
  }

  return {
    rawData,
    productNames,
    productPrices,
    error,
    loading,
    token,
    fetchData,
    fetchToken,
    stopFetching,
  }
})
