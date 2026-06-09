<template>
  <Button flat icon="article" @click="open = true" />
  <Dialog
    width="70vw"
    :mobile="$q.screen.lt.sm"
    v-model="open"
    v-if="open"
    :noActions="true"
    :persistent="true"
    :title="'Archivos anexados'"
  >
    <div class="grid-1">
      <div v-for="doc in docs" :key="doc.name">
        <div>
          <strong>Estado {{ doc.name }}:</strong>
        </div>
        <div v-for="url in doc.urls" :key="url">
          <Button flat @click="$util.firebase.download(url)">
            {{ toLabel(url) }}
          </Button>
        </div>
      </div>
    </div>
  </Dialog>
</template>
<script>
import { recordDB } from "src/database";
export default {
  props: ["recordId"],
  async created() {
    this.fetch();
  },
  data() {
    return {
      docs: [],
      open: false,
    };
  },
  methods: {
    async fetch() {
      const record = await recordDB.getById(this.recordId);
      const docs = record.docs || {};
      this.docs = Object.keys(docs).map((key) => ({
        name: key,
        urls: Array.isArray(docs[key]) ? docs[key] : [docs[key]],
      }));
    },
    toLabel(url) {
      return decodeURIComponent(url).split("/").pop();
    },
  },
};
</script>
<style scoped></style>
