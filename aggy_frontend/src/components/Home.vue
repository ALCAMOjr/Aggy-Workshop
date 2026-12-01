<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useToast } from 'primevue/usetoast';
import Button from 'primevue/button';
import Column from 'primevue/column';
import DataTable from 'primevue/datatable';
import InputText from 'primevue/inputtext';
import Select from 'primevue/select';
import Tag from 'primevue/tag';
import AdvisorDialog from '@/components/AdvisorDialog.vue';
import CustomerDialog from '@/components/CustomerDialog.vue';
import OrderDetailsDialog from '@/components/OrderDetailsDialog.vue';
import OrderDialog from '@/components/OrderDialog.vue';
import StatusDialog from '@/components/StatusDialog.vue';
import VehicleDialog from '@/components/VehicleDialog.vue';
import { errorMessage } from '@/api/http';
import { customerRepository } from '@/repositories/customer.repository';
import { orderRepository } from '@/repositories/order.repository';
import { validateEnvironment } from '@/services/health.service';
import { useWorkshopStore } from '@/stores/useWorkshopStore';
import type {
  Advisor,
  Customer,
  OrderDetails,
  ServiceOrder,
  StatusCode,
  Vehicle,
} from '@/types/api.types';

const store = useWorkshopStore();
const toast = useToast();
const section = ref<'orders' | 'customers' | 'advisors'>('orders');
const search = ref('');
const statusFilter = ref<string | null>(null);
const checking = ref(false);
const customerDialog = ref(false);
const vehicleDialog = ref(false);
const advisorDialog = ref(false);
const orderDialog = ref(false);
const statusDialog = ref(false);
const detailsDialog = ref(false);
const selectedCustomer = ref<Customer | null>(null);
const selectedVehicle = ref<Vehicle | null>(null);
const selectedAdvisor = ref<Advisor | null>(null);
const selectedOrder = ref<ServiceOrder | null>(null);
const details = ref<OrderDetails | null>(null);
const vehicles = ref<Vehicle[]>([]);
const vehiclesLoading = ref(false);

const labels: Record<StatusCode, string> = {
  CREATED: 'Creado',
  IN_PROGRESS: 'En proceso',
  READY_FOR_PICKUP: 'Listo para recoger',
};
const statusOptions = [
  { label: 'Todos los estados', value: null },
  { label: 'Creado', value: 'CREATED' },
  { label: 'En proceso', value: 'IN_PROGRESS' },
  { label: 'Listo para recoger', value: 'READY_FOR_PICKUP' },
];
const filteredOrders = computed(() =>
  store.orders.filter((order) => {
    const matchesStatus = !statusFilter.value || order.status_code === statusFilter.value;
    const term = search.value.toLowerCase().trim();
    const customer = store.customers.find((item) => item.id === order.customer_id);
    const matchesSearch =
      !term ||
      order.id.includes(term) ||
      order.service_description.toLowerCase().includes(term) ||
      `${customer?.first_name ?? ''} ${customer?.last_name ?? ''}`.toLowerCase().includes(term);
    return matchesStatus && matchesSearch;
  }),
);
const filteredCustomers = computed(() =>
  store.customers.filter((customer) =>
    `${customer.first_name} ${customer.last_name} ${customer.phone}`
      .toLowerCase()
      .includes(search.value.toLowerCase().trim()),
  ),
);
const filteredAdvisors = computed(() =>
  store.advisors.filter((advisor) =>
    `${advisor.first_name} ${advisor.last_name}`
      .toLowerCase()
      .includes(search.value.toLowerCase().trim()),
  ),
);

/** Loads the current workshop state. */
async function refresh() {
  try {
    await store.loadAll();
  } catch (error) {
    toast.add({
      severity: 'error',
      summary: 'No se pudieron cargar los datos',
      detail: errorMessage(error),
      life: 5000,
    });
  }
}

