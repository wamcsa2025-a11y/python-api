import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { exec } from "child_process";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
const PYTHON_COMMAND = process.env.PYTHON_COMMAND || "python";

app.use(cors());
app.use(express.json());

// دالة فحص أمان الكود
function isSafe(code) {
  const blacklist = [
    "import",
    "os",
    "system",
    "subprocess",
    "open(",
    "exec(",
    "eval(",
    "__",
    "while True",
    "for(;;)"
  ];

  return !blacklist.some((word) => code.includes(word));
}

app.get("/", (req, res) => {
  res.json({ status: "OK", message: "Python API is running" });
});

app.post("/run-python", (req, res) => {
  const code = req.body.code;

  if (!code || typeof code !== "string") {
    return res.status(400).json({
      output: "",
      error: "الرجاء إرسال كود صحيح."
    });
  }

  if (!isSafe(code)) {
    return res.json({
      output: "",
      error: "⚠️ الكود يحتوي أوامر غير مسموح بها."
    });
  }

  const safeCode = code.replace(/"/g, '\\"');

  const command = `${PYTHON_COMMAND} -c "${safeCode}"`;

  exec(
    command,
    { timeout: 5000 },
    (error, stdout, stderr) => {
      if (error) {
        return res.json({
          output: stdout || "",
          error: stderr || error.message
        });
      }

      res.json({
        output: stdout,
        error: stderr || ""
      });
    }
  );
});

app.listen(PORT, () => {
  console.log(`Python API running on port ${PORT}`);
});
