<template>
  <div class="vz:min-h-screen vz:flex vz:items-center vz:justify-center vz:text-regular">
    <p class="vz:sub-headline">
      Redirecting to <NuxtLink to="/dashboard" class="vz:text-link vz:underline">Dashboard</NuxtLink>...
    </p>
  </div>
</template>

<script setup lang="ts">
await navigateTo('/dashboard', { replace: true })
</script>
