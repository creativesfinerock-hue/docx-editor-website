import express from "express";
import multer from "multer";
import fs from "fs";
import { processDocxFile } from "./processor.js";

const app = express();
const upload = multer({ dest: "uploads/" });

app.use(express.static("public"));

app.post("/upload", upload.single("docx"), (req, res) => {
  try {
    const fileData = fs.readFileSync(req.file.path);
    const base64 = fileData.toString("base64");

    const editedBase64 = processDocxFile(base64);
    const editedBuffer = Buffer.from(editedBase64, "base64");

    res.setHeader(
      "Content-Disposition",
      "attachment; filename=edited.docx"
    );
    res.send(editedBuffer);

    fs.unlinkSync(req.file.path);
  } catch (err) {
    res.status(500).send("Error processing DOCX file");
  }
});

app.listen(3000, () => {
  console.log("Server running at http://localhost:3000");
});
app.use(express.static("public"));
