import express from "express";
import multer from "multer";
import cors from "cors";
import path from "path";
import fs from "fs";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";

const app = express();
const PORT = 5050;

const PROJECT_ROOT = "/var/www/podcast-visualizer";
const PUBLIC_DIR = path.join(PROJECT_ROOT, "public");
const OUTPUT_DIR = path.join(PROJECT_ROOT, "app", "renders");
const ENTRY_POINT = path.join(PROJECT_ROOT, "src", "index.ts");

fs.mkdirSync(OUTPUT_DIR, { recursive: true });
fs.mkdirSync(PUBLIC_DIR, { recursive: true });

app.use(cors());
app.use(express.static("public_app"));
app.use("/renders", express.static(OUTPUT_DIR));

const upload = multer({ dest: PUBLIC_DIR });

const jobs = {};

app.post("/api/upload", upload.single("audio"), (req, res) => {
  const finalName = `audio-${Date.now()}.mp3`;
  const finalPath = path.join(PUBLIC_DIR, finalName);
  fs.renameSync(req.file.path, finalPath);
  res.json({ audioFileName: finalName });
});

app.get("/api/render", async (req, res) => {
  const audioFileName = req.query.audioFileName;
  const compositionId = req.query.mobile === "1" ? "PodcastVisualizerMobile" : "PodcastVisualizer";
  const jobId = Date.now().toString();
  jobs[jobId] = { progress: 0, status: "bundling" };
  res.json({ jobId });

  try {
    const bundleLocation = await bundle({ entryPoint: ENTRY_POINT });
    const composition = await selectComposition({
      serveUrl: bundleLocation,
      id: compositionId,
      inputProps: { audioFileName },
    });

    jobs[jobId].status = "rendering";
    const outputLocation = path.join(OUTPUT_DIR, `${jobId}.mp4`);

    await renderMedia({
      composition,
      serveUrl: bundleLocation,
      codec: "h264",
      outputLocation,
      inputProps: { audioFileName },
      onProgress: ({ progress }) => {
        jobs[jobId].progress = Math.round(progress * 100);
      },
    });

    jobs[jobId].status = "done";
    jobs[jobId].url = `/renders/${jobId}.mp4`;
  } catch (err) {
    jobs[jobId].status = "error";
    jobs[jobId].error = err.message;
    console.error(err);
  }
});

app.get("/api/progress/:jobId", (req, res) => {
  const job = jobs[req.params.jobId];
  if (!job) return res.status(404).json({ error: "not found" });
  res.json(job);
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
