<script setup lang="ts">
import { nextTick, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import SectionShell from '@/components/ui/SectionShell.vue'
import { useCommandContext } from '@/composables/useCommandContext'
import { runCommand } from '@/composables/useCommands'

const { t } = useI18n()
const ctx = useCommandContext()

const input = ref('')
const output = ref<{ id: number; text: string; command: boolean }[]>([])
const history: string[] = []
let cursor = 0
let id = 0
const screen = ref<HTMLElement | null>(null)
const field = ref<HTMLInputElement | null>(null)

async function submit() {
  const value = input.value
  input.value = ''
  if (value.trim()) history.push(value)
  cursor = history.length
  const result = runCommand(value, ctx)
  if (result.clear) output.value = []
  else {
    output.value.push({ id: id++, text: value, command: true })
    for (const text of result.lines) output.value.push({ id: id++, text, command: false })
  }
  await nextTick()
  if (screen.value) screen.value.scrollTop = screen.value.scrollHeight
}

function recall(step: number) {
  cursor = Math.min(Math.max(cursor + step, 0), history.length)
  input.value = history[cursor] ?? ''
}
</script>

<template>
  <SectionShell id="terminal" index="05" :title="t('terminal.title')">
    <!-- clique em qualquer ponto foca o campo; teclado chega direto nele pelo Tab -->
    <div class="panel font-mono text-sm" data-reveal @click="field?.focus({ preventScroll: true })">
      <div class="border-line flex gap-1.5 border-b p-3" aria-hidden="true">
        <span class="bg-ember size-3 rounded-full" />
        <span class="bg-muted size-3 rounded-full" />
        <span class="bg-accent size-3 rounded-full" />
      </div>
      <div
        ref="screen"
        class="h-80 overflow-y-auto p-4"
        role="log"
        tabindex="0"
        :aria-label="t('terminal.output')"
        data-lenis-prevent
      >
        <p class="text-muted">{{ t('terminal.intro') }}</p>
        <p v-for="line in output" :key="line.id" class="break-words whitespace-pre-wrap">
          <span v-if="line.command" class="text-accent" aria-hidden="true">❯ </span>{{ line.text }}
        </p>
      </div>
      <form class="border-line flex items-center gap-2 border-t p-3" @submit.prevent="submit">
        <span class="text-accent" aria-hidden="true">❯</span>
        <input
          ref="field"
          v-model="input"
          class="min-h-9 w-full bg-transparent text-base"
          autocomplete="off"
          autocapitalize="off"
          spellcheck="false"
          enterkeyhint="send"
          :aria-label="t('terminal.label')"
          @keydown.up.prevent="recall(-1)"
          @keydown.down.prevent="recall(1)"
        />
      </form>
    </div>
  </SectionShell>
</template>
