import { defineStore } from 'pinia'
import { ref } from 'vue'
import axios from 'axios'

export interface ProductRecord {
  title: string
  price: number
  category?: string
}

export const SAMPLE_PRODUCTS: ProductRecord[] = [
  { title: 'Classic Denim Jacket', price: 89.99, category: 'Outerwear' },
  { title: 'Cotton Crewneck Tee', price: 24.5, category: 'Tops' },
  { title: 'Slim Chino Trousers', price: 54.0, category: 'Bottoms' },
  { title: 'Merino Wool Sweater', price: 79.0, category: 'Knitwear' },
  { title: 'Linen Button Shirt', price: 48.5, category: 'Tops' },
  { title: 'Running Sneakers', price: 112.0, category: 'Footwear' },
  { title: 'Canvas Tote Bag', price: 32.0, category: 'Accessories' },
  { title: 'Leather Dress Belt', price: 38.75, category: 'Accessories' },
]

const OPEN_SOURCE_PRODUCTS_URL = 'https://dummyjson.com/products'

export const useMecbotStore = defineStore('mecbot', () => {
  const rawData = ref<any | null>(null)
  const productNames = ref<string[]>([])
  const productPrices = ref<number[]>([])
  const productCategories = ref<string[]>([])
  const error = ref<Error | null>(null)
  const loading = ref(false)
  const isUsingFallback = ref(false)
  const token = ref<string | null>(null)

  let timeoutId: ReturnType<typeof setTimeout> | null = null

  function applyProducts(products: ProductRecord[], fallback: boolean) {
    productNames.value = products.map((item) => item.title)
    productPrices.value = products.map((item) => item.price)
    productCategories.value = products.map((item) => item.category ?? 'General')
    isUsingFallback.value = fallback
  }

  async function fetchToken() {
    // Open-source DummyJSON API does not require authentication.
    token.value = 'public-open-source'
  }

  async function fetchData(from = 0, _query = {}, force = false) {
    if (!force && productNames.value.length > 0) {
      return
    }

    loading.value = true
    error.value = null

    try {
      const res = await axios.get(OPEN_SOURCE_PRODUCTS_URL, {
        params: {
          limit: 8,
          skip: from,
        },
        timeout: 5000,
      })

      rawData.value = res.data
      const products = Array.isArray(res.data?.products) ? res.data.products : []

      if (products.length === 0) {
        throw new Error('Open-source API returned no products')
      }

      const normalized: ProductRecord[] = products.map((item: any) => ({
        title: String(item?.title ?? 'Unnamed Product'),
        price: Number(item?.price ?? 0),
        category: String(item?.category ?? 'General'),
      }))

      applyProducts(normalized, false)
    } catch (err) {
      error.value = err instanceof Error ? err : new Error(String(err))
      rawData.value = { products: SAMPLE_PRODUCTS, source: 'fallback' }
      applyProducts(SAMPLE_PRODUCTS, true)
    } finally {
      loading.value = false
    }
  }

  function stopFetching() {
    if (timeoutId) {
      clearTimeout(timeoutId)
      timeoutId = null
    }
  }

  return {
    rawData,
    productNames,
    productPrices,
    productCategories,
    error,
    loading,
    isUsingFallback,
    token,
    fetchData,
    fetchToken,
    stopFetching,
  }
})
