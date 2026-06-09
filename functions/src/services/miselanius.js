const express = require("express");
const router = express.Router();

router.get("/", async (req, res, next) => {
  return res.status(200).send({ message: "Miselanius live" });
});

module.exports = router;