/** Checks server and database connectivity. */
async function checkEnvironment() {
  checking.value = true;
  try {
    await validateEnvironment();
    toast.add({
      severity: 'success',
      summary: 'Entorno disponible',
      detail: 'API y base de datos responden correctamente.',
      life: 4000,
    });
  } catch (error) {
    toast.add({
      severity: 'error',
      summary: 'Falló la verificación',
      detail: errorMessage(error),
      life: 5000,
    });
  } finally {
    checking.value = false;
  }
}

/** Opens the customer form for creation or editing. */
function editCustomer(customer: Customer | null = null) {
  selectedCustomer.value = customer;
  customerDialog.value = true;
}
/** Opens the advisor form for creation or editing. */
function editAdvisor(advisor: Advisor | null = null) {
  selectedAdvisor.value = advisor;
  advisorDialog.value = true;
}
/** Opens the order form for creation or editing. */
function editOrder(order: ServiceOrder | null = null) {
  selectedOrder.value = order;
  orderDialog.value = true;
}
/** Opens the status form for the selected order. */
function advance(order: ServiceOrder) {
  selectedOrder.value = order;
  statusDialog.value = true;
}
/** Opens the vehicle form for the selected customer. */
function editVehicle(customer: Customer, vehicle: Vehicle | null = null) {
  selectedCustomer.value = customer;
  selectedVehicle.value = vehicle;
  vehicleDialog.value = true;
}

/** Loads a customer's registered vehicles. */
async function showVehicles(customer: Customer) {
  selectedCustomer.value = customer;
  vehiclesLoading.value = true;
  try {
    vehicles.value = await customerRepository.vehicles(customer.id);
  } catch (error) {
    toast.add({
      severity: 'error',
      summary: 'No se cargaron los vehículos',
      detail: errorMessage(error),
      life: 5000,
    });
  } finally {
    vehiclesLoading.value = false;
  }
}

/** Refreshes the vehicle list after saving. */
async function vehicleSaved() {
  if (selectedCustomer.value) await showVehicles(selectedCustomer.value);
  await refresh();
}

/** Loads an order with its related records and status history. */
async function showDetails(order: ServiceOrder) {
  try {
    details.value = await orderRepository.get(order.id);
    detailsDialog.value = true;
  } catch (error) {
    toast.add({
      severity: 'error',
      summary: 'No se pudo abrir el servicio',
      detail: errorMessage(error),
      life: 5000,
    });
  }
}

/** Copies the customer-facing tracking URL. */
async function copyTracking(order: ServiceOrder) {
  try {
    await navigator.clipboard.writeText(
      `${window.location.origin}/tracking/${order.public_tracking_token}`,
    );
    toast.add({ severity: 'success', summary: 'Enlace de seguimiento copiado', life: 3000 });
  } catch {
    toast.add({ severity: 'error', summary: 'No se pudo copiar el enlace', life: 4000 });
  }
}

/** Formats timestamps in the workshop timezone. */
function dateTime(value: string): string {
  return new Intl.DateTimeFormat('es-MX', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'America/Monterrey',
  }).format(new Date(value));
}

function customerName(id: string): string {
  const customer = store.customers.find((item) => item.id === id);
  return customer ? `${customer.first_name} ${customer.last_name}` : `Cliente #${id}`;
}

function advisorName(id: string): string {
  const advisor = store.advisors.find((item) => item.id === id);
  return advisor ? `${advisor.first_name} ${advisor.last_name}` : `Asesor #${id}`;
}

/** Adds an advisor created from the order form to the current selectors. */
function advisorCreated(advisor: Advisor) {
  if (!store.advisors.some((item) => item.id === advisor.id)) store.advisors.push(advisor);
}

onMounted(refresh);
</script>

