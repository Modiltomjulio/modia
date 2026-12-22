

const fs = require("fs");
const path = require("path");
const { spawn } = require("child_process");

const AUDIO_CONFIG = {
  enabled: true,
  language: "en",
  maxFileSize: 10 * 1024 * 1024,
  timeout: 60000
};

async function transcribeAudio(filePath) {
  if (!AUDIO_CONFIG.enabled) {
    throw new Error("Audio transcription is disabled.");
  }

  if (!filePath || typeof filePath !== "string") {
    throw new Error("Invalid audio file path.");
  }

  if (!fs.existsSync(filePath)) {
    throw new Error("Audio file not found.");
  }

  const stats = fs.statSync(filePath);

  if (!stats.isFile()) {
    throw new Error("Invalid audio file.");
  }

  if (stats.size > AUDIO_CONFIG.maxFileSize) {
    throw new Error("Audio file is too large.");
  }

  if (stats.size === 0) {
    throw new Error("Audio file is empty.");
  }

  const whisperPath = process.env.WHISPER_PATH ||
    path.resolve("./whisper/whisper-cli");

  const modelPath = process.env.WHISPER_MODEL ||
    path.resolve("./whisper/models/ggml-base.en.bin");

  if (!fs.existsSync(modelPath)) {
    throw new Error("Whisper model not found.");
  }

  const outputPath = filePath + "-result";
  const transcriptFile = outputPath + ".txt";

  return new Promise((resolve, reject) => {
    let child;
    let errorOutput = "";
    let settled = false;

    const cleanup = () => {
      try {
        if (fs.existsSync(transcriptFile)) {
          fs.unlinkSync(transcriptFile);
        }
      } catch (error) {
        console.error("Temporary file cleanup failed.");
      }
    };

    const finish = (error, transcript) => {
      if (settled) return;
      settled = true;

      clearTimeout(timer);
      cleanup();

      if (error) {
        reject(error);
      } else {
        resolve(transcript);
      }
    };

    const timer = setTimeout(() => {
      if (child && !child.killed) {
        child.kill();
      }

      finish(new Error("Audio processing timeout."));
    }, AUDIO_CONFIG.timeout);

    try {
      child = spawn(whisperPath, [
        "-m", modelPath,
        "-f", filePath,
        "-l", AUDIO_CONFIG.language,
        "-otxt",
        "-of", outputPath
      ]);

      child.stderr.on("data", data => {
        errorOutput += data.toString();
      });

      child.on("error", error => {
        finish(error);
      });

      child.on("close", code => {
        if (code !== 0 || !fs.existsSync(transcriptFile)) {
          return finish(
            new Error(errorOutput || "Transcription failed.")
          );
        }

        try {
          const transcript = fs.readFileSync(
            transcriptFile,
            "utf8"
          ).trim();

          if (!transcript) {
            return finish(new Error("No speech detected."));
          }

          finish(null, transcript);
        } catch (error) {
          finish(error);
        }
      });

    } catch (error) {
      finish(error);
    }
  });
}

module.exports = {
  transcribeAudio,
  AUDIO_CONFIG
};
