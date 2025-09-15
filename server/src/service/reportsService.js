const pool = require("../database");

//Service Function to get the feedback
const getFeedback = async () => {
  try {
    const result = await pool.query(
      `SELECT 
          feedback.*, 
          account.*,
          feedback.date_created AS fdbk_date_created
      FROM 
          feedback
      INNER JOIN 
          account USING (acc_id)
      ORDER BY FEEDBACK.DATE_CREATED DESC`
    );

    return result.rows;
  } catch (e) {
    console.log("Database Error: ", e);
    return null;
  }
};

//Service Fucntion to get all the userlogs inner join with account table
const getUserlog = async () => {
  try {
    const result = await pool.query(
      `SELECT 
          userlog.*, 
          account.*,
          userlog.date_created AS LOG_DATE_CREATED
      FROM 
          userlog
      INNER JOIN 
          account USING (acc_id) ORDER BY USERLOG.DATE_CREATED DESC LIMIT 100`
    );

    return result.rows;
  } catch (e) {
    console.log("Database Error: ", e);
    return null;
  }
};

//Service Fucntion to get all the userlogs inner join with account table
const getUserlogDate = async (from, to) => {
  try {
    const result = await pool.query(
      `SELECT 
          userlog.*, 
          account.* ,
          userlog.date_created AS LOG_DATE_CREATED
       FROM 
          userlog
       INNER JOIN 
          account USING (acc_id)
       WHERE 
          USERLOG.DATE_CREATED >= $1 AND USERLOG.DATE_CREATED <= $2
       ORDER BY 
          USERLOG.DATE_CREATED DESC`,
      [from, to]
    );

    return result.rows;
  } catch (e) {
    console.log("Database Error: ", e);
    return null;
  }
};

//Service Function to get all top items
const getTopItem = async () => {
  try {
    const query = await pool.query(
      `SELECT 
          item.item_id, 
          item.item_name, 
          item.date_created,
      COUNT(history.item_id) AS unit_sold
        FROM 
            history
        LEFT JOIN 
            item USING (item_id) 
        LEFT JOIN 
            account USING (acc_id)
			  WHERE 
    		    history.item_id IS NOT NULL
				AND his_type = 'I'
        GROUP BY 
            item.item_id, item.item_name
        ORDER BY 
            unit_sold DESC
      LIMIT 5;
    `
    );

    return query.rows;
  } catch (error) {
    console.error("Database Error", error);
    return [];
  }
};

//Service function to get all top offers
const getTopOffers = async () => {
  try {
    const query = await pool.query(
      `SELECT 
    offer.ofr_id, 
    offer.ofr_name AS item_name,
    offer.date_created,
    COUNT(history.ofr_id) AS unit_sold
FROM 
    history
LEFT JOIN 
    offer USING (ofr_id) 
LEFT JOIN 
    account USING (acc_id)
WHERE 
    offer.ofr_id IS NOT NULL
	AND his_type = 'O'
GROUP BY 
    offer.ofr_id, offer.ofr_name
ORDER BY 
    unit_sold DESC
LIMIT 5;
    `
    );

    return query.rows;
  } catch (error) {
    console.error("Database Error", error);
    return [];
  }
};

//Service Function to get all top items for sales and revenu chart
const getTopItemByYear = async (year) => {
  try {
    const query = await pool.query(
      `SELECT 
    item.item_id, 
    item.item_name, 
    item.date_created,
    COUNT(history.item_id) AS unit_sold
FROM 
    history
LEFT JOIN 
    item USING (item_id) 
LEFT JOIN 
    account USING (acc_id)
WHERE 
    history.item_id IS NOT NULL
    AND his_type = 'I'
    AND EXTRACT(YEAR FROM item.date_created) = $1
GROUP BY 
    item.item_id, item.item_name
ORDER BY 
    unit_sold DESC
    `,
      [year]
    );

    return query.rows;
  } catch (error) {
    console.error("Database Error", error);
    return [];
  }
};

//Service function to get all top offers for sales and revenue chart
const getTopOffersByYear = async (year) => {
  try {
    const query = await pool.query(
      `SELECT 
    offer.ofr_id, 
    offer.ofr_name AS item_name,
    offer.date_created,
    COUNT(history.ofr_id) AS unit_sold
FROM 
    history
LEFT JOIN 
    offer USING (ofr_id) 
LEFT JOIN 
    account USING (acc_id)
WHERE 
    offer.ofr_id IS NOT NULL
    AND his_type = 'O'
    AND EXTRACT(YEAR FROM offer.date_created) = $1
GROUP BY 
    offer.ofr_id, offer.ofr_name
ORDER BY 
    unit_sold DESC;`,
      [year]
    );

    return query.rows;
  } catch (error) {
    console.error("Database Error", error);
    return [];
  }
};

