
#!/usr/bin/env bash
set -e

echo "Preparing Whisper.cpp..."

# Download Whisper.cpp
git clone --depth 1 https://github.com/ggml-org/whisper.cpp.git whisper-source

cd whisper-source

# Compile Whisper.cpp
cmake -B build \
  -DCMAKE_BUILD_TYPE=Release \
  -DWHISPER_BUILD_TESTS=OFF

cmake --build build --config Release --parallel 2

cd ..

# Prepare installation directory
mkdir -p whisper/models

# Install executable
cp whisper-source/build/bin/whisper-cli whisper/whisper-cli

# Download English model
bash whisper-source/models/download-ggml-model.sh tiny.en whisper/models

echo "Whisper.cpp installation completed."
