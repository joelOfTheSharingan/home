(function () {
  "use strict";

  var EYE_DISPLAY_MS = 3000;
  var GAME_URL = "games/expanded-chroma.html";
  var cycleTimer = null;

  function getContainers() {
    var scoped = document.querySelectorAll(
      "#sharingan-effect .eye-and-reflection-container"
    );
    return scoped.length
      ? scoped
      : document.querySelectorAll(".eye-and-reflection-container");
  }

  function showOnly(containers, index) {
    for (var i = 0; i < containers.length; i++) {
      containers[i].classList.toggle("active", i === index);
    }
  }

  function clearCycle() {
    if (cycleTimer !== null) {
      clearInterval(cycleTimer);
      cycleTimer = null;
    }
  }

  // Called from scripts/auth.js on a successful card-combination unlock.
  // Restarts the sequence from the FIRST eye, plays through every eye in
  // order, and only then redirects to the game.
  window.startSharinganCycle = function (onComplete) {
    var containers = getContainers();

    clearCycle();

    if (!containers.length) {
      if (typeof onComplete === "function") {
        onComplete();
      } else {
        window.location.href = GAME_URL;
      }
      return;
    }

    // Reset to the first eye (remove any mid-sequence state left from load).
    for (var i = 0; i < containers.length; i++) {
      containers[i].classList.remove("active");
    }
    // Force a reflow so the fade-in of the first eye restarts cleanly.
    void document.body.offsetWidth;

    var current = 0;

    var start = function () {
      showOnly(containers, 0);

      cycleTimer = setInterval(function () {
        if (current >= containers.length - 1) {
          // Last eye has been shown for a full beat: sequence complete.
          clearCycle();
          if (typeof onComplete === "function") {
            onComplete();
          } else {
            window.location.href = GAME_URL;
          }
          return;
        }

        current += 1;
        showOnly(containers, current);
      }, EYE_DISPLAY_MS);
    };

    if (window.requestAnimationFrame) {
      window.requestAnimationFrame(start);
    } else {
      start();
    }
  };

  // Standalone demos: keep the old endless cycling when the effect is
  // actually visible. On the homepage #sharingan-effect stays
  // display:none until unlock, so do NOT cycle invisibly here —
  // otherwise the sequence is already mid-way when it gets revealed.
  window.addEventListener("load", function () {
    var containers = getContainers();
    if (!containers.length) return;

    var effect = document.getElementById("sharingan-effect");
    if (effect && window.getComputedStyle(effect).display === "none") return;

    showOnly(containers, 0);

    var current = 0;
    clearCycle();
    cycleTimer = setInterval(function () {
      containers[current].classList.remove("active");
      current = (current + 1) % containers.length;
      containers[current].classList.add("active");
    }, EYE_DISPLAY_MS);
  });
})();
