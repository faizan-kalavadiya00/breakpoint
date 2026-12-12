(() => {
  "use strict";

  const CHALLENGES = [
    {
      id: "tiny-screen",
      shortTitle: "Tiny Screen",
      title: "1. Tiny screen",
      problem:
        "Someone opens SunnySide Bakery on a narrow 310px phone. The layout was built only for wide desktop monitors.",
      symptom:
        "Cards and headlines refuse to wrap, forcing visitors to scroll sideways just to read the menu.",
      barLabel: "Viewport: 310px Phone",
      brokenMeter: "Overflowing sideways (490px wide)",
      choices: [
        {
          id: "shrink-text",
          key: "A",
          label: "Shrink all text down to 8px",
          sub: "Squeeze the entire desktop layout onto one tiny phone screen.",
          isCorrect: false,
          verdict: "Too tiny to read!",
          explanation:
            "Shrinking text avoids wrapping, but makes headlines and prices painful to read without pinching to zoom.",
          meter: "8px tiny text — unreadable!"
        },
        {
          id: "fixed",
          key: "B",
          label: "Stack columns & wrap cleanly",
          sub: "Switch side-by-side rows into a single vertical column with full-width buttons.",
          isCorrect: true,
          verdict: "Clean fit on small screens!",
          explanation:
            "Stacking columns vertically and letting content wrap gives every card room to breathe on a narrow screen. Visitors can read and tap everything without scrolling sideways.",
          meter: "Fits 310px cleanly — zero overflow"
        },
        {
          id: "hide-cards",
          key: "C",
          label: "Hide the menu cards on phones",
          sub: "Keep the top banner and remove the menu section below 600px.",
          isCorrect: false,
          verdict: "Where did the menu go?",
          explanation:
            "Hiding sections clears space, but mobile visitors lose the menu and prices they came to check.",
          meter: "Menu hidden — content missing!"
        }
      ]
    },
    {
      id: "slow-internet",
      shortTitle: "Slow Internet",
      title: "2. Slow internet",
      problem:
        "A customer checks the bakery on shaky 3G mobile data. The hero photo is an uncompressed 4.2 MB file with no reserved box height.",
      symptom:
        "The photo trickles in slowly, and when it finally arrives, it shoves the menu down the page.",
      barLabel: "Network: Slow 3G (400 Kbps)",
      brokenMeter: "4.2 MB photo • 6s load • Page jumps!",
      choices: [
        {
          id: "fixed",
          key: "A",
          label: "Use a compressed WebP image + placeholder",
          sub: "Shrink the file size and reserve the image height before it arrives.",
          isCorrect: true,
          verdict: "Fast load & steady layout!",
          explanation:
            "Compressing to a modern format like WebP shrinks the file dramatically, and reserving space with a placeholder stops the page from jumping while it loads.",
          meter: "85 KB WebP + placeholder • 0.4s • Steady!"
        },
        {
          id: "heavy-video",
          key: "B",
          label: "Swap the photo for an auto-playing HD video",
          sub: "Show a 12-second bakery loop instead of a still image.",
          isCorrect: false,
          verdict: "Stuck buffering!",
          explanation:
            "Video files are far heavier than unoptimized photos. On a slow connection, visitors just stare at a spinning loader.",
          meter: "18 MB video • Buffering endlessly..."
        },
        {
          id: "remove-images",
          key: "C",
          label: "Delete all images from the website",
          sub: "Serve plain text only so nothing ever has to download.",
          isCorrect: false,
          verdict: "Fast, but bare!",
          explanation:
            "Removing every photo cuts data, but strips away the warmth and visual trust that shows customers what you bake.",
          meter: "0 KB • All photos removed"
        }
      ]
    },
    {
      id: "keyboard-only",
      shortTitle: "Keyboard Only",
      title: "3. Keyboard only",
      problem:
        "A visitor can't use a mouse and navigates with Tab and Enter. Two common mistakes block them from ordering.",
      symptom:
        "Focus outlines are hidden (so you can't see where you are), and 'Order Pickup' is a fake <div> that Tab skips right past.",
      barLabel: "Input: Keyboard Only (Mouse Locked)",
      brokenMeter: "Focus hidden • Order button skipped!",
      choices: [
        {
          id: "mouse-note",
          key: "A",
          label: "Add a footer note asking people to use a mouse",
          sub: "Leave the controls untouched and display a small disclaimer.",
          isCorrect: false,
          verdict: "Visitors are still locked out!",
          explanation:
            "Many people rely on keyboards due to motor needs, broken trackpads, or speed. Asking them to grab a mouse leaves them stuck.",
          meter: "Focus hidden • Order button still skipped"
        },
        {
          id: "every-text",
          key: "B",
          label: "Make every paragraph focusable with Tab",
          sub: "Add Tab stops to headings, descriptions, and menu text too.",
          isCorrect: false,
          verdict: "Too many Tab stops!",
          explanation:
            "Adding Tab stops to plain text forces keyboard visitors to mash Tab a dozen times just to reach a single button.",
          meter: "Cluttered • 10+ unnecessary Tab stops"
        },
        {
          id: "fixed",
          key: "C",
          label: "Show visible focus rings & use a real <button>",
          sub: "Restore clear outlines and build 'Order Pickup' as a native button.",
          isCorrect: true,
          verdict: "Smooth keyboard navigation!",
          explanation:
            "Using real <button> elements lets keyboards reach and trigger every action automatically, and clear focus rings show people exactly where they are.",
          meter: "Visible ring • Order Pickup reachable!"
        }
      ]
    }
  ];

  // Application State
  const state = {
    currentStep: 0, // 0, 1, 2, or "summary"
    challenges: CHALLENGES.map(() => ({
      solved: false,
      attempts: 0,
      firstTry: false,
      selectedChoiceId: null,
      previewState: "broken",
      compareBroken: false
    })),
    slowLoadTimer: null,
    simTabIndex: -1
  };

  // DOM References
  const el = {
    fixedCount: document.getElementById("fixed-count"),
    resetBtn: document.getElementById("reset-game-btn"),
    progressNodes: Array.from(document.querySelectorAll(".progress-node")),
    summaryNavBtn: document.getElementById("summary-nav-btn"),

    challengeView: document.getElementById("challenge-view"),
    summaryView: document.getElementById("summary-view"),

    conditionLabel: document.getElementById("condition-label"),
    statusBadge: document.getElementById("challenge-status-badge"),
    challengeHeading: document.getElementById("challenge-heading"),
    challengeProblem: document.getElementById("challenge-problem"),
    symptomText: document.getElementById("symptom-text"),
    attemptsNote: document.getElementById("attempts-note"),
    choicesList: document.getElementById("choices-list"),

    feedbackPanel: document.getElementById("feedback-panel"),
    feedbackIcon: document.getElementById("feedback-icon"),
    feedbackVerdict: document.getElementById("feedback-verdict"),
    feedbackBody: document.getElementById("feedback-body"),
    feedbackActions: document.getElementById("feedback-actions"),
    nextChallengeBtn: document.getElementById("next-challenge-btn"),

    simControls: document.getElementById("sim-controls"),
    conditionBarLabel: document.getElementById("condition-bar-label"),
    conditionBarMeter: document.getElementById("condition-bar-meter"),
    deviceFrame: document.getElementById("device-frame"),
    sampleSite: document.getElementById("sample-site"),
    simulatorHint: document.getElementById("simulator-hint"),

    // Sample page elements
    sampleOrderBtn: document.getElementById("sample-order-btn"),
    sampleOrderToast: document.getElementById("sample-order-toast"),
    sampleMouseExcuse: document.getElementById("sample-mouse-excuse"),
    mediaBox: document.getElementById("media-box"),
    mediaPlaceholder: document.getElementById("media-placeholder"),
    mediaNetworkStrip: document.getElementById("media-network-strip"),
    mediaProgressFill: document.getElementById("media-progress-fill"),
    mediaNetworkText: document.getElementById("media-network-text"),
    mediaPhoto: document.getElementById("media-photo"),
    mediaVideoMock: document.getElementById("media-video-mock"),
    mediaRemovedMock: document.getElementById("media-removed-mock"),

    // Summary elements
    summaryMedal: document.getElementById("summary-medal"),
    summaryHeading: document.getElementById("summary-heading"),
    summarySubtitle: document.getElementById("summary-subtitle"),
    statSolved: document.getElementById("stat-solved"),
    statFirstTry: document.getElementById("stat-first-try"),
    statRank: document.getElementById("stat-rank"),
    recapList: document.getElementById("recap-list"),
    playAgainBtn: document.getElementById("play-again-btn"),
    reviewChallengesBtn: document.getElementById("review-challenges-btn")
  };

  /* ------------------------------------------------------------------------
     Helpers
     ------------------------------------------------------------------------ */
  function escapeHtml(text) {
    return String(text)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function clearSlowLoadTimer() {
    if (state.slowLoadTimer) {
      window.clearInterval(state.slowLoadTimer);
      state.slowLoadTimer = null;
    }
  }

  function clearSimFocus() {
    const focused = el.sampleSite.querySelectorAll(".sim-focused, [data-sim-focus]");
    focused.forEach((node) => {
      node.classList.remove("sim-focused", "sim-pressed");
      node.removeAttribute("data-sim-focus");
    });
  }

  function getSolvedCount() {
    return state.challenges.filter((c) => c.solved).length;
  }

  function allSolved() {
    return getSolvedCount() === CHALLENGES.length;
  }

  /* ------------------------------------------------------------------------
     Progress Map & Header Rendering
     ------------------------------------------------------------------------ */
  function renderProgress() {
    const solvedCount = getSolvedCount();
    el.fixedCount.textContent = `${solvedCount} / ${CHALLENGES.length}`;

    el.progressNodes.forEach((btn) => {
      const stepAttr = btn.dataset.step;
      if (stepAttr === "summary") {
        const unlocked = allSolved();
        btn.disabled = !unlocked;
        btn.classList.toggle("is-solved", unlocked);
        if (state.currentStep === "summary") {
          btn.setAttribute("aria-current", "step");
        } else {
          btn.removeAttribute("aria-current");
        }
        btn.querySelector(".node-status").textContent = unlocked ? "Unlocked" : "Locked";
        return;
      }

      const idx = Number(stepAttr);
      const chState = state.challenges[idx];
      const isCurrent = state.currentStep === idx;

      if (isCurrent) {
        btn.setAttribute("aria-current", "step");
      } else {
        btn.removeAttribute("aria-current");
      }

      btn.classList.toggle("is-solved", chState.solved);
      const marker = btn.querySelector(".node-marker");
      const status = btn.querySelector(".node-status");

      if (chState.solved) {
        marker.innerHTML = "&#10003;";
        status.textContent = isCurrent ? "Fixed (Viewing)" : "Fixed";
      } else {
        marker.textContent = String(idx + 1);
        status.textContent = isCurrent ? "Current" : "Up next";
      }
    });
  }

  /* ------------------------------------------------------------------------
     Challenge View Rendering
     ------------------------------------------------------------------------ */
  function renderChallenge() {
    const idx = state.currentStep;
    const challenge = CHALLENGES[idx];
    const chState = state.challenges[idx];

    el.challengeView.hidden = false;
    el.summaryView.hidden = true;

    el.conditionLabel.textContent = `Condition ${idx + 1} of ${CHALLENGES.length}`;
    el.challengeHeading.textContent = challenge.title;
    el.challengeProblem.textContent = challenge.problem;
    el.symptomText.textContent = challenge.symptom;

    // Status badge
    el.statusBadge.className = "status-badge";
    if (chState.solved && !chState.compareBroken) {
      el.statusBadge.classList.add("status-fixed");
      el.statusBadge.textContent = "Fixed";
    } else if (chState.selectedChoiceId && !chState.solved) {
      el.statusBadge.classList.add("status-partial");
      el.statusBadge.textContent = "Needs Better Fix";
    } else {
      el.statusBadge.classList.add("status-broken");
      el.statusBadge.textContent = "Broken";
    }

    // Attempts note
    if (chState.solved) {
      el.attemptsNote.textContent = chState.firstTry
        ? "Solved on first try!"
        : `Solved in ${chState.attempts} ${chState.attempts === 1 ? "try" : "tries"}`;
    } else if (chState.attempts > 0) {
      el.attemptsNote.textContent = "Try another fix below";
    } else {
      el.attemptsNote.textContent = "Pick a fix to see the page update";
    }

    // Render choice buttons
    el.choicesList.innerHTML = "";
    challenge.choices.forEach((choice) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "choice-btn";
      btn.dataset.choiceId = choice.id;

      const isSelected = chState.selectedChoiceId === choice.id;
      btn.setAttribute("aria-pressed", String(isSelected));
      if (isSelected) {
        btn.classList.add("is-selected");
        btn.classList.add(choice.isCorrect ? "is-correct" : "is-wrong");
      }

      btn.innerHTML = `
        <span class="choice-key" aria-hidden="true">${escapeHtml(choice.key)}</span>
        <span class="choice-content">
          <span class="choice-label">${escapeHtml(choice.label)}</span>
          <span class="choice-sub">${escapeHtml(choice.sub)}</span>
        </span>
      `;

      btn.addEventListener("click", () => handleChoiceSelect(idx, choice.id));
      el.choicesList.appendChild(btn);
    });

    // Feedback panel
    if (chState.selectedChoiceId) {
      const chosen = challenge.choices.find((c) => c.id === chState.selectedChoiceId);
      el.feedbackPanel.hidden = false;
      el.feedbackPanel.className = "feedback-panel " + (chosen.isCorrect ? "is-good" : "is-try-again");
      el.feedbackIcon.innerHTML = chosen.isCorrect ? "&#10003;" : "!";
      el.feedbackVerdict.textContent = chosen.verdict;
      el.feedbackBody.textContent = chosen.explanation;

      if (chState.solved) {
        el.feedbackActions.hidden = false;
        el.nextChallengeBtn.textContent =
          idx < CHALLENGES.length - 1 ? "Next Challenge \u2192" : "See Final Score \u2192";
      } else {
        el.feedbackActions.hidden = true;
      }
    } else {
      el.feedbackPanel.hidden = true;
      el.feedbackActions.hidden = true;
    }

    renderSimulator();
  }

  /* ------------------------------------------------------------------------
     Simulator Rendering & Challenge-Specific Behavior
     ------------------------------------------------------------------------ */
  function renderSimulator() {
    clearSlowLoadTimer();
    clearSimFocus();
    state.simTabIndex = -1;

    const idx = state.currentStep;
    const challenge = CHALLENGES[idx];
    const chState = state.challenges[idx];
    const effectiveState = chState.compareBroken ? "broken" : chState.previewState;

    el.deviceFrame.dataset.challenge = String(idx);
    el.deviceFrame.dataset.state = effectiveState;

    // Reset sample page transient states
    el.sampleOrderToast.hidden = true;
    el.sampleMouseExcuse.hidden = true;
    el.mediaVideoMock.hidden = true;
    el.mediaRemovedMock.hidden = true;
    el.mediaNetworkStrip.hidden = true;
    el.mediaPlaceholder.hidden = idx !== 1;
    el.mediaPhoto.classList.remove("is-hidden", "is-visible");
    el.mediaBox.classList.remove("is-unreserved", "is-loaded");

    // Keyboard button accessibility inside sample page
    if (idx === 2 && effectiveState === "fixed") {
      el.sampleOrderBtn.setAttribute("role", "button");
      el.sampleOrderBtn.setAttribute("tabindex", "0");
      el.sampleOrderBtn.dataset.fakeButton = "false";
    } else {
      el.sampleOrderBtn.setAttribute("role", "presentation");
      el.sampleOrderBtn.removeAttribute("tabindex");
      el.sampleOrderBtn.dataset.fakeButton = "true";
    }

    // Condition Bar
    el.conditionBarLabel.textContent = challenge.barLabel;
    const chosen = challenge.choices.find((c) => c.id === effectiveState);
    const meterText = effectiveState === "broken" ? challenge.brokenMeter : chosen.meter;
    el.conditionBarMeter.textContent = meterText;
    el.conditionBarMeter.classList.toggle("is-healthy", effectiveState === "fixed");

    // Build Simulator Controls
    el.simControls.innerHTML = "";

    if (idx === 1) {
      const replayBtn = document.createElement("button");
      replayBtn.type = "button";
      replayBtn.className = "btn-ghost btn-sm";
      replayBtn.textContent = "Replay Load";
      replayBtn.addEventListener("click", () => runSlowLoadSimulation(effectiveState));
      el.simControls.appendChild(replayBtn);
    }

    if (idx === 2) {
      const tabBtn = document.createElement("button");
      tabBtn.type = "button";
      tabBtn.className = "btn-ghost btn-sm";
      tabBtn.textContent = "Step Tab \u21E5";
      tabBtn.addEventListener("click", () => stepSimulatedTab(effectiveState));
      el.simControls.appendChild(tabBtn);

      const enterBtn = document.createElement("button");
      enterBtn.type = "button";
      enterBtn.className = "btn-ghost btn-sm";
      enterBtn.textContent = "Press Enter \u21B5";
      enterBtn.addEventListener("click", () => triggerSimulatedEnter(effectiveState));
      el.simControls.appendChild(enterBtn);
    }

    if (chState.solved) {
      const compareBtn = document.createElement("button");
      compareBtn.type = "button";
      compareBtn.className = "btn-ghost btn-sm";
      compareBtn.textContent = chState.compareBroken ? "Show Fixed" : "Compare Broken";
      compareBtn.setAttribute("aria-pressed", String(chState.compareBroken));
      compareBtn.addEventListener("click", () => {
        chState.compareBroken = !chState.compareBroken;
        renderChallenge();
      });
      el.simControls.appendChild(compareBtn);
    }

    // Challenge-specific hints & simulations
    if (idx === 0) {
      el.simulatorHint.textContent =
        effectiveState === "broken"
          ? "Notice the horizontal scrollbar inside the 310px phone frame—the page is too wide!"
          : effectiveState === "fixed"
          ? "Every section now stacks smoothly inside 310px with no sideways scrolling."
          : "Look closely at the phone preview above—does this really solve the problem?";
    } else if (idx === 1) {
      runSlowLoadSimulation(effectiveState);
      el.simulatorHint.textContent =
        effectiveState === "fixed"
          ? "Space is reserved immediately so the menu never jumps, and the compressed photo arrives fast."
          : "Watch the image area and how the menu below behaves while loading on Slow 3G.";
    } else if (idx === 2) {
      if (effectiveState === "mouse-note") {
        el.sampleMouseExcuse.hidden = false;
      }
      el.simulatorHint.textContent =
        "Use 'Step Tab' & 'Press Enter' in the preview toolbar (or click inside) to test keyboard navigation.";
    }
  }

  /* ------------------------------------------------------------------------
     Challenge 2: Slow 3G Image Load Simulation
     ------------------------------------------------------------------------ */
  function runSlowLoadSimulation(effectiveState) {
    clearSlowLoadTimer();

    el.mediaVideoMock.hidden = true;
    el.mediaRemovedMock.hidden = true;

    if (effectiveState === "heavy-video") {
      el.mediaPlaceholder.hidden = true;
      el.mediaPhoto.classList.add("is-hidden");
      el.mediaNetworkStrip.hidden = true;
      el.mediaVideoMock.hidden = false;
      return;
    }

    if (effectiveState === "remove-images") {
      el.mediaPlaceholder.hidden = true;
      el.mediaPhoto.classList.add("is-hidden");
      el.mediaNetworkStrip.hidden = true;
      el.mediaRemovedMock.hidden = false;
      return;
    }

    const isFixed = effectiveState === "fixed";
    const totalDurationMs = isFixed ? 420 : 3800;
    const fileLabel = isFixed ? "85 KB WebP" : "4.2 MB PNG";
    const stepMs = 70;
    let elapsed = 0;

    el.mediaNetworkStrip.hidden = false;
    el.mediaPlaceholder.hidden = false;
    el.mediaPhoto.classList.remove("is-visible");
    el.mediaPhoto.classList.add("is-hidden");
    el.mediaProgressFill.style.width = "0%";
    el.mediaNetworkText.textContent = `0% \u2022 ${fileLabel}`;

    if (!isFixed) {
      // Unreserved height causes layout shift when photo finally pops in
      el.mediaBox.classList.add("is-unreserved");
      el.mediaBox.classList.remove("is-loaded");
    } else {
      el.mediaBox.classList.remove("is-unreserved");
      el.mediaBox.classList.add("is-loaded");
    }

    state.slowLoadTimer = window.setInterval(() => {
      elapsed += stepMs;
      const pct = Math.min(100, Math.round((elapsed / totalDurationMs) * 100));
      el.mediaProgressFill.style.width = `${pct}%`;
      el.mediaNetworkText.textContent = `${pct}% \u2022 ${fileLabel}`;

      if (pct >= 100) {
        clearSlowLoadTimer();
        el.mediaBox.classList.remove("is-unreserved");
        el.mediaBox.classList.add("is-loaded");
        el.mediaPlaceholder.hidden = true;
        el.mediaPhoto.classList.remove("is-hidden");
        el.mediaPhoto.classList.add("is-visible");
        el.mediaNetworkText.textContent = `Done \u2022 ${fileLabel}`;
      }
    }, stepMs);
  }

  /* ------------------------------------------------------------------------
     Challenge 3: Simulated Keyboard Tab & Enter
     ------------------------------------------------------------------------ */
  function getSimulatedTabTargets(effectiveState) {
    const navLinks = Array.from(el.sampleSite.querySelectorAll("[data-tab-target]"));

    if (effectiveState === "fixed") {
      return [...navLinks, el.sampleOrderBtn];
    }

    if (effectiveState === "every-text") {
      const extraText = Array.from(
        el.sampleSite.querySelectorAll(
          ".sample-hero-title, .sample-hero-desc, .sample-section-title, .sample-card h5, .sample-card p, #sample-footer-hours"
        )
      );
      // Insert plain text items between nav and button (still skipping fake button or making order messy)
      return [...navLinks, ...extraText, el.sampleOrderBtn];
    }

    // Broken or mouse-note: fake div button is skipped completely!
    return navLinks;
  }

  function stepSimulatedTab(effectiveState) {
    const targets = getSimulatedTabTargets(effectiveState);
    if (targets.length === 0) return;

    clearSimFocus();
    state.simTabIndex = (state.simTabIndex + 1) % targets.length;
    const target = targets[state.simTabIndex];

    const hasVisibleRing = effectiveState === "fixed" || effectiveState === "every-text";
    if (hasVisibleRing) {
      target.classList.add("sim-focused");
    } else {
      target.setAttribute("data-sim-focus", "invisible");
    }

    const label = target.textContent.trim().slice(0, 28);
    if (!hasVisibleRing) {
      const skippedHint =
        state.simTabIndex === targets.length - 1
          ? " (Order Pickup skipped!)"
          : " (outline hidden!)";
      el.conditionBarMeter.textContent = `Focused: "${label}"${skippedHint}`;
    } else if (effectiveState === "every-text") {
      el.conditionBarMeter.textContent = `Tab stop ${state.simTabIndex + 1}/${targets.length}: "${label}"`;
    } else {
      el.conditionBarMeter.textContent = `Focused: "${label}" (${state.simTabIndex + 1}/${targets.length})`;
    }
  }

  function triggerSimulatedEnter(effectiveState) {
    const targets = getSimulatedTabTargets(effectiveState);
    if (state.simTabIndex < 0 || state.simTabIndex >= targets.length) {
      el.conditionBarMeter.textContent = "Press 'Step Tab' first to move to a control";
      return;
    }

    const activeTarget = targets[state.simTabIndex];
    if (activeTarget === el.sampleOrderBtn && effectiveState === "fixed") {
      activeTarget.classList.add("sim-pressed");
      window.setTimeout(() => activeTarget.classList.remove("sim-pressed"), 140);
      el.sampleOrderToast.hidden = false;
      el.conditionBarMeter.textContent = "Activated 'Order Pickup' with Enter!";
    } else if (activeTarget.classList.contains("sample-nav-link")) {
      el.conditionBarMeter.textContent = `Opened "${activeTarget.textContent.trim()}" section`;
    } else {
      el.conditionBarMeter.textContent = "Nothing happens — plain text isn't clickable!";
    }
  }

  /* ------------------------------------------------------------------------
     User Actions & Navigation
     ------------------------------------------------------------------------ */
  function handleChoiceSelect(challengeIdx, choiceId) {
    const challenge = CHALLENGES[challengeIdx];
    const chState = state.challenges[challengeIdx];
    const chosen = challenge.choices.find((c) => c.id === choiceId);
    if (!chosen) return;

    chState.compareBroken = false;
    chState.selectedChoiceId = choiceId;
    chState.previewState = choiceId;

    if (!chState.solved) {
      chState.attempts += 1;
      if (chosen.isCorrect) {
        chState.solved = true;
        chState.firstTry = chState.attempts === 1;
      }
    }

    renderProgress();
    renderChallenge();
  }

  function goToStep(step) {
    clearSlowLoadTimer();
    clearSimFocus();
    state.currentStep = step;
    renderProgress();

    if (step === "summary") {
      renderSummary();
    } else {
      renderChallenge();
    }
  }

  function renderSummary() {
    el.challengeView.hidden = true;
    el.summaryView.hidden = false;

    const solvedCount = getSolvedCount();
    const firstTryCount = state.challenges.filter((c) => c.firstTry).length;

    el.statSolved.textContent = `${solvedCount} / ${CHALLENGES.length}`;
    el.statFirstTry.textContent = `${firstTryCount} / ${CHALLENGES.length}`;

    let rank = "Web Explorer";
    let subtitle =
      "You fixed all three breakpoints so SunnySide Bakery works across screens, slow networks, and keyboards.";
    if (firstTryCount === 3) {
      rank = "Breakpoint Master";
      subtitle =
        "Clean sweep! You spotted every breakpoint and picked the right fix on your very first try.";
    } else if (firstTryCount === 2) {
      rank = "Site Rescuer";
    }
    el.statRank.textContent = rank;
    el.summarySubtitle.textContent = subtitle;

    el.recapList.innerHTML = "";
    CHALLENGES.forEach((ch) => {
      const correctChoice = ch.choices.find((c) => c.isCorrect);
      const li = document.createElement("li");
      li.className = "recap-item";
      li.innerHTML = `
        <span class="recap-check" aria-hidden="true">&#10003;</span>
        <div>
          <strong>${escapeHtml(ch.shortTitle)}: ${escapeHtml(correctChoice.label)}</strong>
          <p>${escapeHtml(correctChoice.explanation)}</p>
        </div>
      `;
      el.recapList.appendChild(li);
    });
  }

  function resetGame() {
    state.currentStep = 0;
    state.challenges = CHALLENGES.map(() => ({
      solved: false,
      attempts: 0,
      firstTry: false,
      selectedChoiceId: null,
      previewState: "broken",
      compareBroken: false
    }));
    renderProgress();
    renderChallenge();
  }

  /* ------------------------------------------------------------------------
     Event Listeners
     ------------------------------------------------------------------------ */
  el.progressNodes.forEach((btn) => {
    btn.addEventListener("click", () => {
      const stepAttr = btn.dataset.step;
      if (stepAttr === "summary") {
        if (allSolved()) goToStep("summary");
      } else {
        goToStep(Number(stepAttr));
      }
    });
  });

  el.nextChallengeBtn.addEventListener("click", () => {
    if (typeof state.currentStep === "number" && state.currentStep < CHALLENGES.length - 1) {
      goToStep(state.currentStep + 1);
      el.challengeHeading.scrollIntoView({ behavior: "smooth", block: "nearest" });
    } else if (allSolved()) {
      goToStep("summary");
    }
  });

  el.resetBtn.addEventListener("click", resetGame);
  el.playAgainBtn.addEventListener("click", resetGame);
  el.reviewChallengesBtn.addEventListener("click", () => goToStep(0));

  // Sample page interactive Order Pickup button (works by mouse or real keyboard when fixed!)
  el.sampleOrderBtn.addEventListener("click", () => {
    const idx = state.currentStep;
    if (idx === 2 && el.deviceFrame.dataset.state !== "fixed") {
      el.conditionBarMeter.textContent = "Clicked with mouse—but keyboard users are locked out!";
      return;
    }
    el.sampleOrderToast.hidden = false;
    window.setTimeout(() => {
      el.sampleOrderToast.hidden = true;
    }, 2200);
  });

  el.sampleOrderBtn.addEventListener("keydown", (event) => {
    if ((event.key === "Enter" || event.key === " ") && el.sampleOrderBtn.dataset.fakeButton === "false") {
      event.preventDefault();
      el.sampleOrderBtn.click();
    }
  });

  // Prevent sample nav links from scrolling the outer page awkwardly
  el.sampleSite.querySelectorAll(".sample-nav-link").forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      if (state.currentStep === 2) {
        el.conditionBarMeter.textContent = `Visited "${link.textContent.trim()}"`;
      }
    });
  });

  // Initial render
  renderProgress();
  renderChallenge();
})();
