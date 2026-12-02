import { BLOCKS, BONUS_URL } from './blocks.js?v=2';
import { createSynthCanvas } from './synth-canvas.js';

const START_DURATION_MS = 1800;
const START_RING_CIRC = 2 * Math.PI * 80;
const CHARGE_RING_CIRC = 2 * Math.PI * 70;
const BLOCK_ADVANCE_DELAY_MS = 1650;

const canvasEl = document.getElementById('synth-canvas');
const flashOverlay = document.getElementById('flash-overlay');
const hudLuckValue = document.getElementById('hud-luck-value');
const hudShield = document.getElementById('hud-shield');

const screenStart = document.getElementById('screen-start');
const btnStart = document.getElementById('btn-start');
const startRingProgress = document.getElementById('start-ring-progress');
const startPercent = document.getElementById('start-percent');

const screenBlock = document.getElementById('screen-block');
const blockPhaseBadge = document.getElementById('block-phase-badge');
const blockStepLabel = document.getElementById('block-step-label');
const blockSegs = Array.from(document.querySelectorAll('.block-seg'));
const firewallCard = document.getElementById('firewall-card');
const slotsList = document.getElementById('slots-list');
const blockChargeFill = document.getElementById('block-charge-fill');
const blockChargePct = document.getElementById('block-charge-pct');
const btnCharge = document.getElementById('btn-charge');
const chargeRingProgress = document.getElementById('charge-ring-progress');

const screenFinale = document.getElementById('screen-finale');
const finaleBlocked = document.getElementById('finale-blocked');
const finaleLuck = document.getElementById('finale-luck');
const btnBonus = document.getElementById('btn-bonus');

const synth = createSynthCanvas(canvasEl);

let currentBlockIndex = 0;
let baseLuck = 100;
let totalBlocked = 0;
let flashTimeoutId = 0;

// Slot & threat state for active block
let slotEls = [];
let slotLocked = [];
let triggeredThreats = new Set();

function initRing(circleEl, circumference) {
  circleEl.style.strokeDasharray = `${circumference.toFixed(2)}`;
  circleEl.style.strokeDashoffset = `${circumference.toFixed(2)}`;
}

function setRingProgress(circleEl, circumference, progress) {
  const clamped = Math.max(0, Math.min(1, progress));
  const offset = circumference * (1 - clamped);
  circleEl.style.strokeDashoffset = `${offset.toFixed(2)}`;
}

function triggerFlash(className = 'is-flashing', durationMs = 360) {
  clearTimeout(flashTimeoutId);
  flashOverlay.classList.remove('is-flashing', 'is-shield-flash');
  void flashOverlay.offsetWidth;
  flashOverlay.classList.add(className);
  flashTimeoutId = window.setTimeout(() => {
    flashOverlay.classList.remove(className);
  }, durationMs);
}

function showScreen(targetScreen) {
  [screenStart, screenBlock, screenFinale].forEach((s) => {
    s.classList.toggle('is-active', s === targetScreen);
  });
}

/**
 * Mobile-safe Pointer Events hold controller.
 * Smoothly fills 0..1 while held, decays back to 0 on early release.
 */
