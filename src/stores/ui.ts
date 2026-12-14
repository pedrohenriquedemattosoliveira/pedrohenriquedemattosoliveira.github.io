import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useUiStore = defineStore('ui', () => {
  const paletteOpen = ref(false)
  const aurora = ref(false)
  return { paletteOpen, aurora }
})
