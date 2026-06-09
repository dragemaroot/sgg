<template>
  <div>
    <div class="q-mt-md space">
      <div class="title"><strong>Procedencia</strong></div>
      <div>
        <Button
          color="positive"
          icon="add"
          flat
          @click="
            selectedOriginId = null;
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
              selectedOriginId = props.row.id;
              origin = {
                name: props.row.name,
                active: props.row.active ?? true,
              };
              open = true;
            "
          />
          <ButtonConfirm
            round
            flat
            size="sm"
            icon="delete"
            color="negative"
            @onOk="remove(props.row.id)"
          />
        </q-td>
      </template>
    </Table>
    <Dialog
      :title="!selectedOriginId ? 'Crear Procedencia' : 'Modificar Procedencia'"
      v-model="open"
      persistent
      :onSubmit="save"
    >
      <div class="grid-1">
        <TextField v-model="origin.name" label="Nombre" />
        <q-toggle v-model="origin.active" label="Activo" />
      </div>
    </Dialog>
  </div>
</template>

<script>
import { originDB } from "src/database";
export default {
  created() {
    this.fetch();
  },
  data() {
    return {
      data: [],
      open: false,
      filter: "",
      selectedOriginId: null,
      origin: {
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
      this.data = await originDB.getAll(true);
    },
    async save() {
      if (!this.selectedOriginId) {
        await originDB.create(this.origin);
      } else {
        await originDB.update({ id: this.selectedOriginId, data: this.origin });
      }
      this.fetch();
      this.origin = {
        name: "",
        format: "",
        active: true,
      };
    },
    async remove(id) {
      await originDB.remove(id);
      this.fetch();
    },
  },
};
</script>
