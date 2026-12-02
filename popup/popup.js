const slider = document.getElementById("volume");
const valueLabel = document.getElementById("value");
const presetButtons = document.querySelectorAll("[data-preset]");
const statusEl = document.getElementById("status");

let activeTabId = null;
let isApplying = false;
let pendingGain = null;

function updateUI(percent) {
  slider.value = percent;
  valueLabel.textContent = `${percent}%`;
}

function updateBadge(percent) {
  if (activeTabId === null) return;
  const text = percent === 100 ? "" : `${percent}%`;
  browser.action.setBadgeText({ tabId: activeTabId, text });
  browser.action.setBadgeBackgroundColor({
    tabId: activeTabId,
    color: percent > 100 ? "#0060df" : "#5b5b66"
  });
}

function setDisabled(disabled, message = "") {
  slider.disabled = disabled;
  presetButtons.forEach((btn) => {
    btn.disabled = disabled;
  });
  statusEl.textContent = message;
}

async function injectController(tabId) {
  let results;
  try {
    results = await browser.scripting.executeScript({
      target: { tabId, allFrames: true },
      files: ["/content/audio-controller.js"]
    });
  } catch {
    results = await browser.scripting.executeScript({
      target: { tabId },
      files: ["/content/audio-controller.js"]
    });
  }

  if (!results || results.length === 0) {
    throw new Error("Script did not inject into any frame.");
  }

  const topFrame = results.find((r) => r.frameId === 0) || results[0];
  if (topFrame?.error) {
    throw new Error(String(topFrame.error));
  }
}

async function execInTab(tabId, func, args = []) {
  try {
    return await browser.scripting.executeScript({
      target: { tabId, allFrames: true },
      func,
      args
    });
  } catch {
    return await browser.scripting.executeScript({
      target: { tabId },
      func,
      args
    });
  }
}

async function applyVolume(percent) {
  const clamped = Math.max(0, Math.min(400, Math.round(percent)));
  updateUI(clamped);
  updateBadge(clamped);

  if (activeTabId === null) return;

  pendingGain = clamped / 100;
  if (isApplying) return;

  isApplying = true;
  try {
    let errorMsg = "";
    while (pendingGain !== null) {
      const nextGain = pendingGain;
      pendingGain = null;
      const results = await execInTab(
        activeTabId,
        (gain) => globalThis.__simpleTabVolume?.setState(gain),
        [nextGain]
      );
      errorMsg = results?.find((r) => r.result?.error)?.result?.error || "";
    }
    statusEl.textContent = errorMsg;

    statusEl.textContent = "";
  } catch (err) {
    console.error("[Simple Tab Volume] Update error:", err);
    statusEl.textContent = "Unable to update audio on this tab.";
  } finally {
    isApplying = false;
  }
}

async function init() {
  const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) return;
  activeTabId = tab.id;

  try {
    await injectController(activeTabId);

    const results = await browser.scripting.executeScript({
      target: { tabId: activeTabId },
      func: () => globalThis.__simpleTabVolume?.getState()
    });

    const state = results?.[0]?.result;
    if (!state) {
      throw new Error("Controller failed to initialize on this page.");
    }

    const percent = Math.round(state.gain * 100);
    updateUI(percent);
    updateBadge(percent);
  } catch (err) {
    console.error("[Simple Tab Volume] Init error:", err);
    const msg = err?.message || "";
    const isRestricted =
      msg.includes("Missing host permission") ||
      tab.url?.startsWith("about:") ||
      tab.url?.startsWith("moz-extension:");

    setDisabled(
      true,
      isRestricted
        ? "Firefox restricts extensions on this page."
        : `Error: ${msg || "Could not attach to this tab."}`
    );
  }
}

slider.addEventListener("input", () => {
  applyVolume(Number(slider.value));
});

slider.addEventListener("wheel", (e) => {
  e.preventDefault();
  const delta = e.deltaY < 0 ? 5 : -5;
  applyVolume(Number(slider.value) + delta);
}, { passive: false });

presetButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    applyVolume(Number(btn.dataset.preset));
  });
});

init();