<template>
  <div class="app-shell">
    <header class="topbar">
      <div class="brand">
        <span class="brand-mark">A</span>
        <div><strong>AGGY</strong><small>Autos del Norte</small></div>
      </div>
      <div class="topbar-actions">
        <Button
          label="Validar funcionamiento"
          icon="pi pi-check-circle"
          severity="secondary"
          outlined
          :loading="checking"
          @click="checkEnvironment"
        /><Button
          label="Actualizar"
          icon="pi pi-refresh"
          severity="secondary"
          text
          :loading="store.loading"
          @click="refresh"
        />
      </div>
    </header>
    <main class="workspace">
      <div class="page-heading">
        <div>
          <span class="eyebrow">PANEL DEL TALLER</span>
          <h1>Órdenes de servicio</h1>
          <p>Controla cada visita y mantén visible el avance del taller.</p>
        </div>
        <Button label="Nuevo servicio" icon="pi pi-plus" @click="editOrder()" />
      </div>

      <div class="metrics">
        <div v-for="item in store.summary" :key="item.status_code" class="metric-card">
          <span>{{ labels[item.status_code] }}</span><strong>{{ item.total }}</strong
          ><small>Servicios</small>
        </div>
      </div>

      <div class="content-card">
        <nav class="tabs" aria-label="Secciones del taller">
          <button
            :class="{ active: section === 'orders' }"
            @click="
              section = 'orders';
              search = '';
            "
          >
            Servicios</button
          ><button
            :class="{ active: section === 'customers' }"
            @click="
              section = 'customers';
              search = '';
            "
          >
            Clientes y vehículos</button
          ><button
            :class="{ active: section === 'advisors' }"
            @click="
              section = 'advisors';
              search = '';
            "
          >
            Asesores
          </button>
        </nav>
        <div class="section-toolbar">
          <div class="search-box">
            <i class="pi pi-search" /><InputText v-model="search" placeholder="Buscar..." />
          </div>
          <Select
            v-if="section === 'orders'"
            v-model="statusFilter"
            :options="statusOptions"
            option-label="label"
            option-value="value"
            class="status-filter"
          /><Button
            v-if="section === 'customers'"
            label="Nuevo cliente"
            icon="pi pi-plus"
            @click="editCustomer()"
          /><Button
            v-if="section === 'advisors'"
            label="Nuevo asesor"
            icon="pi pi-plus"
            @click="editAdvisor()"
          />
        </div>

        <DataTable
          v-if="section === 'orders'"
          :value="filteredOrders"
          :loading="store.loading"
          paginator
          :rows="10"
          data-key="id"
          striped-rows
          empty-message="Todavía no hay servicios."
        >
          <Column field="id" header="Orden"
            ><template #body="{ data }"
              ><strong>#{{ data.id }}</strong></template
            ></Column
          >
          <Column header="Cliente"
            ><template #body="{ data }">{{ customerName(data.customer_id) }}</template></Column
          >
          <Column field="service_description" header="Servicio" />
          <Column header="Asesor"
            ><template #body="{ data }">{{ advisorName(data.advisor_id) }}</template></Column
          >
          <Column header="Estado"
            ><template #body="{ data }"
              ><Tag
                :value="labels[data.status_code as StatusCode]"
                :severity="
                  data.status_code === 'READY_FOR_PICKUP' ? 'success' : 'secondary'
                " /></template
          ></Column>
          <Column header="Creado"
            ><template #body="{ data }">{{ dateTime(data.created_at) }}</template></Column
          >
          <Column header="Acciones"
            ><template #body="{ data }"
              ><div class="row-actions">
                <Button
                  icon="pi pi-eye"
                  text
                  rounded
                  aria-label="Ver detalle"
                  @click="showDetails(data)"
                /><Button
                  v-if="data.status_code !== 'READY_FOR_PICKUP'"
                  icon="pi pi-pencil"
                  text
                  rounded
                  aria-label="Editar"
                  @click="editOrder(data)"
                /><Button
                  v-if="data.status_code !== 'READY_FOR_PICKUP'"
                  icon="pi pi-arrow-right"
                  text
                  rounded
                  aria-label="Avanzar estado"
                  @click="advance(data)"
                /><Button
                  icon="pi pi-link"
                  text
                  rounded
                  aria-label="Copiar seguimiento"
                  @click="copyTracking(data)"
                /></div></template
          ></Column>
        </DataTable>

        <template v-if="section === 'customers'"
          ><DataTable
            :value="filteredCustomers"
            :loading="store.loading"
            paginator
            :rows="10"
            data-key="id"
            empty-message="Todavía no hay clientes."
          >
            <Column header="Cliente"
              ><template #body="{ data }"
                ><strong>{{ data.first_name }} {{ data.last_name }}</strong></template
              ></Column
            ><Column field="phone" header="Teléfono" /><Column
              field="email"
              header="Correo"
            /><Column header="Acciones"
              ><template #body="{ data }"
                ><div class="row-actions">
                  <Button
                    label="Vehículos"
                    icon="pi pi-car"
                    text
                    @click="showVehicles(data)"
                  /><Button
                    icon="pi pi-pencil"
                    text
                    rounded
                    aria-label="Editar cliente"
                    @click="editCustomer(data)"
                  /></div></template
            ></Column>
          </DataTable>
          <div v-if="selectedCustomer" class="vehicle-panel">
            <div class="panel-heading">
              <div>
                <h2>
                  Vehículos de {{ selectedCustomer.first_name }} {{ selectedCustomer.last_name }}
                </h2>
                <p>Selecciona uno al registrar un servicio nuevo.</p>
              </div>
              <Button
                label="Agregar vehículo"
                icon="pi pi-plus"
                @click="editVehicle(selectedCustomer)"
              />
            </div>
            <div v-if="vehiclesLoading">Cargando vehículos...</div>
            <div v-else-if="!vehicles.length" class="empty-state">
              Este cliente aún no tiene vehículos registrados.
            </div>
            <div v-else class="vehicle-list">
              <div v-for="vehicle in vehicles" :key="vehicle.id" class="vehicle-item">
                <div>
                  <strong>{{ vehicle.make }} {{ vehicle.model }}</strong
                  ><small>{{ vehicle.license_plate || 'Sin placa' }}</small>
                </div>
                <Button
                  icon="pi pi-pencil"
                  text
                  rounded
                  aria-label="Editar vehículo"
                  @click="editVehicle(selectedCustomer, vehicle)"
                />
              </div>
            </div></div
        ></template>

        <DataTable
          v-if="section === 'advisors'"
          :value="filteredAdvisors"
          :loading="store.loading"
          paginator
          :rows="10"
          data-key="id"
          empty-message="Todavía no hay asesores."
          ><Column header="Asesor"
            ><template #body="{ data }"
              ><strong>{{ data.first_name }} {{ data.last_name }}</strong></template
            ></Column
          ><Column field="phone" header="Teléfono" /><Column header="Disponibilidad"
            ><template #body="{ data }"
              ><Tag
                :value="data.is_active ? 'Activo' : 'Inactivo'"
                :severity="data.is_active ? 'success' : 'secondary'" /></template></Column
          ><Column header="Acciones"
            ><template #body="{ data }"
              ><Button
                icon="pi pi-pencil"
                text
                rounded
                aria-label="Editar asesor"
                @click="editAdvisor(data)" /></template></Column
        ></DataTable>
      </div>
    </main>
    <CustomerDialog
      v-model:visible="customerDialog"
      :customer="selectedCustomer"
      @saved="refresh"
    />
    <VehicleDialog
      v-model:visible="vehicleDialog"
      :customer-id="selectedCustomer?.id ?? ''"
      :vehicle="selectedVehicle"
      @saved="vehicleSaved"
    />
    <AdvisorDialog v-model:visible="advisorDialog" :advisor="selectedAdvisor" @saved="refresh" />
    <OrderDialog
      v-model:visible="orderDialog"
      :order="selectedOrder"
      :customers="store.customers"
      :advisors="store.advisors"
      @saved="refresh"
      @advisor-created="advisorCreated"
    />
    <StatusDialog
      v-model:visible="statusDialog"
      :order="selectedOrder"
      :advisors="store.advisors"
      @saved="refresh"
    />
    <OrderDetailsDialog
      v-model:visible="detailsDialog"
      :details="details"
      :advisors="store.advisors"
    />
  </div>
</template>
