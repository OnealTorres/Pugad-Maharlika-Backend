const pool = require("../database");
const crypto = require("crypto");

// Service function to set the refresh token of the player in the database
const setRefreshToken = async (id, refreshToken) => {
  try {
    await pool.query("UPDATE ACCOUNT SET acc_refresh_token=$2 WHERE acc_id=$1", [id, refreshToken]);
    return true;
  } catch (e) {
    console.log("Database Error:", e);
    return false;
  }
};

// Service function to update the password of the player in the database
const setAccountPassword = async (email, password) => {
  try {
    await pool.query("UPDATE ACCOUNT SET acc_password=$2 WHERE acc_email=$1", [email, password]);
    return true;
  } catch (e) {
    console.log("Database Error:", e);
    return false;
  }
};

// Service function to check if the account is existing in the database
const isAccountExisting = async (attribute, isId = false) => {
  try {
    const query = `SELECT * FROM ACCOUNT WHERE ${isId ? "acc_id" : "acc_email"}=$1`;
    const result = await pool.query(query, [attribute]);

    if (result.rowCount > 0) return result.rows[0];
    return false;
  } catch (e) {
    console.log("Database Error: ", e);
    return true;
  }
};

// Service function to check if the user is existing in the database
const isUserExisting = async (attribute) => {
  try {
    const query = "SELECT * FROM ACCOUNT WHERE acc_email = $1 OR acc_username LIKE $1";
    const result = await pool.query(query, [attribute]);
    if (result.rowCount > 0) return true;

    return false;
  } catch (e) {
    console.log("Database Error: ", e);
    return true;
  }
};

// Service function to check if the name is existing in the database
const isNameExisting = async (fname, mname, lname) => {
  try {
    const query = "SELECT * FROM ACCOUNT WHERE acc_fname = $1 AND acc_mname = $2 AND acc_lname=$3";
    const result = await pool.query(query, [fname, mname, lname]);
    if (result.rowCount > 0) return true;

    return false;
  } catch (e) {
    console.log("Database Error: ", e);
    return true;
  }
};

// Service function to check if the ID is existing in the database
const isIdExisting = async (attribute) => {
  try {
    const query = "SELECT * FROM ACCOUNT WHERE acc_id = $1";
    const result = await pool.query(query, [attribute]);

    if (result.rowCount > 0) return true;
    return false;
  } catch (e) {
    console.log("Database Error: ", e);
    return true;
  }
};
// Service function to register a new admin account in the database
const registerAdminAccount = async (username, email, password, fname, mname, lname) => {
  try {
    const default_progress = JSON.stringify({
      device: "",
      stories: {
        story1: { completed: 0, quiz: false, boss: false },
        story2: { completed: 0, quiz: false, boss: false },
      },
      location: { story1: "Santo Domingo", story2: "Santo Domingo" },
      skins: [],
      characters: [{ 1: "Diego Silang" }],
    });
    const accId = await pool.query(
      "INSERT INTO ACCOUNT (acc_username, acc_email, acc_password, acc_progress, acc_type,  acc_fname, acc_mname, acc_lname) VALUES ($1, $2, $3, $4, 'A', $5, $6, $7) RETURNING acc_id",
      [username, email, password, default_progress, fname, mname, lname]
    );

    return accId.rows[0].acc_id;
  } catch (e) {
    console.log("Database Error: ", e);
    return false;
  }
};

// Service function to register a new account in the database
const registerAccount = async (username, email, password) => {
  try {
    const default_progress = JSON.stringify({
      stories: {
        story1: { completed: 0, quiz: false, boss: false },
        story2: { completed: 0, quiz: false, boss: false },
      },
      location: { story1: "Santo Domingo", story2: "Santo Domingo" },
      skins: [],
      characters: [{ 1: "Diego Silang" }],
    });
    const accId = await pool.query(
      "INSERT INTO ACCOUNT (acc_username, acc_email, acc_password, acc_progress) VALUES ($1, $2, $3, $4) RETURNING acc_id",
      [username, email, password, default_progress]
    );
    return accId.rows[0].acc_id;
  } catch (e) {
    console.log("Database Error: ", e);
    return false;
  }
};

