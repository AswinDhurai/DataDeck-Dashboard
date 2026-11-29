import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import axios from 'axios'
import { useProductStore, SAMPLE_PRODUCTS } from './useProductClient'

vi.mock('axios', () => ({
  default: {
    get: vi.fn(),
  },
}))

describe('useProductStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  it('fetches and maps products from open-source API', async () => {
    const getSpy = vi.mocked(axios.get)
    getSpy.mockReset()
    getSpy.mockResolvedValueOnce({
      data: {
        products: [
          { title: 'Mock Jacket', price: 99.5, category: 'outerwear', rating: 4.7, stock: 12, discountPercentage: 10 },
          { title: 'Mock Sneakers', price: 120, category: 'footwear', rating: 4.9, stock: 25, discountPercentage: 15 },
        ],
      },
    })

    const store = useProductStore()
    await store.fetchData()

    expect(getSpy).toHaveBeenCalledTimes(1)
    expect(store.productNames).toEqual(['Mock Jacket', 'Mock Sneakers'])
    expect(store.productPrices).toEqual([99.5, 120])
    expect(store.productCategories).toEqual(['outerwear', 'footwear'])
    expect(store.products[0].rating).toBe(4.7)
    expect(store.isUsingFallback).toBe(false)
    expect(store.loading).toBe(false)
  })

  it('falls back to hardcoded SAMPLE_PRODUCTS when API fails', async () => {
    vi.spyOn(axios, 'get').mockRejectedValueOnce(new Error('Network error'))

    const store = useProductStore()
    await store.fetchData()

    expect(store.isUsingFallback).toBe(true)
    expect(store.productNames).toEqual(SAMPLE_PRODUCTS.map((p) => p.title))
    expect(store.productPrices).toEqual(SAMPLE_PRODUCTS.map((p) => p.price))
    expect(store.error).toBeInstanceOf(Error)
  })

  it('falls back to SAMPLE_PRODUCTS when API returns empty products', async () => {
    const getSpy = vi.mocked(axios.get)
    getSpy.mockReset()
    getSpy.mockResolvedValueOnce({ data: { products: [] } })

    const store = useProductStore()
    await store.fetchData()

    expect(store.isUsingFallback).toBe(true)
    expect(store.productNames.length).toBe(SAMPLE_PRODUCTS.length)
  })

  it('skips duplicate fetch when data is already loaded unless force=true', async () => {
    const getSpy = vi.mocked(axios.get)
    getSpy.mockReset()
    getSpy.mockResolvedValue({
      data: { products: [{ title: 'Item A', price: 10, category: 'misc' }] },
    })

    const store = useProductStore()
    await store.fetchData()
    await store.fetchData()
    expect(getSpy).toHaveBeenCalledTimes(1)

    await store.fetchData(0, {}, true)
    expect(getSpy).toHaveBeenCalledTimes(2)
  })
})
