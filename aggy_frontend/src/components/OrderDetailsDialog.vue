<script setup lang="ts">
import Dialog from 'primevue/dialog';
import Tag from 'primevue/tag';
import type { Advisor, OrderDetails, StatusCode } from '@/types/api.types';

const props = defineProps<{
  visible: boolean;
  details: OrderDetails | null;
  advisors: Advisor[];
}>();
const emit = defineEmits<{ 'update:visible': [value: boolean] }>();
const labels: Record<StatusCode, string> = {
  CREATED: 'Creado',
  IN_PROGRESS: 'En proceso',
  READY_FOR_PICKUP: 'Listo para recoger',
};

/** Formats an ISO timestamp for the workshop locale. */
function dateTime(value: string): string {
  return new Intl.DateTimeFormat('es-MX', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'America/Monterrey',
  }).format(new Date(value));
}

/** Resolves the advisor who recorded a status event. */
function advisorName(id: string): string {
  const advisor = props.advisors.find((item) => item.id === id);
  return advisor ? `${advisor.first_name} ${advisor.last_name}` : `Asesor #${id}`;
}
</script>

<template>
  <Dialog
    :visible="visible"
    modal
    header="Detalle del servicio"
    class="form-dialog wide-dialog"
    @update:visible="emit('update:visible', $event)"
  >
    <div v-if="details" class="details-stack">
      <div class="details-heading">
        <h2>Orden #{{ details.order.id }}</h2>
        <Tag :value="labels[details.order.status_code]" />
      </div>
      <p class="description">{{ details.order.service_description }}</p>
      <div class="details-grid">
        <div>
          <small>Cliente</small
          ><strong>{{ details.customer.first_name }} {{ details.customer.last_name }}</strong
          ><span>{{ details.customer.phone }}</span>
        </div>
        <div>
          <small>Vehículo</small
          ><strong>{{ details.vehicle.make }} {{ details.vehicle.model }}</strong
          ><span
            >{{ details.vehicle.license_plate || 'Sin placa' }} ·
            {{ details.order.mileage_km.toLocaleString('es-MX') }} km</span
          >
        </div>
        <div>
          <small>Asesor asignado</small
          ><strong>{{ details.advisor.first_name }} {{ details.advisor.last_name }}</strong>
        </div>
      </div>
      <h3>Historial</h3>
      <ol class="timeline">
        <li v-for="event in details.history" :key="event.id">
          <strong>{{ labels[event.to_status_code] }}</strong><span
            >{{ dateTime(event.changed_at) }} · {{ advisorName(event.changed_by_advisor_id) }}</span
          >
          <p v-if="event.note">{{ event.note }}</p>
        </li>
      </ol>
    </div>
  </Dialog>
</template>
