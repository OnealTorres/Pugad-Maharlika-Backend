const pool = require("../database");

// SERVICE FUNCTION TO ADD A NEW NOTIFICATION TO THE DATABASE
const addNotification = async (note_title, note_message) => {
  try {
    // INSERT THE NOTE TITLE AND MESSAGE INTO THE NOTE TABLE AND GET THE NOTE_ID
    const note_id = await pool.query(
      "INSERT INTO NOTE (note_title, note_message) VALUES ($1, $2) RETURNING note_id",
      [note_title, note_message]
    );
    var id = note_id.rows[0].note_id;
    // INSERT THE NOTE_ID AND ASSOCIATED ACC_ID INTO THE NOTIFICATION TABLE
    await pool.query("SELECT insert_notification_all ($1)", [id]);

    return true; // RETURN TRUE IF SUCCESSFUL
  } catch (error) {
    console.log("DATABASE ERROR: ", error); // LOG ANY DATABASE ERROR
    return false; // RETURN FALSE IF AN ERROR OCCURS
  }
};

// SERVICE FUNCTION TO DISPLAY ALL NOTIFICATIONS USER
const displayNotification = async (acc_id) => {
  try {
    // SELECT ALL NOTIFICATIONS, JOINING NOTE AND NOTIFICATION TABLES USING NOTE_ID
    const check = await pool.query(
      `SELECT 
    *, 
    NOTE.DATE_CREATED AS NOTE_DATE_CREATED, NOTIFICATION.* 
    FROM NOTE 
    JOIN NOTIFICATION USING (NOTE_ID) 
    WHERE NTF_ENABLED = TRUE AND NOTE_ENABLED = TRUE AND ACC_ID = $1 
    ORDER BY NOTE_DATE_CREATED DESC`,
      [acc_id]
    );

    return check.rows;
  } catch (error) {
    console.log("DATABASE ERROR: ", error); // LOG ANY DATABASE ERROR
    return false; // RETURN FALSE IF AN ERROR OCCURS
  }
};

// SERVICE FUNCTION TO DISPLAY ALL NOTIFICATIONS ADMIN
const displayAdminNotification = async () => {
  try {
    // SELECT ALL NOTIFICATIONS, JOINING NOTE AND NOTIFICATION TABLES USING NOTE_ID
    const check = await pool.query(
      `SELECT 
    NOTE.*, 
    NOTE.DATE_CREATED AS NOTE_DATE_CREATED 
    FROM NOTE WHERE NOTE_ENABLED = TRUE ORDER BY NOTE_DATE_CREATED DESC`
    );

    return check.rows;
  } catch (error) {
    console.log("DATABASE ERROR: ", error); // LOG ANY DATABASE ERROR
    return false; // RETURN FALSE IF AN ERROR OCCURS
  }
};

// SERVICE FUNCTION TO VIEW A SPECIFIC NOTIFICATION BY NOTE_ID
const viewNotification = async (note_id) => {
  try {
    // SELECT THE NOTIFICATION FROM THE NOTE TABLE BASED ON THE NOTE_ID
    const check = await pool.query(
      "SELECT * FROM NOTE WHERE NOTE_ID = $1 AND NOTE_ENABLED = TRUE",
      [note_id]
    );

    if (check.rows.length > 0) {
      return check.rows[0]; // RETURN THE NOTIFICATION IF FOUND
    } else {
      return false; // RETURN FALSE IF NO NOTIFICATION IS FOUND
    }
  } catch (error) {
    console.log("DATABASE ERROR: ", error); // LOG ANY DATABASE ERROR
    return false; // RETURN FALSE IF AN ERROR OCCURS
  }
};

// SERVICE FUNCTION TO UPDATE A NOTIFICATION BY NOTE_ID
const updateNotification = async (note_id, note_title, note_message) => {
  try {
    // UPDATE THE NOTE TITLE, MESSAGE, AND SET THE CURRENT TIMESTAMP FOR THE UPDATE
    const update = await pool.query(
      "UPDATE NOTE SET NOTE_TITLE= $1, NOTE_MESSAGE=$2, DATE_UPDATED = CURRENT_TIMESTAMP WHERE NOTE_ID = $3 RETURNING NOTE_TITLE",
      [note_title, note_message, note_id]
    );

    return true; // RETURN TRUE IF THE UPDATE IS SUCCESSFUL
  } catch (error) {
    console.log("DATABASE ERROR: ", error); // LOG ANY DATABASE ERROR
    return false; // RETURN FALSE IF AN ERROR OCCURS
  }
};

