const pool = require("../database");

//Service function for add item
const addItem = async (image, name, value, itemType, details, itemholder) => {
  try {
    const result = await pool.query(
      `INSERT INTO ITEM (item_name, item_value, item_type, item_desc, item_sprite, item_holder)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING item_id`,
      [name, value, itemType, details, image, itemholder]
    );

    return true;
  } catch (e) {
    console.log("Database Error: ", e);
    return false;
  }
};

//Service function for update item
const updateItem = async (
  id,
  name,
  value,
  itemType,
  details,
  itemholder,
  url
) => {
  try {
    const result = await pool.query(
      `UPDATE ITEM
       SET item_name = $1, 
           item_value = $2, 
           item_type = $3, 
           item_desc = $4, 
           item_sprite = $5,
           item_holder = $6
       WHERE item_id = $7`,
      [name, value, itemType, details, url, itemholder, id]
    );

    if (result.rowCount > 0) {
      return true; // Item successfully updated
    } else {
      return false; // No rows affected, item not found
    }
  } catch (e) {
    console.log("Database Error: ", e);
    return false;
  }
};

//Service function to display the items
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

const getItems = async () => {
  try {
    const result = await pool.query("SELECT * FROM ITEM");
    return result.rows;
  } catch (error) {
    console.log("Database Error", error);
    return [];
  }
};

//Service for unreleasing an ITEM
const unreleaseItem = async (item_id) => {
  try {
    const offer = await pool.query(
      `UPDATE ITEM SET item_enabled = FALSE WHERE item_id = $1`,
      [item_id]
    );
    return true;
  } catch (e) {
    console.log("DATABASE ERROR: ", e);
    return false;
  }
};

//Service for releasing an ITEM
const releaseItem = async (id, reeleaseItem) => {
  try {
    const offer = await pool.query(
      `UPDATE ITEM SET item_enabled = $2 WHERE item_id = $1`,
      [id, reeleaseItem]
    );
    return true;
  } catch (e) {
    console.log("DATABASE ERROR: ", e);
    return false;
  }
};

module.exports = {
  addItem,
  updateItem,
  getItemById,
  getItems,
  unreleaseItem,
  releaseItem,
};
