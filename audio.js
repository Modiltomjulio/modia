
const fs = require("fs");
const path = require("path");
const { spawn } = require("child_process");

const AUDIO_CONFIG = {
  enabled: true,
  language: "en",
  maxFileSize: 10 * 1024 * 1024,
  timeout: 60000
};

// Transcrição de áudio com Whisper.cpp
async function transcribeAudio(filePath) {
  return new Promise((resolve, reject) => {
    if (!fs.existsSync(filePath)) {
      return reject(new Error("Audio file not found."));
    }

    const whisperPath =
      process.env.WHISPER_PATH || "./whisper-cli";

    const modelPath =
      process.env.WHISPER_MODEL || "./models/ggml-base.en.bin";

    const outputPath = filePath + "-result";

    const process = spawn(whisperPath, [
      "-m", modelPath,
      "-f", filePath,
      "-l", AUDIO_CONFIG.language,
      "-otxt",
      "-of", outputPath
    ]);

    let errorOutput = "";

    const timer = setTimeout(() => {
      process.kill();
      reject(new Error("Audio processing timeout."));
    }, AUDIO_CONFIG.timeout);

    process.stderr.on("data", data => {
      errorOutput += data.toString();
    });

    process.on("error", error => {
      clearTimeout(timer);
      reject(error);
    });

    process.on("close", code => {
      clearTimeout(timer);

      const transcriptFile = outputPath + ".txt";

      if (code !== 0 || !fs.existsSync(transcriptFile)) {
        return reject(
          new Error(errorOutput || "Transcription failed.")
        );
      }

      const transcript = fs.readFileSync(
        transcriptFile,
        "utf8"
      ).trim();

      resolve(transcript);
    });
  });
}

module.exports = {
  transcribeAudio,
  AUDIO_CONFIG
};