// SERVICE FUNCTION TO SET THE NOTIFICATION OF THE PLAYER TO DISABLED IN THE DATABASE
const deleteNotification = async (note_id, acc_id) => {
  try {
    await pool.query(
      "UPDATE NOTIFICATION SET NTF_ENABLED = FALSE WHERE ACC_ID = $1 AND NOTE_ID = $2",
      [acc_id, note_id]
    );
    return true;
  } catch (error) {
    console.log("DATABASE ERROR: ", error);
    return false;
  }
};

// SERVICE FUNCTION TO SET THE NOTIFICATION TO DISABLED IN THE DATABASE
const deleteAdminNotification = async (note_id) => {
  try {
    await pool.query(
      "UPDATE NOTE SET NOTE_ENABLED = FALSE WHERE NOTE_ID = $1",
      [note_id]
    );
    return true;
  } catch (error) {
    console.log("DATABASE ERROR: ", error);
    return false;
  }
};

// SERVICE FUNCTION TO SEARCH FOR SPECIFIC NOTIFICATION
const searchNotification = async (note_title) => {
  try {
    // SELECT THE NOTIFICATION FROM THE NOTE TABLE BASED ON THE NOTE_ID
    const check = await pool.query(
      `SELECT NOTE.* , TO_CHAR(NOTE.DATE_CREATED, 'MM-DD-YYYY') AS NOTE_DATE_CREATED 
     FROM NOTE WHERE NOTE_TITLE ILIKE '%' || $1 || '%' AND NOTE_ENABLED = TRUE ORDER BY NOTE_ID DESC`,
      [note_title]
    );

    return check.rows; // RETURN THE NOTIFICATION IF FOUND
  } catch (error) {
    console.log("DATABASE ERROR: ", error); // LOG ANY DATABASE ERROR
    return false; // RETURN FALSE IF AN ERROR OCCURS
  }
};

// SERVICE FUNCTION FOR SEARCH AND SORT NOTIFICATION BY YEAR
const searchNotificationYear = async (year, acc_id) => {
  try {
    // SELECT THE NOTIFICATION FROM THE NOTE TABLE BASED ON THE NOTE_ID
    const check = await pool.query(
      `SELECT NOTE.* , NOTE.DATE_CREATED AS NOTE_DATE_CREATED, NOTIFICATION.* 
       FROM NOTE JOIN NOTIFICATION USING (NOTE_ID) WHERE NTF_ENABLED = TRUE AND ACC_ID = $1 AND EXTRACT(YEAR FROM NOTE.DATE_CREATED) = $2 AND NOTE_ENABLED = TRUE 
       ORDER BY NOTE.NOTE_ID DESC`,
      [acc_id, year]
    );

    return check.rows; // RETURN THE NOTIFICATION IF FOUND
  } catch (error) {
    console.log("DATABASE ERROR: ", error); // LOG ANY DATABASE ERROR
    return false; // RETURN FALSE IF AN ERROR OCCURS
  }
};

// SERVICE FUNCTION FOR NOTIFICATION DROPDOWN TO SEPARATE PLAYER NOTIFICATION TO GLOBAL
const displayType = async (note_type) => {
  try {
    // SELECT ALL NOTIFICATIONS, JOINING NOTE AND NOTIFICATION TABLES USING NOTE_ID
    const check = await pool.query(
      `SELECT 
    NOTE.*, 
    TO_CHAR(NOTE.DATE_CREATED, 'MM-DD-YYYY') AS NOTE_DATE_CREATED 
   FROM NOTE WHERE NOTE_ENABLED = TRUE AND NOTE_TYPE = $1 ORDER BY NOTE_ID, NOTE_DATE_CREATED DESC`,
      [note_type]
    );

    return check.rows; // RETURN ALL NOTIFICATIONS IF FOUND
  } catch (error) {
    console.log("DATABASE ERROR: ", error); // LOG ANY DATABASE ERROR
    return false; // RETURN FALSE IF AN ERROR OCCURS
  }
};

// EXPORTING THE SERVICE FUNCTIONS FOR USE IN OTHER PARTS OF THE APPLICATION
module.exports = {
  addNotification,
  displayNotification,
  displayAdminNotification,
  viewNotification,
  updateNotification,
  deleteNotification,
  deleteAdminNotification,
  searchNotification,
  searchNotificationYear,
  displayType,
};

// const check = await pool.query(
//   `SELECT
//   *,
//   TO_CHAR(NOTE.DATE_CREATED, 'MM-DD-YYYY') AS NOTE_DATE_CREATED, NOTIFICATION.*
//  FROM NOTE JOIN NOTIFICATION USING (NOTE_ID) WHERE NTF_ENABLED = TRUE AND NOTE_ENABLED = TRUE AND ACC_ID = $1 ORDER BY NOTE.NOTE_ID DESC `,
//   [acc_id]
// );
