const pool = require("../database");

//Service function for getting admins
const getAdmins = async () => {
  try {
    const result = await pool.query(
      `SELECT * FROM ACCOUNT WHERE acc_type = 'A' ORDER BY date_created DESC`
    );

    return result.rows;
  } catch (e) {
    console.log("Database Error: ", e);
    return false;
  }
};

const getPlayers = async () => {
  try {
    const result = await pool.query(
      `SELECT * FROM ACCOUNT WHERE acc_type = 'P' ORDER BY date_created DESC`
    );

    return result.rows;
  } catch (e) {
    console.log("Database Error: ", e);
    return false;
  }
};

const getAdmincharts = async () => {
  try {
    const result = await pool.query(
      `SELECT ARRAY(SELECT COALESCE((SELECT COUNT(*) FROM ACCOUNT WHERE ACC_TYPE = 'A' AND EXTRACT(MONTH FROM DATE_CREATED) = m AND EXTRACT(YEAR FROM DATE_CREATED) = EXTRACT(YEAR FROM CURRENT_DATE)), 0) FROM generate_series(1, EXTRACT(MONTH FROM CURRENT_DATE)) m);`
    );

    return result.rows[0].array;
  } catch (e) {
    console.log("Database Error: ", e);
    return false;
  }
};

const getPlayerCharts = async () => {
  try {
    const result = await pool.query(
      `SELECT ARRAY(SELECT COALESCE((SELECT COUNT(*) FROM ACCOUNT WHERE ACC_TYPE = 'P' AND EXTRACT(MONTH FROM DATE_CREATED) = m AND EXTRACT(YEAR FROM DATE_CREATED) = EXTRACT(YEAR FROM CURRENT_DATE)), 0) FROM generate_series(1, EXTRACT(MONTH FROM CURRENT_DATE)) m);`
    );

    return result.rows[0].array;
  } catch (e) {
    console.log("Database Error: ", e);
    return false;
  }
};

const updateAccount = async (id, gold, perlas) => {
  try {
    const result = await pool.query(
      `UPDATE ACCOUNT SET acc_gold = $1, acc_balance=$2 WHERE acc_id = $3`,
      [gold, perlas, id]
    );

    return true;
  } catch (e) {
    console.log("Database Error: ", e);
    return false;
  }
};

const getSearchAdmins = async (search) => {
  try {
    const result = await pool.query(
      `SELECT * FROM ACCOUNT WHERE acc_type = 'A' AND (acc_username ILIKE '%' || $1 || '%' OR acc_email ILIKE '%' || $1 || '%') ORDER BY date_created DESC`,
      [search]
    );

    return result.rows;
  } catch (e) {
    console.log("Database Error: ", e);
    return false;
  }
};

const getSearchPlayers = async (search) => {
  try {
    const result = await pool.query(
      `SELECT * FROM ACCOUNT WHERE acc_type = 'P' AND (acc_username ILIKE '%' || $1 || '%' OR acc_email ILIKE '%' || $1 || '%') ORDER BY date_created DESC`,
      [search]
    );

    return result.rows;
  } catch (e) {
    console.log("Database Error: ", e);
    return false;
  }
};

module.exports = {
  getAdmins,
  getAdmincharts,
  updateAccount,
  getPlayers,
  getPlayerCharts,
  getSearchAdmins,
  getSearchPlayers,
};