function createHoldController(buttonEl, { getDurationMs, onProgress, onComplete }) {
  let isHolding = false;
  let isLocked = false;
  let activePointerId = null;
  let progress = 0;
  let rafId = 0;
  let lastTs = 0;

  function stopRaf() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }

  function tick(ts) {
    if (!lastTs) lastTs = ts;
    const dt = Math.min(50, Math.max(1, ts - lastTs));
    lastTs = ts;

    if (isLocked) {
      stopRaf();
      return;
    }

    if (isHolding) {
      const durationMs = Math.max(200, getDurationMs());
      progress = Math.min(1, progress + dt / durationMs);
      onProgress(progress);

      if (progress >= 1) {
        isHolding = false;
        isLocked = true;
        activePointerId = null;
        buttonEl.classList.remove('is-holding');
        stopRaf();
        onComplete();
        return;
      }
      rafId = requestAnimationFrame(tick);
    } else if (progress > 0) {
      // Smooth decay on early release
      progress = Math.max(0, progress - (dt / 1000) * 1.65);
      onProgress(progress);
      if (progress > 0) {
        rafId = requestAnimationFrame(tick);
      } else {
        stopRaf();
      }
    } else {
      stopRaf();
    }
  }

  function startHold(e) {
    if (isLocked || buttonEl.disabled) return;
    if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;
    e.preventDefault();

    activePointerId = e.pointerId;
    try {
      buttonEl.setPointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture is unavailable
    }

    isHolding = true;
    buttonEl.classList.add('is-holding');
    lastTs = performance.now();
    if (!rafId) {
      rafId = requestAnimationFrame(tick);
    }
  }

  function endHold(e) {
    if (!isHolding) return;
    if (activePointerId !== null && e.pointerId !== activePointerId) return;

    isHolding = false;
    buttonEl.classList.remove('is-holding');
    if (activePointerId !== null) {
      try {
        buttonEl.releasePointerCapture(activePointerId);
      } catch {
        // Ignore
      }
      activePointerId = null;
    }
  }

  function preventNativeCallout(e) {
    e.preventDefault();
  }

  buttonEl.addEventListener('pointerdown', startHold);
  buttonEl.addEventListener('pointerup', endHold);
  buttonEl.addEventListener('pointerleave', endHold);
  buttonEl.addEventListener('pointercancel', endHold);
  buttonEl.addEventListener('contextmenu', preventNativeCallout);
  buttonEl.addEventListener('selectstart', preventNativeCallout);

  return {
    reset() {
      stopRaf();
      isHolding = false;
      isLocked = false;
      activePointerId = null;
      progress = 0;
      lastTs = 0;
      buttonEl.classList.remove('is-holding');
    },
    setLocked(locked) {
      isLocked = locked;
      if (locked) {
        isHolding = false;
        activePointerId = null;
        buttonEl.classList.remove('is-holding');
        stopRaf();
      }
    },
  };
}

function updateBlockSegments(activeIdx) {
  blockSegs.forEach((seg, idx) => {
    seg.classList.toggle('is-done', idx < activeIdx);
    seg.classList.toggle('is-current', idx === activeIdx);
  });
}

function setSlotWaiting(li, idx) {
  li.classList.remove('is-locked');
  li.innerHTML = '';

  const numSpan = document.createElement('span');
  numSpan.className = 'q-slot-num';
  numSpan.textContent = `#${idx + 1}`;

  const waitSpan = document.createElement('span');
  waitSpan.className = 'q-slot-title';
  waitSpan.textContent = 'Очікування заряду...';

  li.append(numSpan, waitSpan);
}

function setSlotLocked(li, idx, question) {
  li.classList.add('is-locked');
  li.innerHTML = '';

  const numSpan = document.createElement('span');
  numSpan.className = 'q-slot-num';
  numSpan.textContent = `#${idx + 1}`;

  const titleSpan = document.createElement('span');
  titleSpan.className = 'q-slot-title';
  titleSpan.textContent = question.title;

  const badgeSpan = document.createElement('span');
  badgeSpan.className = `topic-badge ${question.topicClass}`;
  badgeSpan.textContent = question.topic;

  li.append(numSpan, titleSpan, badgeSpan);
}

function renderBlock(index) {
  const block = BLOCKS[index];
  currentBlockIndex = index;

  blockPhaseBadge.textContent = block.phaseLabel;
  blockStepLabel.textContent = block.label;
  updateBlockSegments(index);

  // Reset firewall card
  firewallCard.classList.remove('is-intercepted');
  firewallCard.textContent = '';

  // Populate slots in waiting state
  slotsList.innerHTML = '';
  slotsList.classList.toggle('is-open-block', block.type === 'open');
  slotEls = [];
  slotLocked = block.questions.map(() => false);
  triggeredThreats = new Set();

  block.questions.forEach((_, idx) => {
    const li = document.createElement('li');
    li.className = 'q-slot';
    li.dataset.slot = String(idx);
    setSlotWaiting(li, idx);
    slotsList.appendChild(li);
    slotEls.push(li);
  });

  // Reset progress UI
  blockChargeFill.style.width = '0%';
  blockChargePct.textContent = '0%';
  setRingProgress(chargeRingProgress, CHARGE_RING_CIRC, 0);
  btnCharge.disabled = false;
  chargeController.reset();
  synth.setIntensity(0);
}

