const pool = require("../database");

//Service for transaction history for admin
const getTransaction = async () => {
  try {
    const query = await pool.query(`
      SELECT 
          history.*, 
          offer.*, 
          item.*, 
          account.* ,
          history.date_created AS his_date_created
      FROM 
          history
      LEFT JOIN 
          offer USING (ofr_id) 
      LEFT JOIN 
          item USING (item_id) 
      LEFT JOIN 
          account USING (acc_id)
      ORDER BY HISTORY.DATE_CREATED DESC
    `);

    return query.rows;
  } catch (error) {
    console.error("Database Error", error);
    return [];
  }
};

//Service Function for transaction history for player
const getTransactionPlayer = async (id) => {
  try {
    const query = await pool.query(
      `
      SELECT 
          history.*, 
          offer.*, 
          item.*, 
          account.* ,
          history.date_created AS his_date_created
      FROM 
          history
      LEFT JOIN 
          offer USING (ofr_id) 
      LEFT JOIN 
          item USING (item_id) 
      LEFT JOIN 
          account USING (acc_id)
          WHERE
          acc_id = $1
      ORDER BY HISTORY.DATE_CREATED DESC
    `,
      [id]
    );

    return query.rows;
  } catch (error) {
    console.error("Database Error", error);
    return [];
  }
};

/*Service Fucntion for getting the history type*/
const getTransID = async (his_id) => {
  try {
    const query = await pool.query(
      `SELECT 
          history.*, 
          offer.*, 
          item.*, 
          account.* ,
          history.date_created AS his_date_created
      FROM 
          history
      LEFT JOIN 
          offer USING (ofr_id) 
      LEFT JOIN 
          item USING (item_id) 
      LEFT JOIN 
          account USING (acc_id)
      WHERE 
          his_id = $1;`,
      [his_id]
    );
    return query.rows[0];
  } catch (error) {
    console.error("Database Error", error);
    return [];
  }
};

/*Service function for searching ID*/
const getSearchTransID = async (his_id) => {
  try {
    const query = await pool.query(
      `SELECT 
          history.*, 
          offer.*, 
          item.*, 
          account.*,
          history.date_created AS his_date_created
      FROM 
          history
      LEFT JOIN 
          offer USING (ofr_id) 
      LEFT JOIN 
          item USING (item_id) 
      LEFT JOIN 
          account USING (acc_id)
      WHERE 
          his_id = $1;`,
      [his_id]
    );
    return query.rows[0];
  } catch (error) {
    console.error("Database Error", error);
    return [];
  }
};

/*Service function for searching using item type*/
const getSearchItemType = async (item_type) => {
  try {
    const query = await pool.query(
      `SELECT 
          history.*, 
          offer.*, 
          item.*, 
          account.*,
          history.date_created AS his_date_created
      FROM 
          history
      LEFT JOIN 
          offer USING (ofr_id) 
      LEFT JOIN 
          item USING (item_id) 
      LEFT JOIN 
          account USING (acc_id)
      WHERE 
          his_type = $1
      ORDER BY HISTORY.DATE_CREATED DESC    
      `,
      [item_type]
    );
    return query.rows;
  } catch (error) {
    console.error("Database Error", error);
    return [];
  }
};

module.exports = {
  getTransaction,
  getTransID,
  getSearchTransID,
  getSearchItemType,
  getTransactionPlayer,
};
