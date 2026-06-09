const { UnauthorizedError } = require("@util/error");
const onlyDev = async (req, res, next) => {
  try {
    const { headers } = req;
    if (headers.rootkey === process.env.DEV_ACCESS) {
      return next();
    } else {
      throw UnauthorizedError();
    }
  } catch (e) {
    return next(e);
  }
};

module.exports = onlyDev;
