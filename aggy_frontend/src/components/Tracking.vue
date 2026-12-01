<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import Button from 'primevue/button';
import Tag from 'primevue/tag';
import { errorMessage } from '@/api/http';
import { orderRepository } from '@/repositories/order.repository';
import type { PublicTracking, StatusCode } from '@/types/api.types';

const route = useRoute();
const tracking = ref<PublicTracking | null>(null);
const loading = ref(true);
const error = ref<string | null>(null);
const labels: Record<StatusCode, string> = {
  CREATED: 'Creado',
  IN_PROGRESS: 'En proceso',
  READY_FOR_PICKUP: 'Listo para recoger',
};

/** Loads the limited customer-facing service timeline. */
async function loadTracking() {
  loading.value = true;
  try {
    tracking.value = await orderRepository.tracking(String(route.params.token));
  } catch (cause) {
    error.value = errorMessage(cause);
  } finally {
    loading.value = false;
  }
}

function dateTime(value: string): string {
  return new Intl.DateTimeFormat('es-MX', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'America/Monterrey',
  }).format(new Date(value));
}

onMounted(loadTracking);
</script>

<template>
  <div class="tracking-page">
    <header class="topbar">
      <div class="brand">
        <span class="brand-mark">A</span>
        <div><strong>AGGY</strong><small>Autos del Norte</small></div>
      </div>
    </header>
    <main class="tracking-card">
      <span class="eyebrow">SEGUIMIENTO DE SERVICIO</span>
      <h1>Tu vehículo, paso a paso.</h1>
      <p v-if="loading">Cargando seguimiento...</p>
      <div v-else-if="error" class="empty-state">
        <p>{{ error }}</p>
        <Button label="Reintentar" @click="loadTracking" />
      </div>
      <template v-else-if="tracking"
        ><div class="tracking-hero">
          <div>
            <small>{{ tracking.vehicle_make }} {{ tracking.vehicle_model }}</small>
            <h2>{{ tracking.service_description }}</h2>
          </div>
          <Tag
            :value="labels[tracking.status_code]"
            :severity="tracking.status_code === 'READY_FOR_PICKUP' ? 'success' : 'secondary'"
          />
        </div>
        <p class="description">Servicio registrado el {{ dateTime(tracking.created_at) }}.</p>
        <h3>Avance</h3>
        <ol class="timeline">
          <li v-for="(event, index) in tracking.history" :key="index">
            <strong>{{ labels[event.to_status_code] }}</strong><span>{{
              dateTime(event.changed_at)
            }}</span>
          </li>
        </ol></template
      >
    </main>
  </div>
</template>
