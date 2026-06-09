const Joi = require("joi");
const express = require("express");
const { BadRequest } = require("@util/error");
const controller = require("./controller");
const onlyAdmin = require("../middleware/onlyAdmin");
const router = express.Router();

const schemaPost = Joi.object({
  bookId: Joi.string().required(),
  numCorrelatives: Joi.number().required(),
  origin: Joi.string().required(),
  responsible: Joi.string().required(),
});

router.post("/", async (req, res, next) => {
  try {
    const { error, value } = schemaPost.validate(req.body);
    if (error) {
      throw new BadRequest(error);
    }
    const { bookId, numCorrelatives, origin, responsible } = value;
    await controller.bulkRecords({
      bookId,
      numCorrelatives,
      origin,
      responsible,
      userId: req.user.uid,
    });
    return res.status(200).send({ status: "success" });
  } catch (e) {
    return next(e);
  }
});

const schemaGet = Joi.object({
  subject: Joi.string().optional().allow(""),
  bookId: Joi.string(),
  origin: Joi.string(),
  responsible: Joi.string(),
  startDate: Joi.number(),
  endDate: Joi.number(),
  correlative: Joi.string().optional().allow(""),
  destination: Joi.string(),
  status: Joi.string(),
  limit: Joi.number(),
  page: Joi.number(),
});

router.get("/", async (req, res, next) => {
  try {
    const { error, value } = schemaGet.validate(req.query);
    if (error) {
      throw BadRequest(error);
    }

    const records = await controller.getByFilter(value);
    return res.status(200).send(records);
  } catch (e) {
    return next(e);
  }
});

const schemaReportDocx = Joi.object({
  bookId: Joi.string().required(),
  origin: Joi.array().items(Joi.string()),
  responsible: Joi.array().items(Joi.string()),
  startDate: Joi.number().required(),
  endDate: Joi.number().required(),
  destination: Joi.array().items(Joi.string()),
  status: Joi.array().items(Joi.string()),
});
router.get("/report/docx", onlyAdmin, async (req, res, next) => {
  try {
    const { error, value } = schemaReportDocx.validate(req.query);
    if (error) {
      throw BadRequest(error);
    }
    const link = await controller.reportRecordsDocx(value);
    return res.status(200).send({ link });
  } catch (e) {
    return next(e);
  }
});

module.exports = router;
