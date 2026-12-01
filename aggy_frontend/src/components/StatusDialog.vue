<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useToast } from 'primevue/usetoast';
import Button from 'primevue/button';
import Dialog from 'primevue/dialog';
import Select from 'primevue/select';
import Textarea from 'primevue/textarea';
import { errorMessage } from '@/api/http';
import { advanceOrder } from '@/services/order.service';
import type { Advisor, ServiceOrder, StatusInput } from '@/types/api.types';

const props = defineProps<{ visible: boolean; order: ServiceOrder | null; advisors: Advisor[] }>();
const emit = defineEmits<{ 'update:visible': [value: boolean]; saved: [] }>();
const toast = useToast();
const saving = ref(false);
const form = ref<StatusInput>({
  to_status_code: 'IN_PROGRESS',
  changed_by_advisor_id: '',
  note: null,
});
const nextLabel = computed(() =>
  props.order?.status_code === 'CREATED' ? 'En proceso' : 'Listo para recoger',
);
const advisorOptions = computed(() =>
  props.advisors
    .filter((advisor) => advisor.is_active)
    .map((advisor) => ({ label: `${advisor.first_name} ${advisor.last_name}`, value: advisor.id })),
);

watch(
  () => props.visible,
  (visible) => {
    if (!visible || !props.order) return;
    form.value = {
      to_status_code: props.order.status_code === 'CREATED' ? 'IN_PROGRESS' : 'READY_FOR_PICKUP',
      changed_by_advisor_id: props.order.advisor_id,
      note: null,
    };
  },
);

/** Records the next status and its responsible advisor. */
async function submit() {
  if (!props.order) return;
  saving.value = true;
  try {
    await advanceOrder(props.order.id, form.value);
    toast.add({ severity: 'success', summary: `Servicio: ${nextLabel.value}`, life: 3000 });
    emit('saved');
    emit('update:visible', false);
  } catch (error) {
    toast.add({
      severity: 'error',
      summary: 'No se pudo actualizar',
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
    header="Avanzar estado"
    class="form-dialog"
    @update:visible="emit('update:visible', $event)"
  >
    <form class="form-grid" @submit.prevent="submit">
      <p>
        El servicio pasará a <strong>{{ nextLabel }}</strong>.
      </p>
      <label
        >Quién registró el cambio
        <Select
          v-model="form.changed_by_advisor_id"
          :options="advisorOptions"
          option-label="label"
          option-value="value"
          placeholder="Selecciona un asesor"
          class="field"
      /></label>
      <label
        >Nota (opcional) <Textarea v-model="form.note" rows="3" auto-resize class="field"
      /></label>
      <div class="dialog-actions">
        <Button
          label="Cancelar"
          severity="secondary"
          text
          type="button"
          @click="emit('update:visible', false)"
        /><Button label="Confirmar cambio" icon="pi pi-check" type="submit" :loading="saving" />
      </div>
    </form>
  </Dialog>
</template>
