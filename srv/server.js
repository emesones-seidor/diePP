const cds = require("@sap/cds");
const express = require("express");

cds.on("bootstrap", (app) => {
  // Increase json body parser limit to 5 MB (or suitable size)
  app.use(express.json({ limit: "5mb" }));
});
