require("dotenv").config();
if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET is required");
process.env.JWT_EXPIRES_TIME ||= "7d";
const app = require("./app");
// const dotenv = require('dotenv')
//for database
const connectDatabase = require("./config/database");
const http = require("http");
var cors = require('cors');
app.use(cors())

//Handle Uncaught Exception

// console.log(a);  ## For Handling this type of uncaught exception

process.on("uncaughtException", (error) => {
  // console.log(`ERROR : ${err.message}`);
  console.log(`ERROR : ${error.stack}`);
});

//Setting Up Config File
if (process.env.NODE_ENV !== "production")
  require("dotenv").config({ path: "backend/config/config.env" });

//Connecting Database
connectDatabase();
require("./tenant/inventoryTenant")().catch((e) => { console.log("Tenant sync:", e.message); process.exit(1); });
let servers = http.Server(app);

// app.get('/', (req, res) => {
//   res.send('Hello from backend!');
// });

const server = servers.listen(process.env.PORT || 5001, () => {
  console.log(
    `Server started on PORT: ${process.env.PORT} in ${process.env.NODE_ENV} mode.`
  );

  //Handle Unhandled Promise Rejection

  process.on("unhandledRejection", (err) => {
    console.log(`ERROR : ${err.message}`);
  });
});
