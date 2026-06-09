<template>
  <div class="grid-4">
    <Select
      :options="filterBooks"
      label="Libro"
      v-model="filter.bookId"
      @update:modelValue="(val) => $emit('selectedBook', val)"
    />
    <DatePicker
      v-model="filter.startDate"
      label="Fecha Inicio"
      format="DD/MM/YYYY"
    />
    <DatePicker
      v-model="filter.endDate"
      label="Fecha Fin"
      format="DD/MM/YYYY"
    />
    <Select
      clearable
      v-model="filter.status"
      :options="statusList"
      label="Estado"
    />
  </div>
</template>
<script>
import { mapState } from "vuex";
import { bookDB, recordDB } from "src/database";
import dayjs from "dayjs";
export default {
  emits: ["selectedBook"],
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
  created() {
    if (this.filterBooks.length > 0) {
      const defaultBook = this.filterBooks.find((x) => x.isdefault);
      this.filter.bookId = defaultBook?.id || this.filterBooks[0].id;
    }
  },

  data() {
    return {
      filter: {
        bookId: null,
        startDate: dayjs().startOf("day").toDate(),
        endDate: dayjs().endOf("day").toDate(),
        status: null,
      },
      books: bookDB.collectionToArray(),
      statusList: recordDB.getStatusList(),
    };
  },

  methods: {
    getData() {
      return this.filter;
    },
  },
};
</script>
