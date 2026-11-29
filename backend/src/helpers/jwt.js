const jwt = require("jsonwebtoken");

const createToken = (payload) => {
  return jwt.sign(payload, process.env.APP_JWT_SECRET_USER, {
    expiresIn: "8h",
  });
}

module.exports = { createToken };