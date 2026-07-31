/* ===========================================================
 * services/ttsService.js — Edge TTS 语音合成
 * 使用 msedge-tts 调用微软 Edge 浏览器在线朗读接口
 * 免费、无需 API Key、发音地道自然
 * =========================================================== */
const { MsEdgeTTS, OUTPUT_FORMAT } = require('msedge-tts');
const crypto = require('crypto');
const os = require('os');
const path = require('path');
const fs = require('fs');

// 缓存
const cache = new Map();
const CACHE_MAX = 200;

const VOICE_MAP = {
  'en-US': 'en-US-AriaNeural',
  'en-US-M': 'en-US-GuyNeural',
  'en-GB': 'en-GB-SoniaNeural',
  'zh-CN': 'zh-CN-XiaoxiaoNeural',
  'zh-CN-M': 'zh-CN-YunyangNeural',
};

// 临时音频目录
const TMP_DIR = path.join(os.tmpdir(), 'dianliang-tts');
try { fs.mkdirSync(TMP_DIR, { recursive: true }); } catch (e) {}

const TtsService = {
  /**
   * 合成语音，返回 mp3 Buffer
   * @param {string} text
   * @param {object} opts { lang, voice, rate, pitch }
   */
  async synthesize(text, opts = {}) {
    const lang = opts.lang || 'en-US';
    const voice = opts.voice || VOICE_MAP[lang] || VOICE_MAP['en-US'];
    const rate = opts.rate != null ? opts.rate : undefined;
    const pitch = opts.pitch != null ? opts.pitch : undefined;

    if (!text || !text.trim()) throw new Error('文本不能为空');

    const cacheKey = crypto
      .createHash('md5')
      .update(`${voice}|${rate || ''}|${pitch || ''}|${text}`)
      .digest('hex');

    if (cache.has(cacheKey)) {
      return { buffer: cache.get(cacheKey), cached: true };
    }

    const tts = new MsEdgeTTS();
    await tts.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);

    // 选项
    const prosody = {};
    if (rate != null) prosody.rate = rate;
    if (pitch != null) prosody.pitch = pitch;

    const result = await tts.toFile(TMP_DIR, text, Object.keys(prosody).length ? prosody : undefined);
    const audioPath = result.audioFilePath || result;
    const buffer = fs.readFileSync(audioPath);

    // 清理临时文件
    try { fs.unlinkSync(audioPath); } catch (e) {}
    try { tts.close(); } catch (e) {}

    if (!buffer || buffer.length === 0) {
      throw new Error('合成结果为空');
    }

    // 写入缓存
    if (cache.size >= CACHE_MAX) {
      const firstKey = cache.keys().next().value;
      cache.delete(firstKey);
    }
    cache.set(cacheKey, buffer);

    return { buffer, cached: false };
  },

  listVoices() {
    return [
      { id: 'en-US-AriaNeural',  lang: 'en-US', gender: 'Female', name: 'Aria（美式女声）' },
      { id: 'en-US-GuyNeural',   lang: 'en-US', gender: 'Male',   name: 'Guy（美式男声）' },
      { id: 'en-GB-SoniaNeural', lang: 'en-GB', gender: 'Female', name: 'Sonia（英式女声）' },
      { id: 'en-GB-RyanNeural',  lang: 'en-GB', gender: 'Male',   name: 'Ryan（英式男声）' },
      { id: 'zh-CN-XiaoxiaoNeural', lang: 'zh-CN', gender: 'Female', name: '晓晓（中文女声）' },
      { id: 'zh-CN-YunyangNeural',  lang: 'zh-CN', gender: 'Male',   name: '云扬（中文男声）' },
    ];
  },
};

module.exports = TtsService;