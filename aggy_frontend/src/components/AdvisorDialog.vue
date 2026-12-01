<script setup lang="ts">
import { ref, watch } from 'vue';
import { useToast } from 'primevue/usetoast';
import Button from 'primevue/button';
import Checkbox from 'primevue/checkbox';
import Dialog from 'primevue/dialog';
import InputText from 'primevue/inputtext';
import { errorMessage } from '@/api/http';
import { saveAdvisor } from '@/services/advisor.service';
import type { Advisor, AdvisorInput } from '@/types/api.types';

const props = defineProps<{ visible: boolean; advisor?: Advisor | null }>();
const emit = defineEmits<{ 'update:visible': [value: boolean]; saved: [advisor: Advisor] }>();
const toast = useToast();
const saving = ref(false);
const isActive = ref(true);
const form = ref<AdvisorInput>({ first_name: '', last_name: '', phone: null });

watch(
  () => [props.visible, props.advisor] as const,
  () => {
    if (props.visible) {
      form.value = props.advisor
        ? {
            first_name: props.advisor.first_name,
            last_name: props.advisor.last_name,
            phone: props.advisor.phone,
          }
        : { first_name: '', last_name: '', phone: null };
      isActive.value = props.advisor?.is_active ?? true;
    }
  },
  { immediate: true },
);

/** Saves an advisor and emits the saved record for selectors. */
async function submit() {
  saving.value = true;
  try {
    const advisor = await saveAdvisor(form.value, props.advisor?.id, isActive.value);
    toast.add({ severity: 'success', summary: 'Asesor guardado', life: 3000 });
    emit('saved', advisor);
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
    :header="advisor ? 'Editar asesor' : 'Nuevo asesor'"
    class="form-dialog"
    @update:visible="emit('update:visible', $event)"
  >
    <form class="form-grid" @submit.prevent="submit">
      <label>Nombre <InputText v-model="form.first_name" class="field" /></label>
      <label>Apellido <InputText v-model="form.last_name" class="field" /></label>
      <label>Teléfono (opcional) <InputText v-model="form.phone" class="field" /></label>
      <label v-if="advisor" class="checkbox-row"
        ><Checkbox v-model="isActive" binary /> Activo</label
      >
      <div class="dialog-actions">
        <Button
          label="Cancelar"
          severity="secondary"
          text
          type="button"
          @click="emit('update:visible', false)"
        /><Button label="Guardar asesor" icon="pi pi-check" type="submit" :loading="saving" />
      </div>
    </form>
  </Dialog>
</template>
