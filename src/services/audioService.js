const axios = require('axios');
const fs = require('fs');
const path = require('path');

class AudioService {
  static async downloadAudio(audioUrl, retries = 3) {
    let lastError = null;

    for (let attempt = 1; attempt <= retries; attempt++) {
      try {
        if (!audioUrl || !audioUrl.startsWith('http')) {
          throw new Error('Invalid audio URL format');
        }

        console.log(`[Download] Downloading audio from: ${audioUrl} (attempt ${attempt})`);

        const response = await axios({
          method: 'GET',
          url: audioUrl,
          responseType: 'stream',
          timeout: 30000,
          maxContentLength: 100 * 1024 * 1024,
        });

        const samplesDir = path.join(__dirname, '../../audio-samples');
        if (!fs.existsSync(samplesDir)) {
          fs.mkdirSync(samplesDir, { recursive: true });
        }

        const urlHash = Buffer.from(audioUrl).toString('base64').replace(/[/+=]/g, '').substring(0, 20);
        const timestamp = Date.now();
        const fileExtension = this.getFileExtension(audioUrl);
        const sampleFileName = `sample_${urlHash}_${timestamp}${fileExtension}`;
        const samplePath = path.join(samplesDir, sampleFileName);

        const sampleSize = 1024 * 1024;
        let bytesWritten = 0;
        const writeStream = fs.createWriteStream(samplePath);
        let isComplete = false;

        return new Promise((resolve, reject) => {
          response.data.on('data', (chunk) => {
            if (bytesWritten < sampleSize && !isComplete) {
              const remaining = sampleSize - bytesWritten;
              const chunkToWrite = chunk.slice(0, remaining);
              
              if (!writeStream.write(chunkToWrite)) {
                writeStream.once('drain', () => {});
              }
              
              bytesWritten += chunkToWrite.length;
              
              if (bytesWritten >= sampleSize) {
                isComplete = true;
                response.data.destroy();
                writeStream.end();
                console.log(`[Download] Audio sample stored: ${sampleFileName} (${bytesWritten} bytes)`);
                resolve({
                  success: true,
                  samplePath: samplePath,
                  sampleSize: bytesWritten,
                  audioUrl: audioUrl,
                  contentType: response.headers['content-type'] || 'audio/mpeg'
                });
              }
            }
          });

          response.data.on('end', () => {
            if (!isComplete) {
              writeStream.end();
              console.log(`[Download] Audio sample stored: ${sampleFileName} (${bytesWritten} bytes)`);
              resolve({
                success: true,
                samplePath: samplePath,
                sampleSize: bytesWritten,
                audioUrl: audioUrl,
                contentType: response.headers['content-type'] || 'audio/mpeg'
              });
            }
          });

          response.data.on('error', (error) => {
            if (!isComplete) {
              writeStream.destroy();
              try {
                if (fs.existsSync(samplePath)) {
                  fs.unlinkSync(samplePath);
                }
              } catch (e) {}
              reject(error);
            }
          });

          writeStream.on('error', (error) => {
            if (!isComplete) {
              try {
                if (fs.existsSync(samplePath)) {
                  fs.unlinkSync(samplePath);
                }
              } catch (e) {}
              reject(error);
            }
          });
        });

      } catch (error) {
        lastError = error;
        console.error(`Download attempt ${attempt} failed:`, error.message);

        if (attempt < retries) {
          const delay = Math.pow(2, attempt) * 1000;
          console.log(`Retrying in ${delay}ms...`);
          await new Promise((resolve) => setTimeout(resolve, delay));
        }
      }
    }

    throw new Error(`Failed to download audio after ${retries} attempts: ${lastError?.message}`);
  }

  static getFileExtension(url) {
    try {
      const urlPath = new URL(url).pathname;
      const ext = path.extname(urlPath);
      return ext || '.mp3';
    } catch {
      return '.mp3';
    }
  }
}

module.exports = { AudioService };
