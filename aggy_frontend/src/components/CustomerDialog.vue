<script setup lang="ts">
import { ref, watch } from 'vue';
import { useToast } from 'primevue/usetoast';
import Button from 'primevue/button';
import Dialog from 'primevue/dialog';
import InputText from 'primevue/inputtext';
import { errorMessage } from '@/api/http';
import { saveCustomer } from '@/services/customer.service';
import type { Customer, CustomerInput } from '@/types/api.types';

const props = defineProps<{ visible: boolean; customer?: Customer | null }>();
const emit = defineEmits<{ 'update:visible': [value: boolean]; saved: [] }>();
const toast = useToast();
const saving = ref(false);
const form = ref<CustomerInput>({ first_name: '', last_name: '', phone: '', email: null });

watch(
  () => [props.visible, props.customer] as const,
  () => {
    if (props.visible)
      form.value = props.customer
        ? {
            first_name: props.customer.first_name,
            last_name: props.customer.last_name,
            phone: props.customer.phone,
            email: props.customer.email,
          }
        : { first_name: '', last_name: '', phone: '', email: null };
  },
  { immediate: true },
);

/** Saves a new or edited customer. */
async function submit() {
  saving.value = true;
  try {
    await saveCustomer(form.value, props.customer?.id);
    toast.add({ severity: 'success', summary: 'Cliente guardado', life: 3000 });
    emit('saved');
    emit('update:visible', false);
  } catch (error) {
    toast.add({
      severity: 'error',
      summary: 'No se pudo guardar',
      detail: errorMessage(error),
      life: 5000,
    });
  } finally {
    saving.value = false;
  }
}
</script>

<template>
  <Dialog
    :visible="visible"
    modal
    :header="customer ? 'Editar cliente' : 'Nuevo cliente'"
    class="form-dialog"
    @update:visible="emit('update:visible', $event)"
  >
    <form class="form-grid" @submit.prevent="submit">
      <label>Nombre <InputText v-model="form.first_name" class="field" /></label>
      <label>Apellido <InputText v-model="form.last_name" class="field" /></label>
      <label>Teléfono <InputText v-model="form.phone" class="field" /></label>
      <label
        >Correo electrónico <InputText v-model="form.email" type="email" class="field"
      /></label>
      <div class="dialog-actions">
        <Button
          label="Cancelar"
          severity="secondary"
          text
          type="button"
          @click="emit('update:visible', false)"
        /><Button label="Guardar cliente" icon="pi pi-check" type="submit" :loading="saving" />
      </div>
    </form>
  </Dialog>
</template>
