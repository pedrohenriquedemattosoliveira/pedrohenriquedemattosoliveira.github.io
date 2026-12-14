<script setup lang="ts">
import { toTypedSchema } from '@vee-validate/zod'
import { useForm } from 'vee-validate'
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { contactSchema, createSender, type Sender } from '@/lib/contact'

const props = defineProps<{ sender?: Sender | null }>()
// undefined = usa o .env; null força o estado "não configurado" (testes).
const sender = props.sender === undefined ? createSender(import.meta.env) : props.sender

const { t, locale } = useI18n()
const schema = computed(() => toTypedSchema(contactSchema(t)))
const { defineField, handleSubmit, errors, isSubmitting, resetForm, validate, submitCount } =
  useForm({ validationSchema: schema })
watch(locale, () => submitCount.value && void validate())

const config = { validateOnModelUpdate: false }
const [name, nameAttrs] = defineField('name', config)
const [email, emailAttrs] = defineField('email', config)
const [message, messageAttrs] = defineField('message', config)

const status = ref<'idle' | 'success' | 'error'>('idle')

const submit = handleSubmit(
  async (values) => {
    status.value = 'idle'
    try {
      await sender!(values)
      status.value = 'success'
      resetForm()
    } catch {
      status.value = 'error'
    }
  },
  () =>
    requestAnimationFrame(() =>
      document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(),
    ),
)
</script>

<template>
  <form novalidate class="space-y-5" @submit.prevent="submit">
    <p v-if="!sender" class="panel text-ember p-4 font-mono text-sm">
      {{ t('contact.notConfigured') }}
    </p>
    <div>
      <label for="c-name" class="label mb-2 block">{{ t('contact.name') }}</label>
      <input
        id="c-name"
        v-model="name"
        v-bind="nameAttrs"
        class="field"
        autocomplete="name"
        :aria-invalid="!!errors.name"
        aria-describedby="c-name-error"
      />
      <p id="c-name-error" class="text-ember mt-1 text-sm">{{ errors.name }}</p>
    </div>
    <div>
      <label for="c-email" class="label mb-2 block">{{ t('contact.email') }}</label>
      <input
        id="c-email"
        v-model="email"
        v-bind="emailAttrs"
        type="email"
        class="field"
        autocomplete="email"
        :aria-invalid="!!errors.email"
        aria-describedby="c-email-error"
      />
      <p id="c-email-error" class="text-ember mt-1 text-sm">{{ errors.email }}</p>
    </div>
    <div>
      <label for="c-message" class="label mb-2 block">{{ t('contact.message') }}</label>
      <textarea
        id="c-message"
        v-model="message"
        v-bind="messageAttrs"
        rows="5"
        class="field"
        :aria-invalid="!!errors.message"
        aria-describedby="c-message-error"
        data-lenis-prevent
      />
      <p id="c-message-error" class="text-ember mt-1 text-sm">{{ errors.message }}</p>
    </div>
    <button v-magnetic type="submit" class="btn btn-primary" :disabled="!sender || isSubmitting">
      {{ isSubmitting ? t('contact.sending') : t('contact.send') }}
    </button>
    <p role="status" class="font-mono text-sm">
      <span v-if="status === 'success'" class="text-accent">{{ t('contact.success') }}</span>
      <span v-else-if="status === 'error'" class="text-ember">{{ t('contact.error') }}</span>
    </p>
  </form>
</template>
