require("dotenv").config();
const jwt = require("jsonwebtoken");
const pool = require("../database");

// Middleware for authenticating access token and handling refresh token
async function authenticate(req, res, next) {
  const accessToken = req.header("x-auth-token");
  const refreshToken = req.header("x-refresh-token");
  const jwtExp = process.env.JWT_EXP;

  if (!accessToken) {
    return res
      .status(401)
      .json({ message: "No access token, authorization denied" });
  }
  if (!refreshToken) {
    return res
      .status(401)
      .json({ message: "No refresh token, authorization denied" });
  }

  try {
    // Verify the access token
    const decoded = jwt.verify(accessToken, process.env.JWT_TOKEN_SECRET);
    req.user = decoded; // Attach user info to request
    const account = await isAccountExisting(refreshDecoded.email);
    if (!account) {
      return res.status(401).json({ message: "Account does not exist" });
    }

    // Send user information in the response
    req.query.token = accessToken;
    req.id = account.acc_id;
    req.email = account.acc_email;
    req.username = account.acc_username;
    req.password = account.acc_password;
    req.profile = account.acc_profile;
    req.enabled = account.acc_enabled;
    req.balance = account.acc_balance;
    req.gold = account.acc_gold;
    req.role = account.acc_type;
    req.dateCreated = account.date_created;
    return next(); // Proceed to the requested route
  } catch (err) {
    // Access token is invalid, check for refresh token
    try {
      // Verify the refresh token
      const refreshDecoded = jwt.verify(
        refreshToken,
        process.env.JWT_REFRESH_SECRET
      );

      // Check if refresh token exists in the database
      if (await isRefreshTokenExisting(refreshToken)) {
        const account = await isAccountExisting(refreshDecoded.email);
        if (!account) {
          return res.status(401).json({ message: "Account does not exist" });
        }

        // Generate a new access token
        const newAccessToken = jwt.sign(
          {
            id: account.acc_id,
            email: account.acc_email,
            username: account.acc_username,
            role: account.acc_type,
          },
          process.env.JWT_TOKEN_SECRET,
          { expiresIn: jwtExp } // Adjust expiration as needed
        );

        // Send user information in the response
        req.query.token = newAccessToken;
        req.id = account.acc_id;
        req.email = account.acc_email;
        req.username = account.acc_username;
        req.password = account.acc_password;
        req.profile = account.acc_profile;
        req.enabled = account.acc_enabled;
        req.balance = account.acc_balance;
        req.progress = account.acc_progress;
        req.gold = account.acc_gold;
        req.role = account.acc_type;
        req.dateCreated = account.date_created;
        return next(); // Proceed to the requested route
      } else {
        return res.status(401).json({ message: "Invalid refresh token" });
      }
    } catch (error) {
      return res.status(401).json({ message: "Access token is not valid" });
    }
  }
}

// Helper function to check if the refresh token exists in the database
const isRefreshTokenExisting = async (refreshToken) => {
  try {
    const result = await pool.query(
      "SELECT * FROM account WHERE acc_refresh_token = $1",
      [refreshToken]
    );
    return result.rowCount > 0;
  } catch (e) {
    console.error("Database Error:", e);
    return false;
  }
};

// Helper function to check if the account exists
const isAccountExisting = async (email) => {
  try {
    const query = "SELECT * FROM account WHERE acc_email = $1";
    const result = await pool.query(query, [email]);
    return result.rowCount > 0 ? result.rows[0] : false;
  } catch (e) {
    console.error("Database Error:", e);
    return false;
  }
};

module.exports = authenticate;
