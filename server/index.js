require("dotenv").config();
const express = require("express");
const cors = require("cors");
const http = require("http");
const WebSocket = require("ws");
const pool = require("./src/database");
const { v4: uuidv4 } = require("uuid");
const query_template = require("./src/helper/query_template");

const app = express();
app.use(cors());
app.use(express.json());

// ROUTES
const auth = require("./src/routes/auth");
const profile = require("./src/routes/profile");
const game = require("./src/routes/game");
const notification = require("./src/routes/notification");
const item = require("./src/routes/item");
const offer = require("./src/routes/offer");
const account = require("./src/routes/account");
const transaction = require("./src/routes/transaction");
const reports = require("./src/routes/reports");

app.use("/auth", auth);
app.use("/profile", profile);
app.use("/game", game);
app.use("/notification", notification);
app.use("/item", item);
app.use("/offer", offer);
app.use("/account", account);
app.use("/transaction", transaction);
app.use("/reports", reports);

app.get("/query", (req, res) => {
  return res.send(query_template());
});

app.post("/execute-query", async (req, res) => {
  const { query } = req.body;

  try {
    const result = await pool.query(query);
    return res.json({
      msg: "Query executed successfully!",
      result: result.rows,
    });
  } catch (e) {
    return res.json("Query unsuccessful " + e);
  }
});

// Create an HTTP server instance
const server = http.createServer(app);

// Initialize WebSocket server instance
const wss = new WebSocket.Server({ server });

// WebSocket logic for tracking active players
wss.on("connection", (ws) => {
  ws.playerID = uuidv4();
  console.log("A player connected");

  // When a message is received from a client
  ws.on("message", (data) => {
    console.log(`Data: ${data}`);

    // Handle message and update user's active status here
  });

  // When the client disconnects
  ws.on("close", () => {
    console.log("A player disconnected");
    // Handle player disconnection
  });

  // Optionally, send a welcome message to the connected client
  ws.send("Welcome! You are connected to the WebSocket server.");
});

// Start the server
server.listen(process.env.PORT, () => {
  console.log(`Listening @ port ${process.env.PORT}`);
});
