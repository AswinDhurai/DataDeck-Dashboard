import { defineStore } from 'pinia'
import { ref } from 'vue'
import axios from 'axios'

export interface ProductRecord {
  title: string
  price: number
  category: string
  rating: number
  stock: number
  discountPercentage: number
}

export const SAMPLE_PRODUCTS: ProductRecord[] = [
  { title: 'Classic Denim Jacket', price: 89.99, category: 'Outerwear', rating: 4.7, stock: 34, discountPercentage: 12 },
  { title: 'Cotton Crewneck Tee', price: 24.5, category: 'Tops', rating: 4.3, stock: 85, discountPercentage: 5 },
  { title: 'Slim Chino Trousers', price: 54.0, category: 'Bottoms', rating: 4.5, stock: 48, discountPercentage: 10 },
  { title: 'Merino Wool Sweater', price: 79.0, category: 'Knitwear', rating: 4.8, stock: 26, discountPercentage: 15 },
  { title: 'Linen Button Shirt', price: 48.5, category: 'Tops', rating: 4.4, stock: 62, discountPercentage: 8 },
  { title: 'Running Sneakers', price: 112.0, category: 'Footwear', rating: 4.9, stock: 41, discountPercentage: 18 },
  { title: 'Canvas Tote Bag', price: 32.0, category: 'Accessories', rating: 4.2, stock: 94, discountPercentage: 4 },
  { title: 'Leather Dress Belt', price: 38.75, category: 'Accessories', rating: 4.6, stock: 57, discountPercentage: 9 },
]

export type DummyJsonEndpoint = 'products' | 'carts' | 'recipes' | 'users' | 'posts'

export const DUMMYJSON_ENDPOINTS: ReadonlyArray<{
  id: DummyJsonEndpoint
  label: string
  url: string
}> = [
  { id: 'products', label: 'Products', url: 'https://dummyjson.com/products' },
  { id: 'carts', label: 'Carts', url: 'https://dummyjson.com/carts' },
  { id: 'recipes', label: 'Recipes', url: 'https://dummyjson.com/recipes' },
  { id: 'users', label: 'Users', url: 'https://dummyjson.com/users' },
  { id: 'posts', label: 'Posts', url: 'https://dummyjson.com/posts' },
]

function normalizeEndpointItems(endpoint: DummyJsonEndpoint, data: any): ProductRecord[] {
  const list = Array.isArray(data?.[endpoint]) ? data[endpoint] : []
  return list.map((item: any, idx: number) => {
    switch (endpoint) {
      case 'carts': {
        const total = Number(item?.total ?? 0)
        const discounted = Number(item?.discountedTotal ?? total)
        const discountPct = total > 0 ? Number((((total - discounted) / total) * 100).toFixed(1)) : 0
        return {
          title: `Cart #${item?.id ?? idx + 1}`,
          price: discounted,
          category: `${Number(item?.totalProducts ?? 1)} products`,
          rating: 4.5,
          stock: Number(item?.totalQuantity ?? 1),
          discountPercentage: discountPct,
        }
      }
      case 'recipes':
        return {
          title: String(item?.name ?? `Recipe #${idx + 1}`),
          price: Number(item?.caloriesPerServing ?? 0),
          category: String(item?.cuisine ?? 'General'),
          rating: Number(item?.rating ?? 4.0),
          stock: Number((item?.prepTimeMinutes ?? 10) + (item?.cookTimeMinutes ?? 15)),
          discountPercentage: Number(item?.reviewCount ?? 0),
        }
      case 'users':
        return {
          title: `${item?.firstName ?? 'User'} ${item?.lastName ?? idx + 1}`.trim(),
          price: Number(item?.age ?? 25),
          category: String(item?.role ?? item?.gender ?? 'user'),
          rating: Math.min(5, Number(((item?.height ?? 170) / 40).toFixed(2))),
          stock: Number(item?.weight ?? 70),
          discountPercentage: 10,
        }
      case 'posts': {
        const likes = Number(item?.reactions?.likes ?? 0)
        const dislikes = Number(item?.reactions?.dislikes ?? 0)
        const totalReactions = likes + dislikes
        return {
          title: String(item?.title ?? `Post #${idx + 1}`),
          price: Number(item?.views ?? 0),
          category: String(Array.isArray(item?.tags) && item.tags[0] ? item.tags[0] : 'general'),
          rating: totalReactions > 0 ? Number(((likes / totalReactions) * 5).toFixed(2)) : 4.0,
          stock: likes,
          discountPercentage: dislikes,
        }
      }
      case 'products':
      default:
        return {
          title: String(item?.title ?? 'Unnamed Product'),
          price: Number(item?.price ?? 0),
          category: String(item?.category ?? 'General'),
          rating: Number(item?.rating ?? 4.0),
          stock: Number(item?.stock ?? 20),
          discountPercentage: Number(item?.discountPercentage ?? 0),
        }
    }
  })
}

export const useProductStore = defineStore('products', () => {
  const activeEndpoint = ref<DummyJsonEndpoint>('products')
  const rawData = ref<any | null>(null)
  const products = ref<ProductRecord[]>([])
  const productNames = ref<string[]>([])
  const productPrices = ref<number[]>([])
  const productCategories = ref<string[]>([])
  const error = ref<Error | null>(null)
  const loading = ref(false)
  const isUsingFallback = ref(false)
  const token = ref<string | null>(null)

  let timeoutId: ReturnType<typeof setTimeout> | null = null

  function applyProducts(items: ProductRecord[], fallback: boolean) {
    products.value = items
    productNames.value = items.map((item) => item.title)
    productPrices.value = items.map((item) => item.price)
    productCategories.value = items.map((item) => item.category)
    isUsingFallback.value = fallback
  }

  async function fetchToken() {
    token.value = 'public-open-source'
  }

  async function fetchData(from = 0, _query = {}, force = false) {
    if (!force && productNames.value.length > 0) {
      return
    }

    loading.value = true
    error.value = null

    try {
      const endpointMeta =
        DUMMYJSON_ENDPOINTS.find((e) => e.id === activeEndpoint.value) ?? DUMMYJSON_ENDPOINTS[0]
        // console.log('Fetching data from endpoint:', await axios.get('https://dummyjson.com/auth/RESOURCE', {
        //   headers: {
        //     'Authorization': `Bearer ${token.value}`,
        //     'Content-Type': 'application/json',
        //   },
        // }))
      const res = await axios.get(endpointMeta.url, {
        params: {
          limit: 8,
          skip: from,
        },
        timeout: 5000,
      })

      rawData.value = res.data
      const normalized = normalizeEndpointItems(activeEndpoint.value, res.data)

      if (normalized.length === 0) {
        throw new Error(`Open-source API returned no ${activeEndpoint.value}`)
      }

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

  async function setEndpoint(endpoint: DummyJsonEndpoint) {
    activeEndpoint.value = endpoint
    await fetchData(0, {}, true)
  }

  return {
    activeEndpoint,
    rawData,
    products,
    productNames,
    productPrices,
    productCategories,
    error,
    loading,
    isUsingFallback,
    token,
    fetchData,
    setEndpoint,
    fetchToken,
    stopFetching,
  }
})
