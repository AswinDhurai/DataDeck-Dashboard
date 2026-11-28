import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import axios from 'axios'
import { useMecbotStore, SAMPLE_PRODUCTS } from './useMecbotClient'

describe('useMecbotStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.restoreAllMocks()
  })

  it('fetches and maps products from open-source API', async () => {
    const getSpy = vi.spyOn(axios, 'get').mockResolvedValueOnce({
      data: {
        products: [
          { title: 'Mock Jacket', price: 99.5, category: 'outerwear' },
          { title: 'Mock Sneakers', price: 120, category: 'footwear' },
        ],
      },
    })

    const store = useMecbotStore()
    await store.fetchData()

    expect(getSpy).toHaveBeenCalledTimes(1)
    expect(store.productNames).toEqual(['Mock Jacket', 'Mock Sneakers'])
    expect(store.productPrices).toEqual([99.5, 120])
    expect(store.productCategories).toEqual(['outerwear', 'footwear'])
    expect(store.isUsingFallback).toBe(false)
    expect(store.loading).toBe(false)
  })

  it('falls back to hardcoded SAMPLE_PRODUCTS when API fails', async () => {
    vi.spyOn(axios, 'get').mockRejectedValueOnce(new Error('Network error'))

    const store = useMecbotStore()
    await store.fetchData()

    expect(store.isUsingFallback).toBe(true)
    expect(store.productNames).toEqual(SAMPLE_PRODUCTS.map((p) => p.title))
    expect(store.productPrices).toEqual(SAMPLE_PRODUCTS.map((p) => p.price))
    expect(store.error).toBeInstanceOf(Error)
  })

  it('falls back to SAMPLE_PRODUCTS when API returns empty products', async () => {
    vi.spyOn(axios, 'get').mockResolvedValueOnce({ data: { products: [] } })

    const store = useMecbotStore()
    await store.fetchData()

    expect(store.isUsingFallback).toBe(true)
    expect(store.productNames.length).toBe(SAMPLE_PRODUCTS.length)
  })

  it('skips duplicate fetch when data is already loaded unless force=true', async () => {
    const getSpy = vi.spyOn(axios, 'get').mockResolvedValue({
      data: { products: [{ title: 'Item A', price: 10, category: 'misc' }] },
    })

    const store = useMecbotStore()
    await store.fetchData()
    await store.fetchData()
    expect(getSpy).toHaveBeenCalledTimes(1)

    await store.fetchData(0, {}, true)
    expect(getSpy).toHaveBeenCalledTimes(2)
  })
})
