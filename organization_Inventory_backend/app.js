const express = require("express");
const cookieParser = require("cookie-parser");
const app = express();
const cors = require("cors");

const path = require('path');
const { requireLogin } = require("./tenant/gate");
const { oneSeat } = require("./tenant/seats");
const fs = require('fs');

app.use(
  cors({
    credentials: true,
    origin: [
      "http://localhost:8000",
      "http://localhost:3000",
      "http://localhost:3001",
      "http://127.0.0.1:5500",
      "http://localhost:54901",
    ],
  })
);

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use(cookieParser());
app.get('/api/health', (req, res) => res.json({ ok: true }));
// Every other API and uploaded file needs a login
app.use(requireLogin);
app.post(['/api/v1/users/create', '/api/v1/admin/register_manager'], oneSeat);
//Import all routes
const auth = require("./routes/auth");
const home = require("./routes/home");
const upload = require("./routes/uploadRoute");


const customFieldRoutes = require("./routes/customFieldRoutes");
const itemRoutes = require("./routes/itemRoutes");


const dynamicRoutes = require('./routes/dynamicRoutes');
const dynamicPartRoutes = require('./routes/dynamicPartRoutes');
const organizationRoutes = require('./routes/organizationRoutes');
const userRoutes = require('./routes/userRoutes');

const bomRoutes = require("./routes/bomRoutes");
const stockRoutes = require("./routes/stockRoutes");

const productionRoutes = require("./routes/productionRoutes");

const vendorRoutes = require("./routes/vendorRoutes");
const customerRoutes = require("./routes/customerRoutes");

const enquiryRoutes = require("./routes/enquiryRoutes");

// const path = require("path");

//Setting Up Config File
if (process.env.NODE_ENV !== "production")
  require("dotenv").config({ path: "backend/config/config.env" });


app.use("/api/v1", auth);
app.use("/api/v1", home);
app.use("/api/v1", upload);
app.use('/api/v1/dynamic', dynamicRoutes);
app.use('/api/v1/dynamicpart', dynamicPartRoutes);
app.use('/api/v1/users', userRoutes);


// Dynamic system
app.use("/api/v1/custom-fields", customFieldRoutes);
app.use("/api/v1/items", itemRoutes);

app.use('/api/v1/bom', bomRoutes);
app.use('/api/v1/stock', stockRoutes);

app.use(
  "/api/v1/vendors",
  vendorRoutes
);

app.use(
  "/api/v1/customers",
  customerRoutes
);

app.use("/api/v1/enquiries", enquiryRoutes);

app.use('/api/v1/production', productionRoutes);


app.use('/api/organizations', organizationRoutes);



// Serve static files from the uploads directory
// app.use('/uploads', express.static(path.join(__basedir, '/uploads')));
app.use('/uploads', express.static(path.join(__dirname, '/uploads')));
app.use('/api/v1/uploads', express.static(path.join(__dirname, '/uploads')));

app.get('/test-backend', (req, res) => {
  console.log("Test backend")
  res.send('Hello from backend!');
});

app.use(function (req, res, next) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, DELETE");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Access-Control-Allow-Credentials", "true");
  res.setHeader( "Access-Control-Allow-Methods", "PUT, POST, GET, DELETE, PATCH, OPTIONS" );
  next();
});
// The built dashboard (see Dockerfile)
const webRoot = path.join(__dirname, "public");
app.use(express.static(webRoot));
app.get(/^(?!\/(api|uploads)(\/|$)).*/, (req, res, next) =>
  res.sendFile(path.join(webRoot, "index.html"), (err) => err && next()));

module.exports = app;
