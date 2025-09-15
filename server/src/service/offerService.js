const pool = require("../database");

// SERVICE FUNCTION FOR ADD ITEM
const addOffer = async (image, name, value, price, description, type) => {
  try {
    const result = await pool.query(
      `INSERT INTO OFFER (OFR_NAME, OFR_VALUE, OFR_PRICE, OFR_SPRITE, OFR_DESC, OFR_TYPE)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING OFR_ID`,
      [name, value, price, image, description, type]
    );

    return true;
  } catch (e) {
    console.log("DATABASE ERROR: ", e);
    return false;
  }
};

// SERVICE TO DISPLAY OFFERS USER
const displayOffer = async () => {
  try {
    const check = await pool.query("SELECT * FROM OFFER WHERE OFR_ENABLED = TRUE");
    return check.rows; // RETURN ALL OFFERS IF FOUND
  } catch (error) {
    console.log("DATABASE ERROR: ", error); // LOG ANY DATABASE ERROR
    return []; // RETURN FALSE IF AN ERROR OCCURS
  }
};

// SERVICE FUNCTION TO DISPLAY ALL OFFFERS ADMIN
const displayAdmiOffer = async () => {
  try {
    const check = await pool.query("SELECT * FROM OFFER");
    return check.rows; // RETURN ALL OFFERS IF FOUND
  } catch (error) {
    console.log("DATABASE ERROR: ", error); // LOG ANY DATABASE ERROR
    return []; // RETURN FALSE IF AN ERROR OCCURS
  }
};

// SERVICE FOR SPECIFIC ID SEARCHED OFFERS
const viewOffer = async (ofr_id) => {
  try {
    const view = await pool.query(
      `SELECT 
         OFFER.*
       FROM OFFER
       WHERE OFR_ID = $1`,
      [ofr_id]
    );

    if (view.rows.length > 0) {
      return view.rows[0];
    } else {
      return null;
    }
  } catch (e) {
    console.log("DATABASE ERROR:", e);
    return false;
  }
};

// SERVICE FOR UPDATING OFFER
const updateOffer = async (
  ofr_id,
  ofr_name,
  ofr_value,
  ofr_price,
  ofr_desc,
  ofr_type,
  ofr_sprite
) => {
  try {
    const update = await pool.query(
      `UPDATE OFFER 
      SET ofr_name = $1, ofr_value = $2, ofr_price = $3, ofr_sprite = $4, ofr_desc = $5, ofr_type = $6
      WHERE ofr_id = $7`,
      [ofr_name, ofr_value, ofr_price, ofr_sprite, ofr_desc, ofr_type, ofr_id] // CORRECTED THE ORDER OF PARAMETERS
    );

    if (update.rowCount > 0) {
      return true;
    } else {
      return false;
    }
  } catch (e) {
    console.log("DATABASE ERROR: ", e);
    return false;
  }
};

// SERVICE FOR UNRELEASING OFFER
const unreleaseOffer = async (ofr_id) => {
  try {
    const offer = await pool.query(
      `UPDATE OFFER SET OFR_ENABLED = FALSE WHERE ofr_id = $1`,
      [ofr_id] // CORRECTED THE ORDER OF PARAMETERS
    );
    return true;
  } catch (e) {
    console.log("DATABASE ERROR: ", e);
    return false;
  }
};

// SERVICE FOR RELEASING OFFER
const releasedOffer = async (ofr_id) => {
  try {
    const offer = await pool.query("UPDATE OFFER SET OFR_ENABLED = TRUE WHERE OFR_ID = $1", [
      ofr_id,
    ]);
    return true;
  } catch (e) {
    console.log("DATABSE ERROR: ", e);
    return false;
  }
};

// SERVICE FOR BUYING OFFER
const purchasedOffer = async (ofr_id, acc_id) => {
  try {
    console.log("OfferID:", ofr_id, "User:", acc_id);

    // Fetch offer details (e.g., type, value)
    const offer = await pool.query("SELECT * FROM offer WHERE ofr_id = $1", [ofr_id]);

    var offers = offer.rows[0];

    if (offers.ofr_type === "P") {
      // UPDATE THE ACCOUNT BALANCE FOR PERLAS OR BALANCE
      await pool.query("UPDATE ACCOUNT SET ACC_balance = ACC_BALANCE + $1 WHERE ACC_ID = $2", [
        offers.ofr_value,
        acc_id,
      ]);
    } else if (offers.ofr_type === "G") {
      // UPDATE ACCOUNT BALANCE ON GOLD
      await pool.query("UPDATE ACCOUNT SET ACC_GOLD = ACC_GOLD + $1 WHERE ACC_ID = $2", [
        offers.ofr_value,
        acc_id,
      ]);
    }

    // Insert transaction into the history table
    await pool.query(
      "INSERT INTO HISTORY (HIS_MODE, HIS_TYPE, OFR_ID, ACC_ID, HIS_FEE) VALUES ($1, $2, $3, $4, $5)",
      ["Money", "O", ofr_id, acc_id, offers.ofr_price]
    );

    // CREATE A CUSTOM MESSAGE FOR NOTIFICATION WITH OFFER VALUE AND TYPE
    const notificationMessage = `You successfully purchased ${offers.ofr_name} worth ${
      offers.ofr_value
    } ${offers.ofr_type === "P" ? "Perlas" : "Ginto"}. Thank you for supporting us`;

    //INSERT NOTIFICATION FOR Bought ITEM
    const note_id = await pool.query(
      "INSERT INTO NOTE (note_title, note_message, note_type) VALUES ($1, $2, $3) RETURNING note_id",
      ["Successfuly Bought", notificationMessage, "P"]
    );

    var id = note_id.rows[0].note_id;
    // INSERT THE NOTE_ID AND ASSOCIATED ACC_ID INTO THE NOTIFICATION TABLE
    await pool.query("SELECT insert_notification_all ($1)", [id]);

    return true;
  } catch (e) {
    console.log("DATABASE ERROR: ", e);
    return false;
  }
};

module.exports = {
  addOffer,
  displayOffer,
  displayAdmiOffer,
  viewOffer,
  updateOffer,
  unreleaseOffer,
  releasedOffer,
  purchasedOffer,
};
