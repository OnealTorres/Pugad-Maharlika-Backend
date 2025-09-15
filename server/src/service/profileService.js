const pool = require("../database");

// Service function to check if the username already exists
const isUsernameExisting = async (username) => {
  try {
    const result = await pool.query("SELECT * FROM ACCOUNT WHERE acc_username LIKE $1;", [
      username,
    ]);
    return result.rowCount > 0; // Return true if username exists, otherwise false
  } catch (error) {
    console.log("Database Error: ", error);
    return false;
  }
};

// Service function to update the password of the user
const updatePassword = async (hashedPassword, id) => {
  try {
    await pool.query("UPDATE ACCOUNT SET acc_password = $1 WHERE acc_id = $2", [
      hashedPassword,
      id,
    ]);
    return true;
  } catch (error) {
    console.log("Database Error: ", error);
    return false;
  }
};

// Service function to update the username of the user
const updateUsername = async (username, id) => {
  try {
    await pool.query("UPDATE ACCOUNT SET acc_username = $1 WHERE acc_id = $2", [username, id]);
    return true;
  } catch (error) {
    console.log("Database Error: ", error);
    return false;
  }
};

// Service function to update the profile picture of the user
const updateProfile = async (profileBuffer, id) => {
  try {
    await pool.query("UPDATE ACCOUNT SET acc_profile = $2 WHERE acc_id =$1 ", [id, profileBuffer]);
    return true;
  } catch (e) {
    console.log("Database Error: ", e);
    return false;
  }
};

// Service function to disable the user account
const disableAccount = async (id) => {
  try {
    await pool.query("UPDATE ACCOUNT SET acc_enabled = false WHERE acc_id = $1", [id]);
    return true;
  } catch (error) {
    console.log("Database Error: ", error);
    return false;
  }
};

// Export all service functions
module.exports = {
  isUsernameExisting,
  updatePassword,
  updateUsername,
  disableAccount,
  updateProfile,
};