// Service function to check if the user reset token exists in the database
const isResetTokenExisting = async (token, email) => {
  try {
    const result = await pool.query(
      "SELECT * FROM RESET_TOKEN WHERE acc_email=$1 AND rt_token=$2 AND rt_expiry > CURRENT_DATE",
      [email, token]
    );
    if (result.rowCount > 0) return true;
    return false;
  } catch (e) {
    console.log("Database Error: ", e);
    return false;
  }
};

// Service function to check if the user has a non-expired reset token in the database
const hasResetToken = async (email) => {
  try {
    const result = await pool.query(
      "SELECT * FROM RESET_TOKEN WHERE acc_email=$1 AND rt_expiry > CURRENT_DATE",
      [email]
    );
    if (result.rowCount > 0) return true;
    return false;
  } catch (e) {
    console.log("Database Error: ", e);
    return false;
  }
};

// Service function to create a new reset token in the database
const createResetToken = async (email, token) => {
  try {
    await pool.query(
      "INSERT INTO RESET_TOKEN (acc_email, rt_token, rt_expiry) VALUES ($1, $2, CURRENT_DATE + INTERVAL '1 day')",
      [email, token]
    );
    return true;
  } catch (e) {
    console.log("Database Error: ", e);
    return false;
  }
};

// Service function to deactivate an account in the database
const deactivateAccount = async (accId, status) => {
  try {
    await pool.query("UPDATE ACCOUNT SET acc_enabled = $2 WHERE acc_id = $1", [accId, status]);
    const test = await pool.query("SELECT * FROM ACCOUNT WHERE ACC_ID = $1", [accId]);

    return true;
  } catch (e) {
    console.log("Database Error: ", e);
    return false;
  }
};

// Service function to activate an account in the database
const activateAccount = async (accId) => {
  try {
    await pool.query("UPDATE ACCOUNT SET acc_activated = TRUE WHERE acc_id = $1", [accId]);
    return true;
  } catch (e) {
    console.log("Database Error: ", e);
    return false;
  }
};

// Service function to get the leaderboards
const getLeaderboard = async () => {
  try {
    const leaderboard = await pool.query(
      "SELECT acc_username, CAST((acc_win * 100.0 / NULLIF(acc_win + acc_lose, 0)) AS INTEGER) AS WIN_RATE, CAST(acc_win + acc_lose AS INTEGER) AS MATCHES FROM ACCOUNT ORDER BY MATCHES DESC, WIN_RATE DESC LIMIT 10"
    );
    return leaderboard.rows;
  } catch (e) {
    console.log("Database Error: ", e);
    return [];
  }
};

// Service function to get dashboard counters in the database
const getDashboardCounter = async () => {
  try {
    const player = await pool.query(
      "SELECT COUNT(*) AS PLAYER_COUNT FROM ACCOUNT WHERE ACC_TYPE = 'P' AND ACC_ENABLED = TRUE"
    );

    const admin = await pool.query(
      "SELECT COUNT(*) AS ADMIN_COUNT FROM ACCOUNT WHERE ACC_TYPE = 'A' AND ACC_ENABLED = TRUE"
    );

    const item = await pool.query(
      "SELECT COUNT(*) AS ITEM_COUNT FROM ITEM WHERE ITEM_ENABLED = TRUE"
    );

    const offer = await pool.query(
      "SELECT COUNT(*) AS OFFER_COUNT FROM OFFER WHERE OFR_ENABLED  = TRUE"
    );

    return {
      player: player.rows[0].player_count,
      admin: admin.rows[0].admin_count,
      item: item.rows[0].item_count,
      offer: offer.rows[0].offer_count,
    };
  } catch (e) {
    console.log("Database Error: ", e);
    return [];
  }
};

