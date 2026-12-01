<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useToast } from 'primevue/usetoast';
import Button from 'primevue/button';
import Dialog from 'primevue/dialog';
import InputNumber from 'primevue/inputnumber';
import Select from 'primevue/select';
import Textarea from 'primevue/textarea';
import { errorMessage } from '@/api/http';
import AdvisorDialog from '@/components/AdvisorDialog.vue';
import { customerRepository } from '@/repositories/customer.repository';
import { saveOrder } from '@/services/order.service';
import type { Advisor, Customer, OrderInput, ServiceOrder, Vehicle } from '@/types/api.types';

const props = defineProps<{
  visible: boolean;
  order?: ServiceOrder | null;
  customers: Customer[];
  advisors: Advisor[];
}>();
const emit = defineEmits<{
  'update:visible': [value: boolean];
  saved: [];
  advisorCreated: [advisor: Advisor];
}>();
const toast = useToast();
const saving = ref(false);
const loadingVehicles = ref(false);
const advisorDialog = ref(false);
const vehicles = ref<Vehicle[]>([]);
const newAdvisor = ref<Advisor | null>(null);
const form = ref<OrderInput>({
  customer_id: '',
  vehicle_id: '',
  advisor_id: '',
  service_description: '',
  mileage_km: 0,
});
const activeAdvisors = computed(() => {
  const list = props.advisors.filter((advisor) => advisor.is_active);
  if (newAdvisor.value && !list.some((advisor) => advisor.id === newAdvisor.value?.id))
    list.push(newAdvisor.value);
  return list.map((advisor) => ({
    label: `${advisor.first_name} ${advisor.last_name}`,
    value: advisor.id,
  }));
});
const customerOptions = computed(() =>
  props.customers.map((customer) => ({
    label: `${customer.first_name} ${customer.last_name} · ${customer.phone}`,
    value: customer.id,
  })),
);
const vehicleOptions = computed(() =>
  vehicles.value.map((vehicle) => ({
    label: `${vehicle.make} ${vehicle.model}${vehicle.license_plate ? ` · ${vehicle.license_plate}` : ''}`,
    value: vehicle.id,
  })),
);

/** Loads only vehicles owned by the selected customer. */
async function loadVehicles(customerId: string) {
  vehicles.value = [];
  if (!customerId) return;
  loadingVehicles.value = true;
  try {
    vehicles.value = await customerRepository.vehicles(customerId);
  } catch (error) {
    toast.add({
      severity: 'error',
      summary: 'No se cargaron los vehículos',
      detail: errorMessage(error),
      life: 5000,
    });
  } finally {
    loadingVehicles.value = false;
  }
}

watch(
  () => props.visible,
  (visible) => {
    if (!visible) return;
    newAdvisor.value = null;
    form.value = props.order
      ? {
          customer_id: props.order.customer_id,
          vehicle_id: props.order.vehicle_id,
          advisor_id: props.order.advisor_id,
          service_description: props.order.service_description,
          mileage_km: props.order.mileage_km,
        }
      : { customer_id: '', vehicle_id: '', advisor_id: '', service_description: '', mileage_km: 0 };
    void loadVehicles(form.value.customer_id);
  },
);

watch(
  () => form.value.customer_id,
  (customerId, previous) => {
    if (customerId !== previous && !props.order) {
      form.value.vehicle_id = '';
      void loadVehicles(customerId);
    }
  },
);

/** Saves a new order or updates its editable fields. */
async function submit() {
  saving.value = true;
  try {
    await saveOrder(form.value, props.order?.id);
    toast.add({
      severity: 'success',
      summary: props.order ? 'Servicio actualizado' : 'Servicio creado',
      life: 3000,
    });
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

/** Selects an advisor created directly from this form. */
function onAdvisorSaved(advisor: Advisor) {
  newAdvisor.value = advisor;
  form.value.advisor_id = advisor.id;
  emit('advisorCreated', advisor);
}
</script>

<template>
  <Dialog
    :visible="visible"
    modal
    :header="order ? 'Editar servicio' : 'Nuevo servicio'"
    class="form-dialog wide-dialog"
    @update:visible="emit('update:visible', $event)"
  >
    <form class="form-grid" @submit.prevent="submit">
      <label
        >Cliente
        <Select
          v-model="form.customer_id"
          :options="customerOptions"
          option-label="label"
          option-value="value"
          filter
          placeholder="Selecciona un cliente"
          class="field"
          :disabled="!!order"
      /></label>
      <label
        >Vehículo
        <Select
          v-model="form.vehicle_id"
          :options="vehicleOptions"
          option-label="label"
          option-value="value"
          placeholder="Selecciona un vehículo"
          class="field"
          :loading="loadingVehicles"
          :disabled="!!order || !form.customer_id"
      /></label>
      <label
        >Asesor
        <Select
          v-model="form.advisor_id"
          :options="activeAdvisors"
          option-label="label"
          option-value="value"
          filter
          placeholder="Selecciona un asesor"
          class="field"
      /></label>
      <Button
        label="Crear asesor desde aquí"
        icon="pi pi-plus"
        link
        type="button"
        class="inline-action"
        @click="advisorDialog = true"
      />
      <label
        >Descripción del servicio
        <Textarea
          v-model="form.service_description"
          rows="3"
          auto-resize
          class="field"
          placeholder="Ej. Cambio de aceite y revisión general"
      /></label>
      <label
        >Kilometraje
        <InputNumber
          v-model="form.mileage_km"
          :min="0"
          :max="2147483647"
          :use-grouping="false"
          class="field"
      /></label>
      <div class="dialog-actions">
        <Button
          label="Cancelar"
          severity="secondary"
          text
          type="button"
          @click="emit('update:visible', false)"
        /><Button
          :label="order ? 'Guardar cambios' : 'Crear servicio'"
          icon="pi pi-check"
          type="submit"
          :loading="saving"
        />
      </div>
    </form>
  </Dialog>
  <AdvisorDialog v-model:visible="advisorDialog" @saved="onAdvisorSaved" />
</template>
