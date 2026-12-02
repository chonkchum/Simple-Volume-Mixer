if (!globalThis.__simpleTabVolume) {
  let audioCtx = null;
  let gainNode = null;
  let currentGain = 1.0;
  let attachTimer = null;
  let lastError = "";

  const connectedElements = new WeakSet();

  function initAudio() {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AudioContextClass();

      gainNode = audioCtx.createGain();
      gainNode.gain.value = currentGain;
      gainNode.connect(audioCtx.destination);
    }

    if (audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
  }

  function attachMediaElements() {
    lastError = "";
    const mediaElements = document.querySelectorAll("video, audio");
    mediaElements.forEach((el) => {
      if (!connectedElements.has(el)) {
        try {
          initAudio();
          const source = audioCtx.createMediaElementSource(el);
          source.connect(gainNode);
          connectedElements.add(el);
        } catch (err) {
          lastError =
            err?.name === "InvalidStateError"
              ? "Refresh this tab to reconnect audio."
              : err?.message || "Could not attach audio.";
          console.warn("[Simple Tab Volume] Could not attach media element:", err);
        }
      }
    });
  }

  const observer = new MutationObserver(() => {
    if ((currentGain !== 1.0 || audioCtx) && !attachTimer) {
      attachTimer = setTimeout(() => {
        attachTimer = null;
        attachMediaElements();
      }, 200);
    }
  });
  observer.observe(document.documentElement, { childList: true, subtree: true });

  globalThis.__simpleTabVolume = {
    getState() {
      return { gain: currentGain, error: lastError };
    },
    setState(gain) {
      if (typeof gain === "number") {
        currentGain = Math.max(0, Math.min(4, gain));
      }

      if (currentGain !== 1.0 || audioCtx) {
        attachMediaElements();
      }

      if (audioCtx && gainNode) {
        if (audioCtx.state === "suspended") {
          audioCtx.resume().catch(() => {});
        }
        const now = audioCtx.currentTime;
        gainNode.gain.cancelScheduledValues(now);
        gainNode.gain.setValueAtTime(gainNode.gain.value, now);
        gainNode.gain.linearRampToValueAtTime(currentGain, now + 0.015);
      }

      return { gain: currentGain, error: lastError };
    }
  };
}
