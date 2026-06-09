<template>
  <div>
    <div class="q-mt-md space">
      <div class="title"><strong>Responsable</strong></div>
      <div>
        <Button
          color="positive"
          icon="add"
          flat
          @click="
            selectedResponsibleId = null;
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
              selectedResponsibleId = props.row.id;
              responsible = {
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
        !selectedResponsibleId ? 'Crear Procedencia' : 'Modificar Procedencia'
      "
      v-model="open"
      persistent
      :onSubmit="save"
    >
      <div class="grid-1">
        <TextField v-model="responsible.name" label="Nombre" />
        <q-toggle v-model="responsible.active" label="Activo" />
      </div>
    </Dialog>
  </div>
</template>

<script>
import { responsibleDB } from "src/database";
export default {
  created() {
    this.fetch();
  },
  data() {
    return {
      data: [],
      open: false,
      filter: "",
      selectedResponsibleId: null,
      responsible: {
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
      this.data = await responsibleDB.getAll(true);
    },
    async save() {
      if (!this.selectedResponsibleId) {
        await responsibleDB.create(this.responsible);
      } else {
        await responsibleDB.update({
          id: this.selectedResponsibleId,
          data: this.responsible,
        });
      }
      this.fetch();
      this.responsible = {
        name: "",
        format: "",
        active: true,
      };
    },
    async remove(id) {
      await responsibleDB.remove(id);
      this.fetch();
    },
  },
};
</script>
