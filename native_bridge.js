(function() {
  const REM_KEY = 'mathmaster6_reminder_v1';
  const REM_ID = 'mm6-daily-study';
  const HAPTIC_KEY = 'mathmaster6_haptics_v1';

  let secureActive = false;
  let webWakeLock = null;
  let wakeLockWanted = false;

  function hasWebToApk() {
    return typeof window.WebToApk !== 'undefined' && window.WebToApk !== null;
  }

  function hasAppMint() {
    return typeof window.AppMint !== 'undefined' && window.AppMint !== null;
  }

  function getCapPlugin(name) {
    try {
      return (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins[name]) || null;
    } catch { return null; }
  }

  function isNative() {
    return hasWebToApk() || hasAppMint();
  }

  // ------------------------------------------------------------------
  // 1. ID INSTALASI STABIL (WebToApk.getInstallId)
  // ------------------------------------------------------------------
  function getRawInstallId() {
    try {
      if (hasWebToApk() && typeof window.WebToApk.getInstallId === 'function') {
        const raw = String(window.WebToApk.getInstallId() || '').trim();
        if (raw.length >= 6) return raw;
      }
    } catch {}
    return '';
  }

  function deriveStableDeviceId(prefix, alphabet) {
    const raw = getRawInstallId();
    if (!raw) return null;
    const alpha = alphabet || 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const input = `${prefix}|${raw}|APPWRIGHT_INSTALL_V1`;
    let h1 = 0x811c9dc5;
    let h2 = 0x9e3779b9;
    for (let i = 0; i < input.length; i++) {
      const c = input.charCodeAt(i);
      h1 ^= c;
      h1 = Math.imul(h1, 0x01000193) >>> 0;
      h2 ^= (c + i * 31);
      h2 = Math.imul(h2, 0x85ebca6b) >>> 0;
      h2 = ((h2 << 13) | (h2 >>> 19)) >>> 0;
    }
    let c1 = '', c2 = '';
    let v1 = h1, v2 = h2;
    for (let i = 0; i < 4; i++) {
      c1 += alpha[v1 % alpha.length];
      v1 = (Math.floor(v1 / alpha.length) ^ (i * 17 + 11)) >>> 0;
      c2 += alpha[v2 % alpha.length];
      v2 = (Math.floor(v2 / alpha.length) ^ (i * 23 + 7)) >>> 0;
    }
    return `${prefix}-${c1}-${c2}`;
  }

  // ------------------------------------------------------------------
  // 2. KENDALI TOMBOL BACK ANDROID (AppMint.setBackHandler tunggal)
  // ------------------------------------------------------------------
  let backFallbackInstalled = false;
  let shellBackBound = false;
  let activeBackHandler = null;
  let lastBackHandledAt = 0;

  function runBackHandlerOnce() {
    if (typeof activeBackHandler !== 'function') return false;
    const now = Date.now();
    if (now - lastBackHandledAt < 140) return true;
    lastBackHandledAt = now;
    try {
      return !!activeBackHandler();
    } catch {
      return false;
    }
  }

  function bindShellBackHandler() {
    if (hasAppMint() && typeof window.AppMint.setBackHandler === 'function') {
      try {
        window.AppMint.setBackHandler(runBackHandlerOnce);
        shellBackBound = true;
        return true;
      } catch {}
    }
    return false;
  }

  function initBackHandler(handlerFn) {
    if (typeof handlerFn !== 'function') return;
    activeBackHandler = handlerFn;

    if (!bindShellBackHandler()) {
      // Fallback hanya jika AppMint.setBackHandler belum tersedia
      if (!backFallbackInstalled) {
        backFallbackInstalled = true;
        window.addEventListener('appmint:back', (e) => {
          if (shellBackBound) return;
          if (runBackHandlerOnce()) {
            e.preventDefault();
          }
        });
      }
      window.addEventListener('load', bindShellBackHandler, { once: true });
      setTimeout(bindShellBackHandler, 300);
    }
  }

  // ------------------------------------------------------------------
  // 3. BLOKIR SCREENSHOT PER HALAMAN (WebToApk.setSecureScreen)
  // ------------------------------------------------------------------
  function setSecureScreen(enabled) {
    const next = !!enabled;
    secureActive = next;
    try {
      if (hasWebToApk() && typeof window.WebToApk.setSecureScreen === 'function') {
        window.WebToApk.setSecureScreen(next);
      }
    } catch {}
  }

  function isSecureScreenActive() {
    try {
      if (hasWebToApk() && typeof window.WebToApk.isSecureScreen === 'function') {
        return !!window.WebToApk.isSecureScreen();
      }
    } catch {}
    return secureActive;
  }

  // ------------------------------------------------------------------
  // 4. EFEK SENTUHAN NATIVE & STATUS BAR (playClick / vibrate / statusBar)
  // ------------------------------------------------------------------
  function isHapticEnabled() {
    return localStorage.getItem(HAPTIC_KEY) !== '0';
  }

  function setHapticEnabled(on) {
    localStorage.setItem(HAPTIC_KEY, on ? '1' : '0');
  }

  function tap(ms) {
    if (!isHapticEnabled()) return;
    try {
      if (hasWebToApk() && typeof window.WebToApk.playClick === 'function') {
        window.WebToApk.playClick();
      }
    } catch {}
    try {
      if ('vibrate' in navigator && typeof navigator.vibrate === 'function') {
        navigator.vibrate(typeof ms === 'number' ? ms : 10);
      }
    } catch {}
  }

  function hapticSuccess() {
    if (!isHapticEnabled()) return;
    try {
      if ('vibrate' in navigator && typeof navigator.vibrate === 'function') {
        navigator.vibrate([18, 45, 35]);
      }
    } catch {}
  }

  function hapticWarning() {
    if (!isHapticEnabled()) return;
    try {
      if ('vibrate' in navigator && typeof navigator.vibrate === 'function') {
        navigator.vibrate([40, 35, 40]);
      }
    } catch {}
  }

  // Appwright spec: setStatusBarColor(hexColor, 'light' | 'dark' | '')
  function setStatusBar(hexColor, iconStyle) {
    const styleStr = (iconStyle === 'dark' || iconStyle === 'light' || iconStyle === '')
      ? iconStyle
      : (iconStyle ? 'dark' : 'light');
    try {
      if (hasWebToApk() && typeof window.WebToApk.setStatusBarColor === 'function') {
        window.WebToApk.setStatusBarColor(hexColor, styleStr);
      }
    } catch {}
  }

  function exitApp() {
    try {
      if (hasWebToApk() && typeof window.WebToApk.closeWindow === 'function') {
        window.WebToApk.closeWindow();
        return true;
      }
    } catch {}
    try {
      const capApp = getCapPlugin('App');
      if (capApp && typeof capApp.exitApp === 'function') {
        capApp.exitApp();
        return true;
      }
    } catch {}
    try {
      window.close();
      return true;
    } catch {}
    return false;
  }

  function initGlobalTapFeedback() {
    document.addEventListener('click', (e) => {
      const target = e.target && e.target.closest
        ? e.target.closest('button, .topic-item, .chip, .option-btn, .cat-btn, .num-cell, .nav-btn, .seg-btn, .lic-plan-card')
        : null;
      if (!target || target.disabled) return;
      tap(10);
    }, { passive: true });
  }

  // ------------------------------------------------------------------
  // 5. PENGINGAT BELAJAR HARIAN 100% OFFLINE (Local Notifications)
  // ------------------------------------------------------------------
  function getReminderConfig() {
    const def = {
      enabled: false,
      time: '19:00',
      message: 'Yuk latihan 10 soal TKA Matematika hari ini agar makin lancar & siap ujian!'
    };
    try {
      const saved = JSON.parse(localStorage.getItem(REM_KEY) || 'null');
      return saved ? { ...def, ...saved } : def;
    } catch { return def; }
  }

  function saveReminderConfig(cfg) {
    localStorage.setItem(REM_KEY, JSON.stringify(cfg));
  }

  function computeNextTrigger(hhmm) {
    const parts = String(hhmm || '19:00').split(':');
    const hh = Math.max(0, Math.min(23, parseInt(parts[0], 10) || 19));
    const mm = Math.max(0, Math.min(59, parseInt(parts[1], 10) || 0));
    const now = new Date();
    const target = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hh, mm, 0, 0);
    if (target.getTime() <= now.getTime() + 30000) {
      target.setDate(target.getDate() + 1);
    }
    return target.getTime();
  }

  async function getNotificationState() {
    try {
      if (hasAppMint() && typeof window.AppMint.getNotificationState === 'function') {
        return await window.AppMint.getNotificationState();
      }
      if (hasWebToApk() && typeof window.WebToApk.getNotificationState === 'function') {
        return String(window.WebToApk.getNotificationState() || 'unavailable');
      }
      if (typeof Notification !== 'undefined') {
        if (Notification.permission === 'granted') return 'granted';
        if (Notification.permission === 'denied') return 'blocked';
        return 'prompt';
      }
    } catch {}
    return 'unavailable';
  }

  async function ensureNotificationPermission() {
    try {
      if (hasAppMint() && typeof window.AppMint.enableNotifications === 'function') {
        const res = await window.AppMint.enableNotifications();
        return res && res.state ? res.state : await getNotificationState();
      }
      if (hasWebToApk() && typeof window.WebToApk.requestNotificationPermission === 'function') {
        window.WebToApk.requestNotificationPermission();
        return await getNotificationState();
      }
      if (typeof Notification !== 'undefined' && typeof Notification.requestPermission === 'function') {
        const p = await Notification.requestPermission();
        return p === 'granted' ? 'granted' : (p === 'denied' ? 'blocked' : 'prompt');
      }
    } catch {}
    return 'unavailable';
  }

  function getAlarmPrecision() {
    try {
      if (hasWebToApk() && typeof window.WebToApk.getAlarmPrecision === 'function') {
        return String(window.WebToApk.getAlarmPrecision() || 'unavailable');
      }
    } catch {}
    return 'unavailable';
  }

  function requestExactAlarms() {
    try {
      if (hasWebToApk() && typeof window.WebToApk.requestExactAlarms === 'function') {
        window.WebToApk.requestExactAlarms();
        return true;
      }
    } catch {}
    return false;
  }

  async function applyDailyReminder(cfg) {
    saveReminderConfig(cfg);
    const b = hasWebToApk() ? window.WebToApk : null;

    if (!cfg.enabled) {
      try {
        if (b && typeof b.cancelNotification === 'function') {
          b.cancelNotification(REM_ID);
        }
      } catch {}
      return { ok: true, enabled: false, native: !!b };
    }

    const perm = await ensureNotificationPermission();
    const triggerAt = computeNextTrigger(cfg.time);
    const title = '⏰ Waktunya Latihan MathMaster 6 SD!';
    const body = (cfg.message || '').trim() || 'Yuk latihan 10 soal TKA Matematika hari ini agar makin lancar & siap ujian!';

    if (perm === 'blocked' || perm === 'denied') {
      return { ok: false, enabled: true, native: !!b, perm: 'blocked', triggerAt };
    }

    if (b && typeof b.scheduleNotificationEx === 'function') {
      try {
        const scheduled = b.scheduleNotificationEx(REM_ID, JSON.stringify({
          at: triggerAt,
          repeat: 'daily',
          title,
          body,
          channel: 'default',
          actions: [{ id: 'start_latihan', label: 'Mulai Latihan' }]
        }));
        const ok = (scheduled !== false);
        return { ok, enabled: true, native: true, perm, triggerAt };
      } catch {}
    }

    if (b && typeof b.scheduleNotification === 'function') {
      try {
        const scheduled = b.scheduleNotification(REM_ID, title, body, String(triggerAt), 'daily');
        const ok = (scheduled !== false);
        return { ok, enabled: true, native: true, perm, triggerAt };
      } catch {}
    }

    return { ok: true, enabled: true, native: false, perm, triggerAt };
  }

  async function sendTestNotification(customBody) {
    const perm = await ensureNotificationPermission();
    if (perm === 'blocked' || perm === 'denied') {
      return { ok: false, native: hasWebToApk(), perm: 'blocked' };
    }
    const title = '🔔 Tes Pengingat MathMaster 6 SD';
    const body = (customBody || '').trim() || 'Pengingat belajar harian berhasil aktif dan siap berbunyi 100% offline!';
    const b = hasWebToApk() ? window.WebToApk : null;

    if (b && typeof b.notify === 'function') {
      try {
        const sent = b.notify(JSON.stringify({
          title,
          body,
          channel: 'urgent',
          tag: 'mm6-test-reminder'
        }));
        return { ok: sent !== false, native: true, perm };
      } catch {}
    }
    if (b && typeof b.showNotification === 'function') {
      try {
        b.showNotification(title, body, '', 'mm6-test-reminder');
        return { ok: true, native: true, perm };
      } catch {}
    }
    if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      try {
        new Notification(title, { body, tag: 'mm6-test-reminder' });
        return { ok: true, native: false, perm: 'granted' };
      } catch {}
    }
    return { ok: false, native: !!b, perm };
  }

  // ------------------------------------------------------------------
  // 6. SIMPAN & BAGIKAN FILE + GALERI NATIVE (AppwrightGallery / saveBlob)
  // ------------------------------------------------------------------
  function saveBlob(blob, fileName) {
    try {
      if (hasAppMint() && typeof window.AppMint.saveBlob === 'function') {
        window.AppMint.saveBlob(blob, fileName);
        return true;
      }
      if (hasAppMint() && typeof window.AppMint.downloadFile === 'function') {
        window.AppMint.downloadFile(blob, fileName);
        return true;
      }
    } catch {}
    try {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => {
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }, 1500);
      return true;
    } catch { return false; }
  }

  function saveDataUrl(dataUrl, fileName) {
    try {
      if (hasAppMint() && typeof window.AppMint.downloadFile === 'function') {
        return !!window.AppMint.downloadFile(dataUrl, fileName);
      }
    } catch {}
    try {
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => document.body.removeChild(a), 1000);
      return true;
    } catch { return false; }
  }

  async function saveImageToGallery(dataUrl, fileName, album) {
    const targetAlbum = album || 'MathMaster 6 SD';
    try {
      const gallery = getCapPlugin('AppwrightGallery');
      if (gallery && typeof gallery.save === 'function') {
        const res = await gallery.save({
          source: dataUrl,
          fileName,
          album: targetAlbum
        });
        if (res && res.ok !== false) {
          return { ok: true, method: 'gallery', album: targetAlbum };
        }
      }
    } catch {}
    const ok = saveDataUrl(dataUrl, fileName);
    return { ok, method: ok ? 'download' : 'failed', album: targetAlbum };
  }

  function saveTextFile(text, fileName, mimeType) {
    const mime = mimeType || 'text/plain;charset=utf-8';
    const blob = new Blob([text], { type: mime });
    return saveBlob(blob, fileName);
  }

  async function sharePngCanvas(canvas, fileName, title, text) {
    const dataUrl = canvas.toDataURL('image/png');
    const base64 = dataUrl.split(',')[1] || '';

    // 1. Direct Appwright native FileProvider share
    if (hasWebToApk() && typeof window.WebToApk.shareFiles === 'function') {
      try {
        const filesJson = JSON.stringify([{
          name: fileName,
          mimeType: 'image/png',
          base64
        }]);
        const opened = window.WebToApk.shareFiles(filesJson, title || 'Rapor MathMaster 6 SD', text || '');
        if (opened) return { ok: true, method: 'shareFiles' };
      } catch {}
    }

    // 2. Standard Web Share API with File
    try {
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
      if (blob && typeof File !== 'undefined' && navigator.share) {
        const file = new File([blob], fileName, { type: 'image/png' });
        if (!navigator.canShare || navigator.canShare({ files: [file] })) {
          await navigator.share({ files: [file], title: title || 'Rapor MathMaster 6 SD', text: text || '' });
          return { ok: true, method: 'webShareFiles' };
        }
      }
    } catch (err) {
      if (err && err.name === 'AbortError') return { ok: true, method: 'cancelled' };
    }

    // 3. Fallback: Save PNG to gallery/downloads + share summary text if possible
    await saveImageToGallery(dataUrl, fileName, 'MathMaster 6 SD');
    try {
      if (hasWebToApk() && typeof window.WebToApk.shareNative === 'function') {
        window.WebToApk.shareNative(title || 'Rapor MathMaster 6 SD', text || '', '');
        return { ok: true, method: 'saveAndShareText' };
      }
    } catch {}
    return { ok: true, method: 'savedOnly' };
  }

  // ------------------------------------------------------------------
  // 7. LAYAR TETAP MENYALA SAAT TRYOUT (KeepAwake / WakeLock)
  // ------------------------------------------------------------------
  async function acquireWakeLock() {
    wakeLockWanted = true;
    try {
      const ka = getCapPlugin('KeepAwake');
      if (ka && typeof ka.keepAwake === 'function') {
        await ka.keepAwake();
        return true;
      }
    } catch {}
    try {
      if (navigator.wakeLock && typeof navigator.wakeLock.request === 'function') {
        if (!webWakeLock) {
          webWakeLock = await navigator.wakeLock.request('screen');
          webWakeLock.addEventListener('release', () => { webWakeLock = null; });
        }
        return true;
      }
    } catch {}
    return false;
  }

  async function releaseWakeLock() {
    wakeLockWanted = false;
    try {
      const ka = getCapPlugin('KeepAwake');
      if (ka && typeof ka.allowSleep === 'function') {
        await ka.allowSleep();
      }
    } catch {}
    try {
      if (webWakeLock) {
        await webWakeLock.release();
        webWakeLock = null;
      }
    } catch {}
  }

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && wakeLockWanted) {
      acquireWakeLock();
    }
  });

  // ------------------------------------------------------------------
  // 8. DIALOG NATIVE ANDROID (Capacitor.Plugins.Dialog)
  // ------------------------------------------------------------------
  async function showNativeAlert(title, message, buttonTitle) {
    try {
      const dlg = getCapPlugin('Dialog');
      if (dlg && typeof dlg.alert === 'function') {
        await dlg.alert({
          title: title || 'MathMaster 6 SD',
          message: String(message || ''),
          buttonTitle: buttonTitle || 'OK'
        });
        return;
      }
    } catch {}
    window.alert(message || '');
  }

  async function showNativeConfirm(title, message, okText, cancelText) {
    try {
      const dlg = getCapPlugin('Dialog');
      if (dlg && typeof dlg.confirm === 'function') {
        const res = await dlg.confirm({
          title: title || 'Konfirmasi',
          message: String(message || ''),
          okButtonTitle: okText || 'Ya',
          cancelButtonTitle: cancelText || 'Batal'
        });
        return !!(res && res.value);
      }
    } catch {}
    return window.confirm(message || '');
  }

  // ------------------------------------------------------------------
  // 9. WIDGET LAYAR BERANDA (AppMint.widget.set)
  // ------------------------------------------------------------------
  function updateHomeWidget(stats) {
    try {
      if (hasAppMint() && window.AppMint.widget && typeof window.AppMint.widget.set === 'function') {
        const totalQ = Number(stats && stats.totalQ) || 0;
        const avgScore = Number(stats && stats.avgScore) || 0;
        const mistakes = Number(stats && stats.mistakes) || 0;
        window.AppMint.widget.set({
          title: 'MathMaster 6 SD',
          value: totalQ > 0 ? `Nilai ${avgScore}` : 'Siap TKA!',
          lines: [
            `📝 ${totalQ} soal dikerjakan`,
            mistakes > 0 ? `📕 ${mistakes} soal di Buku Salah` : '🎉 Buku Kesalahan bersih!'
          ],
          route: '#home',
          bg: '#1d4ed8',
          ink: '#ffffff',
          accent: '#fbbf24'
        });
        return true;
      }
    } catch {}
    return false;
  }

  // ------------------------------------------------------------------
  // 10. APP SHORTCUTS LAUNCHER & DEEP LINK (setAppShortcuts / getLaunchUrl)
  // ------------------------------------------------------------------
  function registerAppShortcuts(items) {
    try {
      if (hasWebToApk() && typeof window.WebToApk.setAppShortcuts === 'function') {
        window.WebToApk.setAppShortcuts(JSON.stringify(items));
        return true;
      }
    } catch {}
    return false;
  }

  function getLaunchUrl() {
    try {
      if (hasWebToApk() && typeof window.WebToApk.getLaunchUrl === 'function') {
        return String(window.WebToApk.getLaunchUrl() || '').trim();
      }
    } catch {}
    return '';
  }

  function onDeepLink(callback) {
    if (typeof callback !== 'function') return;
    window.addEventListener('appmint:deep-link', (e) => {
      const url = (e && e.detail && (e.detail.url || e.detail)) ? String(e.detail.url || e.detail) : '';
      if (url) callback(url);
    });
  }

  // ------------------------------------------------------------------
  // 11. BACAKAN SOAL OFFLINE TTS (speechSynthesis id-ID)
  // ------------------------------------------------------------------
  function isTtsSupported() {
    return typeof window.speechSynthesis !== 'undefined' && typeof window.SpeechSynthesisUtterance !== 'undefined';
  }

  function cleanMathForSpeech(rawText) {
    return String(rawText || '')
      .replace(/\[\[([^\[\]|]+)\|\|([^\[\]|]+)\]\]/g, '$1 per $2')
      .replace(/(\d+)\s+(\d+)\/(\d+)/g, '$1, $2 per $3')
      .replace(/(\d+)\/(\d+)/g, '$1 per $2')
      .replace(/cm²|m²|dm²|km²/g, (m) => m.replace('²', ' persegi'))
      .replace(/cm³|m³|dm³|km³/g, (m) => m.replace('³', ' kubik'))
      .replace(/²/g, ' kuadrat')
      .replace(/³/g, ' pangkat tiga')
      .replace(/×/g, ' kali ')
      .replace(/[÷]/g, ' dibagi ')
      .replace(/\s+:\s+/g, ' dibagi ')
      .replace(/[−]/g, ' dikurangi ')
      .replace(/=/g, ' sama dengan ')
      .replace(/°/g, ' derajat')
      .replace(/\.\.\.\./g, ' titik-titik ')
      .replace(/\n+/g, '. ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function stopTts() {
    try {
      if (isTtsSupported()) window.speechSynthesis.cancel();
    } catch {}
  }

  function speakText(text, onStateChange) {
    if (!isTtsSupported()) return false;
    try {
      window.speechSynthesis.cancel();
      const cleaned = cleanMathForSpeech(text);
      if (!cleaned) return false;
      const utt = new SpeechSynthesisUtterance(cleaned);
      utt.lang = 'id-ID';
      utt.rate = 0.96;
      utt.pitch = 1.0;
      if (typeof onStateChange === 'function') {
        utt.onstart = () => onStateChange(true);
        utt.onend = () => onStateChange(false);
        utt.onerror = () => onStateChange(false);
      }
      window.speechSynthesis.speak(utt);
      return true;
    } catch {
      if (typeof onStateChange === 'function') onStateChange(false);
      return false;
    }
  }

  // ------------------------------------------------------------------
  // 12. HARDWARE KEYSTORE MIRROR (AppMintKeystore, opsional Secure Keys)
  // ------------------------------------------------------------------
  function hasKeystore() {
    return typeof window.AppMintKeystore !== 'undefined' && window.AppMintKeystore !== null;
  }

  async function secureStoreSet(key, value) {
    try {
      if (hasKeystore() && typeof window.AppMintKeystore.set === 'function') {
        await window.AppMintKeystore.set(String(key), String(value));
        return true;
      }
    } catch {}
    return false;
  }

  async function secureStoreGet(key) {
    try {
      if (hasKeystore() && typeof window.AppMintKeystore.get === 'function') {
        const res = await window.AppMintKeystore.get(String(key));
        if (typeof res === 'string') return res;
        if (res && typeof res.value === 'string') return res.value;
      }
    } catch {}
    return null;
  }

  // Boot status bar & tap feedback once DOM is ready
  document.addEventListener('DOMContentLoaded', () => {
    setStatusBar('#1d4ed8', 'light');
    initGlobalTapFeedback();
  });

  window.NativeBridge = {
    isNative,
    getRawInstallId,
    deriveStableDeviceId,
    initBackHandler,
    setSecureScreen,
    isSecureScreenActive,
    tap,
    hapticSuccess,
    hapticWarning,
    isHapticEnabled,
    setHapticEnabled,
    setStatusBar,
    exitApp,
    reminder: {
      getConfig: getReminderConfig,
      saveConfig: saveReminderConfig,
      getNotificationState,
      ensureNotificationPermission,
      getAlarmPrecision,
      requestExactAlarms,
      apply: applyDailyReminder,
      test: sendTestNotification
    },
    files: {
      saveBlob,
      saveDataUrl,
      saveImageToGallery,
      saveTextFile,
      sharePngCanvas
    },
    wakeLock: {
      acquire: acquireWakeLock,
      release: releaseWakeLock
    },
    dialog: {
      alert: showNativeAlert,
      confirm: showNativeConfirm
    },
    widget: {
      update: updateHomeWidget
    },
    shortcuts: {
      register: registerAppShortcuts,
      getLaunchUrl,
      onDeepLink
    },
    tts: {
      isSupported: isTtsSupported,
      speak: speakText,
      stop: stopTts
    },
    secureStore: {
      isAvailable: hasKeystore,
      set: secureStoreSet,
      get: secureStoreGet
    }
  };
})();
