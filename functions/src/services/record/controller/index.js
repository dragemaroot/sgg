const base = require("@util/base");
const dayjs = require("dayjs");
const { pad, applyFormat } = require("@util/object");
const reportRecordsDocx = require("./reportRecordsDocx");

async function bulkRecords({
  bookId,
  numCorrelatives,
  origin,
  responsible,
  userId,
}) {
  const [book, snap] = await Promise.all([
    base().link("books").getById(bookId),
    base()
      .link("records")
      .ref()
      .where("bookId", "==", bookId)
      .orderBy("createdAt", "desc")
      .limit(1)
      .get(),
  ]);

  const lastRecords = base().toArray(snap);
  const nextInc = lastRecords.length > 0 ? lastRecords[0].inc + 1 : 1;

  const newRecordsPromises = [];
  for (let i = 0; i < numCorrelatives; i++) {
    const inc = nextInc + i;
    const correlative = applyFormat(
      {
        year: new Date().getFullYear(),
        inc: pad(inc, 4),
      },
      book.format
    );
    newRecordsPromises.push(
      base()
        .link("records")
        .create({
          bookId,
          inc,
          origin,
          responsible,
          correlative,
          lastUserId: userId,
          status: "pendiente",
          createdAt: new Date(new Date().getTime() + inc * 1000), // To avoid duplicate created records
        })
    );
  }
  await Promise.all(newRecordsPromises);
}

async function getByFilter({ limit = 10, page = 0, ...filter }) {
  const start = filter.startDate
    ? new Date(Number(filter.startDate))
    : dayjs().subtract(365, "days").startOf("day").toDate();
  const end = filter.endDate
    ? new Date(Number(filter.endDate))
    : dayjs().endOf("day").toDate();

  const dbFilters = [
    ["createdAt", ">=", start],
    ["createdAt", "<=", end],
  ];
  if (filter.bookId) {
    dbFilters.push(["bookId", "==", filter.bookId]);
  }

  const rawData = await base().link("records").getByFilter(dbFilters);

  let records = rawData;
  if (filter.status) {
    records = records.filter((x) => x.status === filter.status);
  }
  if (filter.origin) {
    records = records.filter((x) => x.origin === filter.origin);
  }
  if (filter.responsible) {
    records = records.filter((x) => x.responsible === filter.responsible);
  }
  if (filter.destination) {
    records = records.filter((x) => x.destination === filter.destination);
  }
  if (filter.correlative) {
    records = records.filter((x) =>
      x.correlative
        ?.toString()
        .toLowerCase()
        .includes(filter.correlative.toString().toLowerCase())
    );
  }
  if (filter.subject) {
    records = records.filter((x) =>
      x.subject?.toLowerCase().includes(filter.subject.toLowerCase())
    );
  }

  // Ordenar por fecha (createdAt) descendente
  records.sort((a, b) => {
    const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
    const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
    return dateB - dateA;
  });

  const total = records.length;
  const startIdx = page * limit;
  const paginatedHits = records.slice(startIdx, startIdx + limit);

  return {
    hits: paginatedHits,
    nbHits: total,
  };
}

module.exports = {
  bulkRecords,
  getByFilter,
  reportRecordsDocx,
};
