<script setup lang="ts">
import { ref, watch } from 'vue';
import { useToast } from 'primevue/usetoast';
import Button from 'primevue/button';
import Dialog from 'primevue/dialog';
import InputText from 'primevue/inputtext';
import { errorMessage } from '@/api/http';
import { saveVehicle } from '@/services/customer.service';
import type { Vehicle, VehicleInput } from '@/types/api.types';

const props = defineProps<{ visible: boolean; customerId: string; vehicle?: Vehicle | null }>();
const emit = defineEmits<{ 'update:visible': [value: boolean]; saved: [] }>();
const toast = useToast();
const saving = ref(false);
const form = ref<VehicleInput>({ customer_id: '', make: '', model: '', license_plate: '' });

watch(
  () => [props.visible, props.customerId, props.vehicle] as const,
  () => {
    if (props.visible)
      form.value = props.vehicle
        ? {
            customer_id: props.customerId,
            make: props.vehicle.make,
            model: props.vehicle.model,
            license_plate: props.vehicle.license_plate,
          }
        : { customer_id: props.customerId, make: '', model: '', license_plate: '' };
  },
  { immediate: true },
);

/** Saves a vehicle for the selected customer. */
async function submit() {
  saving.value = true;
  try {
    await saveVehicle(form.value, props.vehicle?.id);
    toast.add({ severity: 'success', summary: 'Vehículo guardado', life: 3000 });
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
    :header="vehicle ? 'Editar vehículo' : 'Nuevo vehículo'"
    class="form-dialog"
    @update:visible="emit('update:visible', $event)"
  >
    <form class="form-grid" @submit.prevent="submit">
      <label>Marca <InputText v-model="form.make" class="field" /></label>
      <label>Modelo <InputText v-model="form.model" class="field" /></label>
      <label>Placa <InputText v-model="form.license_plate" class="field" /></label>
      <div class="dialog-actions">
        <Button
          label="Cancelar"
          severity="secondary"
          text
          type="button"
          @click="emit('update:visible', false)"
        /><Button label="Guardar vehículo" icon="pi pi-check" type="submit" :loading="saving" />
      </div>
    </form>
  </Dialog>
</template>
