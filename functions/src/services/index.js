require("module-alias/register");
const dayjs = require("dayjs");
const customParseFormat = require("dayjs/plugin/customParseFormat");
require("dayjs/locale/es");

const express = require("express");
const cors = require("cors");

const { handleError, NoFound } = require("@util/error");
const base = require("@util/base");

const recordRouter = require("./record");
const userRouter = require("./user");
const miselaniusRouter = require("./miselanius");

const onlyAuth = require("./middleware/auth");
const onlyDev = require("./middleware/onlyDev");
const onlyAdmin = require("./middleware/onlyAdmin");
const app = express();

dayjs.extend(customParseFormat);

app.use(cors({ origin: true }));

app.get("/live", async (req, res, next) => {
  try {
    const data = await base().link("version").getAll();
    return res.status(200).send({ status: "success", data });
  } catch (e) {
    return next(e);
  }
});

app.use(onlyAuth);
app.use("/records", recordRouter);

app.use(onlyAdmin);
app.use("/users", userRouter);

app.use(onlyDev);
app.use("/miselanius", miselaniusRouter);

app.use((req, res, next) => {
  return next(NoFound());
});

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => handleError(err, res));

module.exports = app;
