<template>
  <div>
    <div class="q-mt-md space">
      <div class="title"><strong>Libros</strong></div>
      <div>
        <Button
          color="positive"
          icon="add"
          flat
          @click="
            selectedBookId = null;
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
              selectedBookId = props.row.id;
              book = {
                name: props.row.name,
                format: props.row.format,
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
            @click="remove(props.row.id)"
          />
        </q-td>
      </template>
    </Table>
    <Dialog
      :title="!selectedBookId ? 'Crear Libro' : 'Modificar libro'"
      v-model="open"
      persistent
      :onSubmit="save"
    >
      <div class="grid-1">
        <TextField v-model="book.name" label="Nombre" />
        <TextField v-model="book.format" label="format" />
        <q-toggle v-model="book.active" label="Activo" />
      </div>
    </Dialog>
  </div>
</template>

<script>
import { bookDB } from "src/database";
import { Loading } from "quasar";
export default {
  created() {
    this.fetch();
  },
  data() {
    return {
      data: [],
      open: false,
      selectedBookId: null,
      filter: "",
      book: {
        name: "",
        format: "",
        active: true,
      },
      columns: [
        {
          name: "name",
          label: "Nombre",
          field: (row) => row.name,
        },
        {
          name: "format",
          label: "Formato",
          field: (row) => row.format,
        },

        {
          name: "isdefault",
          label: "Padrón",
          field: (row) => (row.isdefault ? "Si" : "No"),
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
      try {
        Loading.show();
        this.data = await bookDB.getAll(true);
      } catch (e) {
        this.$notify(e);
      } finally {
        Loading.hide();
      }
    },
    async save() {
      if (!this.selectedBookId) {
        await bookDB.create(this.book);
      } else {
        await bookDB.update({ id: this.selectedBookId, data: this.book });
      }
      this.fetch();
      this.book = {
        name: "",
        format: "",
        active: true,
      };
    },
    async remove(id) {
      await bookDB.remove(id);
      this.fetch();
    },
  },
};
</script>
