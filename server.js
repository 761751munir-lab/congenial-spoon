const express = require('express');
const cors = require('cors');
const { exec } = require('child_process');
const path = require('path');
const fs = require('fs');

const app = express();
app.use(cors());

// 1. INFO ROUTE
app.get('/info', (req, res) => {
  const url = req.query.url;
  if (!url) return res.status(400).json({ error: 'URL required' });

  const cmd = `yt-dlp --js-runtimes deno --remote-components ejs:github --dump-json "${url}"`;

  exec(cmd, { maxBuffer: 1024 * 1024 * 10 }, (err, stdout, stderr) => {
    if (err) {
      console.error('INFO ERR:', stderr);
      return res.status(500).json({ error: 'Video info nahi mili. Link check karo.' });
    }
    try {
      const data = JSON.parse(stdout);
      res.json({
        title: data.title || 'Video',
        duration: data.duration || 0,
        quality: data.height ? data.height + 'p' : 'best'
      });
    } catch (e) {
      res.status(500).json({ error: 'Parse error' });
    }
  });
});

// 2. DOWNLOAD ROUTE
app.get('/download', (req, res) => {
  const url = req.query.url;
  if (!url) return res.status(400).send('URL required');

  const outFile = path.join(__dirname, 'download_' + Date.now() + '.mp4');

  // Deno + remote solver script ke saath best single MP4 format
  const cmd = `yt-dlp --js-runtimes deno --remote-components ejs:github -f "best[ext=mp4]/best" --no-playlist -o "${outFile}" "${url}"`;

  console.log('⏳ Downloading...');
  exec(cmd, { maxBuffer: 1024 * 1024 * 500 }, (err, stdout, stderr) => {
    if (err) {
      console.error('DOWNLOAD ERR:', stderr);
      if (fs.existsSync(outFile)) fs.unlinkSync(outFile);
      return res.status(500).send('Download failed. Terminal dekho.');
    }

    console.log('✅ Download complete:', outFile);

    res.download(outFile, 'video.mp4', (downloadErr) => {
      if (fs.existsSync(outFile)) fs.unlinkSync(outFile);
      if (downloadErr) console.error('Send error:', downloadErr);
    });
  });
});

// 3. STATIC FILES + HOME
app.use(express.static(__dirname));
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// 4. START SERVER
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`✅ Server chal raha hai: http://localhost:${PORT}`);
});