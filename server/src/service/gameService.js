const pool = require("../database");

// Service function to get the progress of the player in the database
const getProgress = async (acc_id) => {
  try {
    const progress = await pool.query("SELECT acc_progress FROM ACCOUNT WHERE acc_id = $1", [
      acc_id,
    ]);

    if (progress.rowCount > 0) return progress.rows[0];
    return false;
  } catch (error) {
    console.log("Database Error: ", error);
    return false;
  }
};

// Service function to get the notification of the player in the database
const getNotification = async (acc_id) => {
  try {
    const notifications = await pool.query(
      "SELECT * FROM NOTE JOIN NOTIFICATION USING(note_id) WHERE ( acc_id IS NULL OR acc_id = $1 ) AND ntf_enabled = TRUE AND NOTE_ENABLED = TRUE  ORDER BY NOTIFICATION.DATE_CREATED DESC LIMIT 20",
      [acc_id]
    );
    return notifications.rows;
  } catch (error) {
    console.log("Database Error: ", error);
    return [];
  }
};

// Service function to set the notification of the player to read status in the database
const readNotification = async (ntf_id, acc_id) => {
  try {
    await pool.query(
      "UPDATE NOTIFICATION SET ntf_status = TRUE WHERE acc_id = $1 AND ntf_id = $2",
      [acc_id, ntf_id]
    );
    return true;
  } catch (error) {
    console.log("Database Error: ", error);
    return false;
  }
};

// Service function to set the notification of the player to disable in the database
const deleteNotification = async (ntf_id, acc_id) => {
  try {
    await pool.query(
      "UPDATE NOTIFICATION SET ntf_enabled = FALSE WHERE acc_id = $1 AND ntf_id = $2",
      [acc_id, ntf_id]
    );
    return true;
  } catch (error) {
    console.log("Database Error: ", error);
    return false;
  }
};

//Service function to update the account balance
const updateBalance = async (amount, id) => {
  try {
    await pool.query("UPDATE ACCOUNT SET acc_balance = $1 WHERE acc_id = $2", [amount, id]);
    return true;
  } catch (error) {
    console.log("Database Error: ", error);
    return false;
  }
};

//Service function to update the account gold
const updateGold = async (amount, id) => {
  try {
    await pool.query("UPDATE ACCOUNT SET acc_gold = $1 WHERE acc_id = $2", [amount, id]);
    return true;
  } catch (error) {
    console.log("Database Error: ", error);
    return false;
  }
};

//Service function to update the wins and lose values
const updateSummary = async (is_win, id) => {
  try {
    if (is_win) {
      await pool.query("UPDATE ACCOUNT SET acc_win = acc_win + 1 WHERE acc_id = $1", [id]);
    } else {
      await pool.query("UPDATE ACCOUNT SET acc_lose = acc_lose + 1 WHERE acc_id = $1", [id]);
    }

    return true;
  } catch (error) {
    console.log("Database Error: ", error);
    return false;
  }
};

// Service function to set the feedback of the player to insert in the database
const insertFeedback = async (fdbk_type, fdbk_title, fdbk_message, acc_id) => {
  try {
    await pool.query(
      "INSERT INTO FEEDBACK (fdbk_type, fdbk_title, fdbk_message, acc_id) VALUES ($1, $2, $3, $4)",
      [fdbk_type, fdbk_title, fdbk_message, acc_id]
    );
    return true;
  } catch (error) {
    console.log("Database Error: ", error);
    return false;
  }
};

// Service function to update the progress of the player
const updateProgress = async (data, id) => {
  try {
    const progress = await getProgress(id);
    await pool.query("UPDATE ACCOUNT SET acc_progress = $1 WHERE acc_id = $2", [data, id]);
    return true;
  } catch (error) {
    console.log("Database Error: ", error);
    return false;
  }
};

// Service function to add history buying an item
const addItemHistory = async (id, itemName, username) => {
  try {
    const item = await pool.query("SELECT * FROM ITEM WHERE item_name = $1", [itemName]);
    if (item.rows[0]) {
      await pool.query(
        "INSERT INTO HISTORY (his_mode, his_type, item_id, acc_id) VALUES ($1, $2, $3, $4)",
        ["Perlas", "I", item.rows[0].item_id, id]
      );
      const message =
        "Hi " +
        username +
        ", You have successfully purchased the item " +
        itemName +
        ". Thank you for supporting us.";
      const note = await pool.query(
        "INSERT INTO NOTE (note_title, note_message, note_type) VALUES ('Item Purchase',$1,'P') RETURNING note_id",
        [message]
      );
      await pool.query("INSERT INTO NOTIFICATION (acc_id, note_id) VALUES ($1, $2)", [
        id,
        note.rows[0].note_id,
      ]);
    }
    return true;
  } catch (error) {
    console.log("Database Error: ", error);
    return false;
  }
};

// Helper function to check if the account exists
const getAccount = async (id) => {
  try {
    const query =
      "SELECT acc_id, acc_username, acc_email, acc_profile, acc_status, acc_activated, acc_enabled, acc_balance, acc_gold, acc_type, acc_progress, acc_win, acc_lose, date_created, date_updated FROM account WHERE acc_id = $1";
    const result = await pool.query(query, [id]);
    return result.rowCount > 0 ? result.rows[0] : false;
  } catch (e) {
    console.error("Database Error:", e);
    return false;
  }
};
//Service function for displaying items to the game
const getItemById = async (id) => {
  try {
    const result = await pool.query(
      `SELECT * FROM ITEM
       WHERE item_id = $1`,
      [id]
    );

    if (result.rows.length > 0) {
      return result.rows[0]; // Return the item details
    } else {
      return null; // Item not found
    }
  } catch (e) {
    console.log("Database Error: ", e);
    return null;
  }
};

//Service function for displaying items to the game
const getItems = async () => {
  try {
    const result = await pool.query(
      `SELECT * FROM ITEM WHERE item_enabled = true
      `
    );

    if (result.rows.length > 0) {
      return result.rows; // Return the item details
    } else {
      return null; // Item not found
    }
  } catch (e) {
    console.log("Database Error: ", e);
    return null;
  }
};

// Service function to get the progress of the player in the database
const updateWin = async (acc_id) => {
  try {
    await pool.query("UPDATE ACCOUNT SET acc_win = acc_win + 1 WHERE acc_id = $1", [acc_id]);
    return true;
  } catch (error) {
    console.log("Database Error: ", error);
    return false;
  }
};

// Service function to get the progress of the player in the database
const updateLose = async (acc_id) => {
  try {
    await pool.query("UPDATE ACCOUNT SET acc_lose = acc_lose + 1 WHERE acc_id = $1", [acc_id]);
    return true;
  } catch (error) {
    console.log("Database Error: ", error);
    return false;
  }
};

// Export all service functions
module.exports = {
  getProgress,
  getNotification,
  readNotification,
  deleteNotification,
  insertFeedback,
  updateProgress,
  updateBalance,
  updateSummary,
  getAccount,
  getItems,
  getItemById,
  updateGold,
  addItemHistory,
  updateWin,
  updateLose,
};
