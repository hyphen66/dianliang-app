/* ===========================================================
 * routes/tts.js — TTS 接口
 *   POST /api/tts/synthesize
 *     body: { text, lang?, voice?, rate?, pitch? }
 *     返回: audio/mpeg
 *   GET  /api/tts/voices
 *     返回: 可用语音列表
 * =========================================================== */
const express = require('express');
const router = express.Router();
const TtsService = require('../services/ttsService');

// 语音列表
router.get('/voices', (req, res) => {
  res.json({ voices: TtsService.listVoices() });
});

// 合成语音
router.post('/synthesize', async (req, res) => {
  try {
    const { text, lang, voice, rate, pitch, volume } = req.body || {};

    if (!text || typeof text !== 'string') {
      return res.status(400).json({ error: '缺少 text 参数' });
    }
    if (text.length > 3000) {
      return res.status(400).json({ error: '文本过长（上限 3000 字符）' });
    }

    const opts = {};
    if (lang) opts.lang = lang;
    if (voice) opts.voice = voice;
    if (rate != null) opts.rate = rate;
    if (pitch != null) opts.pitch = pitch;
    if (volume != null) opts.volume = volume;

    const { buffer, cached } = await TtsService.synthesize(text, opts);

    res.set({
      'Content-Type': 'audio/mpeg',
      'Content-Length': buffer.length,
      'Cache-Control': 'public, max-age=86400',
      'X-Cache': cached ? 'HIT' : 'MISS',
    });
    res.send(buffer);
  } catch (err) {
    console.error('[TTS] synthesize error:', err.message);
    res.status(500).json({ error: '语音合成失败', message: err.message });
  }
});

// GET 方式（便于 <audio src> 直接使用）
router.get('/speak', async (req, res) => {
  try {
    const { text, lang, voice, rate, pitch } = req.query;
    if (!text) return res.status(400).json({ error: '缺少 text 参数' });

    const opts = {};
    if (lang) opts.lang = lang;
    if (voice) opts.voice = voice;
    if (rate != null) opts.rate = parseFloat(rate);
    if (pitch != null) opts.pitch = parseFloat(pitch);

    const { buffer, cached } = await TtsService.synthesize(text, opts);
    res.set({
      'Content-Type': 'audio/mpeg',
      'Content-Length': buffer.length,
      'Cache-Control': 'public, max-age=86400',
      'X-Cache': cached ? 'HIT' : 'MISS',
    });
    res.send(buffer);
  } catch (err) {
    console.error('[TTS] speak error:', err.message);
    res.status(500).json({ error: '语音合成失败', message: err.message });
  }
});

module.exports = router;