// Service function to get monthly player registrations in the database
const getMonthlyRegistration = async () => {
  try {
    const monthlyRegistrations = await pool.query(
      "SELECT ARRAY(SELECT COALESCE(COUNT(account.acc_id), 0) FROM generate_series(1, EXTRACT(MONTH FROM CURRENT_DATE)) AS month LEFT JOIN ACCOUNT ON EXTRACT(MONTH FROM ACCOUNT.DATE_CREATED) = month AND ACCOUNT.ACC_TYPE = 'P' AND EXTRACT(YEAR FROM ACCOUNT.DATE_CREATED) = EXTRACT(YEAR FROM CURRENT_DATE) GROUP BY month ORDER BY month) AS monthly_registration_counts"
    );
    return monthlyRegistrations.rows[0].monthly_registration_counts;
  } catch (e) {
    console.log("Database Error: ", e);
    return [];
  }
};
// Service function to get recent transactions in the database
const getRecentTransactions = async () => {
  try {
    const recentTransactions = await pool.query(
      "SELECT acc_username, ofr_name, ofr_price, TO_CHAR(HISTORY.DATE_CREATED, 'Month DD, YYYY') AS HIS_DATE_CREATED FROM HISTORY INNER JOIN OFFER USING (OFR_ID) INNER JOIN ACCOUNT USING (ACC_ID) ORDER BY HISTORY.DATE_CREATED DESC LIMIT 10"
    );
    return recentTransactions.rows;
  } catch (e) {
    console.log("Database Error: ", e);
    return [];
  }
};

// Service function to get recent registrations in the database
const getRecentRegistrations = async () => {
  try {
    const recentRegistrations = await pool.query(
      "SELECT *, TO_CHAR(DATE_CREATED, 'Month DD, YYYY') AS ACC_DATE_CREATED FROM ACCOUNT WHERE ACC_ENABLED = TRUE AND ACC_TYPE='P' ORDER BY DATE_CREATED DESC LIMIT 10"
    );
    return recentRegistrations.rows;
  } catch (e) {
    console.log("Database Error: ", e);
    return [];
  }
};

const addLogs = async (type, origin, description, ip, acc_id) => {
  try {
    await pool.query(
      "INSERT INTO USERLOG (LOG_TYPE, LOG_ORIGIN, LOG_DESCRIPTION, LOG_IP_ADDRESS, ACC_ID) VALUES ($1,$2,$3,$4,$5)",
      [type, origin, description, ip, acc_id]
    );
  } catch (e) {
    console.log("Database Error: ", e);
  }
};

// Service function to logout account in the database
const logoutAccount = async (accId) => {
  try {
    await pool.query(
      "UPDATE ACCOUNT SET acc_refresh_token = NULL, acc_device_id = NULL WHERE acc_id = $1",
      [accId]
    );
    return true;
  } catch (e) {
    console.log("Database Error: ", e);
    return false;
  }
};

// Service function to add the unique device id in the account
const addDeviceId = async (accId, deviceId) => {
  try {
    await pool.query("UPDATE ACCOUNT SET acc_device_id = $2 WHERE acc_id = $1", [accId, deviceId]);
    return true;
  } catch (e) {
    console.log("Database Error: ", e);
    return false;
  }
};

// Function to generate a random code of specified length
function generateCode(length = 5) {
  return crypto.randomBytes(length).toString("hex").slice(0, length);
}

// Export all service functions
module.exports = {
  setRefreshToken,
  setAccountPassword,
  isAccountExisting,
  isUserExisting,
  isIdExisting,
  registerAccount,
  isResetTokenExisting,
  hasResetToken,
  createResetToken,
  activateAccount,
  logoutAccount,
  generateCode,
  getLeaderboard,
  getDashboardCounter,
  getMonthlyRegistration,
  getRecentTransactions,
  getRecentRegistrations,
  registerAdminAccount,
  deactivateAccount,
  isNameExisting,
  addLogs,
  addDeviceId,
};