function handleBlockProgress(progress) {
  const block = BLOCKS[currentBlockIndex];
  const pct = Math.round(progress * 100);

  setRingProgress(chargeRingProgress, CHARGE_RING_CIRC, progress);
  blockChargeFill.style.width = `${pct}%`;
  blockChargePct.textContent = `${pct}%`;
  hudLuckValue.textContent = `${baseLuck + Math.round(block.luckGain * progress)}%`;
  synth.setIntensity(progress);

  // Fly-in milestones at 1/N .. N/N
  const totalQ = block.questions.length;
  for (let i = 0; i < totalQ; i += 1) {
    const milestone = (i + 1) / totalQ;
    if (progress >= milestone && !slotLocked[i]) {
      slotLocked[i] = true;
      setSlotLocked(slotEls[i], i, block.questions[i]);
      synth.pulse(i % 2 === 0 ? '#00f5d4' : '#ff2e97');
      navigator.vibrate?.(18);
    } else if (progress < milestone && slotLocked[i]) {
      // Early release decay un-locks slots above current progress
      slotLocked[i] = false;
      setSlotWaiting(slotEls[i], i);
    }
  }

  // Threat interception (once per threat per block)
  block.threats.forEach((threat, ti) => {
    if (!triggeredThreats.has(ti) && progress >= threat.atProgress) {
      triggeredThreats.add(ti);
      totalBlocked += 1;
      hudShield.textContent = `ЩИТ: ${totalBlocked} ЗАБЛОКОВАНО • 0%`;

      firewallCard.textContent = `🛡️ ЗАБЛОКОВАНО: ${threat.topic} — ${threat.title}`;
      firewallCard.classList.remove('is-intercepted');
      void firewallCard.offsetWidth;
      firewallCard.classList.add('is-intercepted');

      synth.shieldFlash();
      triggerFlash('is-shield-flash', 260);
      navigator.vibrate?.([20, 20]);
    }
  });
}

function handleBlockComplete() {
  const block = BLOCKS[currentBlockIndex];

  // Ensure final slot is locked
  const lastIdx = block.questions.length - 1;
  if (!slotLocked[lastIdx]) {
    slotLocked[lastIdx] = true;
    setSlotLocked(slotEls[lastIdx], lastIdx, block.questions[lastIdx]);
  }

  baseLuck += block.luckGain;
  hudLuckValue.textContent = `${baseLuck}%`;
  btnCharge.disabled = true;

  synth.pulse('#00f5d4');
  triggerFlash('is-flashing', 380);
  navigator.vibrate?.([30, 40, 60]);

  window.setTimeout(() => {
    synth.setIntensity(0);
    if (currentBlockIndex + 1 < BLOCKS.length) {
      renderBlock(currentBlockIndex + 1);
    } else {
      enterFinale();
    }
  }, BLOCK_ADVANCE_DELAY_MS);
}

function enterFinale() {
  hudLuckValue.textContent = '9999%';
  finaleLuck.textContent = '9999%';
  finaleBlocked.textContent = `${totalBlocked} / 0%`;
  showScreen(screenFinale);
  synth.pulse('#ff2e97');
  window.setTimeout(() => synth.pulse('#00f5d4'), 180);
}

// Initialize SVG ring geometry
initRing(startRingProgress, START_RING_CIRC);
initRing(chargeRingProgress, CHARGE_RING_CIRC);

const startController = createHoldController(btnStart, {
  getDurationMs: () => START_DURATION_MS,
  onProgress: (progress) => {
    setRingProgress(startRingProgress, START_RING_CIRC, progress);
    startPercent.textContent = `${Math.round(progress * 100)}%`;
    synth.setIntensity(progress);
  },
  onComplete: () => {
    synth.pulse('#00f5d4');
    triggerFlash('is-flashing', 360);
    navigator.vibrate?.(40);
    renderBlock(0);
    showScreen(screenBlock);
  },
});

const chargeController = createHoldController(btnCharge, {
  getDurationMs: () => BLOCKS[currentBlockIndex].holdMs,
  onProgress: handleBlockProgress,
  onComplete: handleBlockComplete,
});

btnBonus.addEventListener('click', () => {
  if (btnBonus.disabled) return;
  btnBonus.disabled = true;
  synth.pulse('#ff2e97');
  triggerFlash('is-flashing', 250);
  navigator.vibrate?.(35);
  window.setTimeout(() => {
    window.location.href = BONUS_URL;
  }, 250);
});
