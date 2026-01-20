process.env.TZ = "Asia/Colombo";
require('dotenv').config();
global.__basedir = __dirname;
const express = require("express");
const router = require("./routes");
const cors = require("cors");
const { ERROR_PAGE } = require("./utils/utility");
const paginationHandler = require('./utils/paginationHandler');
const successHandler = require('./utils/successHandler');
const errorHandler = require('./utils/errorHandler');

const app = express();
app.use(express.json());
app.use(cors({ credentials: true, origin: true }));
app.use(express.urlencoded({ extended: true, }));
app.use(successHandler);
app.use(paginationHandler);


//Routes for the Path
app.use("/api", router);
app.use("/uploads", express.static("uploads"));


//Error Handle for unknown requests
app.all("*", (req, res, next) => {
  res.status(403).send(ERROR_PAGE);
});

app.use(errorHandler);

module.exports = app;
