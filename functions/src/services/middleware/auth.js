require("dotenv").config();
const { UnauthorizedError } = require("@util/error");
const admin = require("firebase-admin");

const authenticate = async (req, res, next) => {
  try {
    const { headers } = req;
    if (headers.rootkey && headers.rootkey === process.env.DEV_ACCESS) {
      return next();
    }
    if (!headers.token) throw UnauthorizedError();
    const token = req.headers.token;
    const decodedIdToken = await admin.auth().verifyIdToken(token);
    if (!decodedIdToken) throw UnauthorizedError();
    req.user = decodedIdToken;
    return next();
  } catch (e) {
    return next(e);
  }
};

module.exports = authenticate;