//Service function to get the total sales
const getSales = async () => {
  try {
    const query = await pool.query(
      `WITH months AS (
    SELECT generate_series(1, EXTRACT(MONTH FROM CURRENT_DATE)) AS month
)
SELECT 
    ARRAY(
        SELECT COALESCE(COUNT(h.HIS_ID), 0)
        FROM months m
        LEFT JOIN HISTORY h ON EXTRACT(MONTH FROM h.DATE_CREATED) = m.month
        AND h.DATE_CREATED >= DATE_TRUNC('year', CURRENT_DATE)
        GROUP BY m.month
        ORDER BY m.month
    ) AS sales_per_month;
`
    );

    return query.rows;
  } catch (error) {
    console.error("Database Error", error);
    return [];
  }
};

//Service function to get the total revenue
const getRevenue = async () => {
  try {
    const query = await pool.query(
      `WITH AllMonths AS (
        SELECT generate_series(1, 12) AS month
      ),
      MonthlyOfferSums AS (
        SELECT
            DATE_PART('month', h.DATE_CREATED) AS month,
            SUM(h.HIS_FEE) AS total_offer_price
        FROM
            HISTORY h
        JOIN OFFER o ON h.OFR_ID = o.OFR_ID
        WHERE
            DATE_PART('year', h.DATE_CREATED) = DATE_PART('year', CURRENT_DATE)
            AND h.DATE_CREATED <= CURRENT_DATE
        GROUP BY
            DATE_PART('month', h.DATE_CREATED)
      )
      SELECT
        ARRAY_AGG(COALESCE(mos.total_offer_price::text, '0') ORDER BY am.month) AS monthly_totals
      FROM
        AllMonths am
      LEFT JOIN
        MonthlyOfferSums mos ON am.month = mos.month
      WHERE
        am.month <= DATE_PART('month', CURRENT_DATE);
      `
    );

    return query.rows;
  } catch (error) {
    console.error("Database Error", error);
    return [];
  }
};

//Service route for getting Feedback ID
const getFeedbackID = async (id) => {
  try {
    const result = await pool.query(
      `SELECT 
          feedback.*, 
          account.*, 
          feedback.date_created AS fdbk_date_created
      FROM 
          feedback
      INNER JOIN 
          account USING (acc_id)
      WHERE
          fdbk_id = $1`,
      [id]
    );
    return result.rows;
  } catch (e) {
    console.log("Database Error: ", e);
    return null;
  }
};

//Service function to get the total sales
const getSalesSearch = async (year) => {
  try {
    const query = await pool.query(
      `WITH months AS (
    SELECT 
        generate_series(
            1, 
            CASE 
                WHEN $1 = EXTRACT(YEAR FROM CURRENT_DATE) THEN EXTRACT(MONTH FROM CURRENT_DATE) 
                ELSE 12 
            END
        ) AS month
)
SELECT 
    ARRAY(
        SELECT COALESCE(COUNT(h.HIS_ID), 0)
        FROM months m
        LEFT JOIN HISTORY h 
            ON EXTRACT(MONTH FROM h.DATE_CREATED) = m.month
            AND EXTRACT(YEAR FROM h.DATE_CREATED) = $1
        GROUP BY m.month
        ORDER BY m.month
    ) AS sales_per_month;`,
      [year]
    );

    return query.rows[0].sales_per_month;
  } catch (error) {
    console.error("Database Error", error);
    return [];
  }
};

//Service function to get the total revenue
const getRevenueSearch = async (year) => {
  try {
    year = parseInt(year);
    const query = await pool.query(
      `WITH AllMonths AS (
    SELECT generate_series(1, 12) AS month
),
MonthlyOfferSums AS (
    SELECT
        DATE_PART('month', h.DATE_CREATED) AS month,
        SUM(o.OFR_PRICE) AS total_offer_price
    FROM
        HISTORY h
    JOIN OFFER o ON h.OFR_ID = o.OFR_ID
    WHERE
        DATE_PART('year', h.DATE_CREATED)::INTEGER = $1
        AND h.DATE_CREATED <= MAKE_DATE($1, 12, 31)
    GROUP BY
        DATE_PART('month', h.DATE_CREATED)
)
SELECT
    ARRAY_AGG(COALESCE(mos.total_offer_price, 0) ORDER BY am.month) AS monthly_totals
FROM
    AllMonths am
LEFT JOIN
    MonthlyOfferSums mos ON am.month = mos.month
WHERE
    am.month <= DATE_PART('month', CURRENT_DATE)
    OR $1 < DATE_PART('year', CURRENT_DATE);`,
      [year]
    );

    return query.rows[0].monthly_totals;
  } catch (error) {
    console.error("Database Error", error);
    return [];
  }
};

//Service route for getting Feedback Type
const getFeedbackType = async (type) => {
  try {
    const result = await pool.query(
      `SELECT 
          feedback.*, 
          account.* , 
          feedback.date_created AS fdbk_date_created
      FROM 
          feedback
      INNER JOIN 
          account USING (acc_id)
      WHERE
          fdbk_type = $1;`,
      [type]
    );

    return result.rows;
  } catch (e) {
    console.log("Database Error: ", e);
    return null;
  }
};

module.exports = {
  getFeedback,
  getUserlog,
  getTopItem,
  getTopOffers,
  getSales,
  getRevenue,
  getFeedbackID,
  getSalesSearch,
  getRevenueSearch,
  getFeedbackType,
  getTopItemByYear,
  getTopOffersByYear,
  getUserlogDate,
};
