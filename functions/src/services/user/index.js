const Joi = require("joi");
const express = require("express");
const { BadRequest } = require("@util/error");
const controller = require("./controller");
const onlyDev = require("@services/middleware/onlyDev");
const router = express.Router();

const levelAccessList = ["admin", "register"];

const schemaPost = Joi.object({
  name: Joi.string().required(),
  email: Joi.string().email().required(),
  password: Joi.string().required(),
  levelAccess: Joi.string()
    .required()
    .valid(...levelAccessList),
});

router.post("/", async (req, res, next) => {
  try {
    const { error, value } = schemaPost.validate(req.body);
    if (error) {
      throw new BadRequest(error);
    }
    await controller.createUser(value);
    return res.status(200).send({ status: "success" });
  } catch (e) {
    return next(e);
  }
});

const schemaGuest = Joi.object({
  alias: Joi.string().min(6).required(),
  days: Joi.number().integer().min(0).max(10).required(),
});

router.patch("/guest", async (req, res, next) => {
  try {
    const { error, value } = schemaGuest.validate(req.body);
    if (error) {
      throw new BadRequest(error);
    }
    await controller.updateGuestUser(value);
    return res.status(200).send({ status: "success" });
  } catch (e) {
    return next(e);
  }
});

const schemaPatch = Joi.object({
  name: Joi.string().required(),
  password: Joi.string().optional().allow(""),
  levelAccess: Joi.string()
    .required()
    .valid(...levelAccessList),
});

router.patch("/:uid", async (req, res, next) => {
  try {
    const uid = req.params.uid;
    const { error, value } = schemaPatch.validate(req.body);
    if (error) {
      throw new BadRequest(error);
    }
    await controller.updateUser(uid, value);
    return res.status(200).send({ status: "success" });
  } catch (e) {
    return next(e);
  }
});

router.patch('/:userId/claims', onlyDev, async (req, res, next) => {
  try {
    const { userId } = req.params
    await controller.setClaims(userId, req.body)
    res.status(200).send()
  } catch (e) {
    next(e)
  }
})

router.get('/:userId/claims', onlyDev, async (req, res, next) => {
  try {
    const { userId } = req.params
    const claims = await controller.getClaims(userId)
    res.status(200).send(claims)
  } catch (e) {
    next(e)
  }
})

router.post('/:userId/link', onlyDev, async (req, res, next) => {
  try {
    const link = await controller.getAuthLink(req.params.userId)
    res.status(200).send({
      link
    })
  } catch (e) {
    next(e)
  }
})


router.delete("/:uid", async (req, res, next) => {
  try {
    const uid = req.params.uid;
    await controller.removeUser(uid);
    return res.status(200).send({ status: "success" });
  } catch (e) {
    return next(e);
  }
});

module.exports = router;
