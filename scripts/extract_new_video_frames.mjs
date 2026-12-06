import puppeteer from 'puppeteer-core';
import http from 'http';
import fs from 'fs';
import path from 'path';

const videoPath = path.resolve('qa/new_video.mp4');
const outDir = path.resolve('qa/new_video_frames');
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

// Create a simple local server to serve the video to Chrome
const server = http.createServer((req, res) => {
  if (req.url === '/video.mp4') {
    const stat = fs.statSync(videoPath);
    const range = req.headers.range;
    if (range) {
      const parts = range.replace(/bytes=/, "").split("-");
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : stat.size - 1;
      const chunksize = (end - start) + 1;
      const file = fs.createReadStream(videoPath, { start, end });
      res.writeHead(206, {
        'Content-Range': `bytes ${start}-${end}/${stat.size}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': chunksize,
        'Content-Type': 'video/mp4',
      });
      file.pipe(res);
    } else {
      res.writeHead(200, {
        'Content-Length': stat.size,
        'Content-Type': 'video/mp4',
      });
      fs.createReadStream(videoPath).pipe(res);
    }
  } else {
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(`
      <!DOCTYPE html>
      <html>
        <body style="margin:0;background:#000;display:flex;justify-content:center;align-items:center;">
          <video id="vid" src="/video.mp4" controls width="576" height="1280" style="object-fit:contain;"></video>
        </body>
      </html>
    `);
  }
});

server.listen(4205, async () => {
  console.log('Video server running on http://localhost:4205');

  const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 600, height: 1300 });
  await page.goto('http://localhost:4205', { waitUntil: 'load' });

  // Timestamps to extract based on user prompt:
  // 0:04, 0:05, 0:09, 0:12, 0:13, 0:16, 0:34, 0:36, 0:44, 0:47, 0:58, 1:00, 1:04, 1:08, 1:12
  const timestamps = [4, 5, 9, 12, 13, 16, 34, 36, 44, 47, 58, 60, 64, 68, 72];

  for (const t of timestamps) {
    await page.evaluate((time) => {
      const v = document.getElementById('vid');
      return new Promise(resolve => {
        v.currentTime = time;
        v.onseeked = () => resolve();
      });
    }, t);
    await new Promise(r => setTimeout(r, 250));

    const filename = `frame_t${t}s.png`;
    const videoEl = await page.$('#vid');
    if (videoEl) {
      await videoEl.screenshot({ path: path.join(outDir, filename) });
      console.log(`Saved ${filename} at ${t}s`);
    }
  }

  await browser.close();
  server.close();
  console.log('Frame extraction complete.');
});
