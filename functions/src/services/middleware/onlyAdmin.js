require("dotenv").config();
const { UnauthorizedError } = require("@util/error");

const onlyAdmin = async (req, res, next) => {
  try {
    const { headers } = req;
    if (headers.rootkey && headers.rootkey === process.env.DEV_ACCESS) {
      return next();
    }
    if (req.user.levelAccess === "admin") {
      return next();
    } else {
      throw UnauthorizedError();
    }
  } catch (e) {
    return next(e);
  }
};

module.exports = onlyAdmin;
