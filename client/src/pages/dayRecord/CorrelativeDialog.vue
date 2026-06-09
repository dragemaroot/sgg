<template>
  <Dialog
    :mobile="$q.screen.lt.sm"
    :modelValue="modelValue"
    persistent
    @update:modelValue="(val) => $emit('update:modelValue', val)"
    :onSubmit="save"
    :title="'Adicionar Correlativo'"
  >
    <div class="grid-1">
      <Select :options="filterBooks" label="Libro" v-model="record.bookId" />
      <TextField
        :rules="[$validators.required]"
        type="number"
        label="Núm de Correlativos"
        v-model="record.numCorrelatives"
      />
      <Autocomplete
        :rules="[$validators.required]"
        :options="origins"
        label="Procedencia"
        v-model="record.origin"
      />
      <Autocomplete
        :rules="[$validators.required]"
        :options="responsibles"
        label="Responsable"
        v-model="record.responsible"
      />
    </div>
  </Dialog>
</template>

<script>
import { mapState } from "vuex";
import { originDB, responsibleDB, bookDB } from "src/database";
export default {
  props: ["modelValue", "defaultBookId", "preference"],
  emits: ["addRecord"],
  computed: mapState({
    claims: ({ session }) => session.claims || {},
    account: ({ session }) => session.account || {},
    filterBooks: ({ session }) => {
      if (session.account?.levelAccess==='register') {
        return bookDB.collectionToArray().filter((x) => (session.account?.books || []).includes(x.name));
      } else {
        return bookDB.collectionToArray();
      }
    }
  }),
  async created() {
    if (this.defaultBookId) {
      this.record.bookId = this.defaultBookId;
    } else if (this.filterBooks.length > 0) {
      const defaultBook = this.filterBooks.find((x) => x.isdefault);
      this.record.bookId = defaultBook?.id || this.filterBooks[0].id;
    }
    if (this.preference) {
      this.record.responsible = this.preference.responsible;
      this.record.origin = this.preference.origin;
    }
  },
  data() {
    return {
      books: bookDB.collectionToArray(),
      origins: originDB
        .collectionToArray()
        .filter((x) => x.active || x.active === undefined),
      responsibles: responsibleDB
        .collectionToArray()
        .filter((x) => x.active || x.active === undefined),
      record: {
        bookId: null,
        numCorrelatives: 1,
        origin: null,
        responsible: null,
      },
    };
  },
  methods: {
    save() {
      this.$emit("addRecord", this.record);
    },
  },
};
</script>
