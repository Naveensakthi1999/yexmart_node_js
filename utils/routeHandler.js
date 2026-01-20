const { Transaction } = require("sequelize");
const { sequelize } = require("../models");

/**
 * ygjhghgh
 * @param {(req: import("express").Request, res: import("express").Response, extras: {next:import("express").NextFunction,transaction:Transaction}) => Promise<void>} apiController yguyg
 * @param {res} res ggjhgjg
 * @returns kgh
 */
module.exports = (apiController, useTransaction = true) => {
  return async (req, res, next) => {
    let transaction;
    if (useTransaction) {
      transaction = await sequelize.transaction();
    }
    try {
      await apiController(req, res, { next, transaction });
      if (useTransaction && !transaction.finished) {
        await transaction.commit();
      }
    } catch (error) {
      console.log(error);
      if (useTransaction && !transaction.finished) {
        await transaction.rollback().finally(() => next(error));
      } else {
        console.log("🔥 REAL ERROR:", error);
        next(error);
      }
    }
  };
};
