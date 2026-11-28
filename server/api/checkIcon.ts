export default defineEventHandler(async (event) => {
  const { iconName } = getQuery(event)
  if (typeof iconName !== 'string' || !iconName.includes(':')) {
    return false
  }

  const iconPath = iconName.trim().replace(':', '/')

  try {
    const data = await $fetch(`https://api.iconify.design/${iconPath}.svg`)
    if (!data) {
      return false
    }
    return true
  } catch (error) {
    console.warn('invalid Icon Name', iconName)
  }
  return false
})
