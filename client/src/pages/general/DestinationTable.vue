<template>
  <div>
    <div class="q-mt-md space">
      <div class="title"><strong>Destinatarios</strong></div>
      <div>
        <Button
          color="positive"
          icon="add"
          flat
          @click="
            selectedDestinationId = null;
            open = true;
          "
        />
      </div>
    </div>
    <Table
      class="q-mt-md"
      dense
      :columns="columns"
      :rows="data"
      :filter="filter"
    >
      <template v-slot:top-right>
        <q-input dense debounce="300" v-model="filter" placeholder="Buscar">
          <template v-slot:append>
            <q-icon name="search" />
          </template>
        </q-input>
      </template>
      <template v-slot:body-cell-actions="props">
        <q-td :props="props">
          <Button
            round
            flat
            size="sm"
            icon="edit"
            @click="
              selectedDestinationId = props.row.id;
              destination = {
                name: props.row.name,
                active: props.row.active ?? true,
              };
              open = true;
            "
          />
          <Button
            round
            flat
            size="sm"
            icon="delete"
            color="negative"
            @click="remove(props.row.id)"
          />
        </q-td>
      </template>
    </Table>
    <Dialog
      :title="
        !selectedDestinationId ? 'Crear Destinatario' : 'Modificar Destinatario'
      "
      v-model="open"
      persistent
      :onSubmit="save"
    >
      <div class="grid-1">
        <TextField v-model="destination.name" label="Nombre" />
        <q-toggle v-model="destination.active" label="Activo" />
      </div>
    </Dialog>
  </div>
</template>

<script>
import { destinationDB } from "src/database";
export default {
  created() {
    this.fetch();
  },
  data() {
    return {
      data: [],
      open: false,
      filter: "",
      selectedDestinationId: null,
      destination: {
        name: "",
        active: true,
      },
      columns: [
        {
          name: "name",
          label: "Nombre",
          field: (row) => row.name,
        },
        {
          name: "active",
          label: "Activo",
          field: (row) =>
            row.active || row.active === undefined ? "Si" : "No",
        },
        {
          align: "right",
          name: "actions",
          label: "",
        },
      ],
    };
  },
  methods: {
    async fetch() {
      this.data = await destinationDB.getAll(true);
    },
    async save() {
      if (!this.selectedDestinationId) {
        await destinationDB.create(this.destination);
      } else {
        await destinationDB.update({
          id: this.selectedDestinationId,
          data: this.destination,
        });
      }
      this.fetch();
      this.destination = {
        name: "",
        format: "",
        active: true,
      };
    },
    async remove(id) {
      await destinationDB.remove(id);
      this.fetch();
    },
  },
};
</script>
