
      import { parseNumberRun } from "./number-parser.js";

      const DIGITS = Array.from({ length: 10 }, (_, i) => String(i));

      function isDigit(ch) {
        return ch >= "0" && ch <= "9";
      }

      function padLeft(str, len, ch = "0") {
        return str.length >= len ? str : ch.repeat(len - str.length) + str;
      }
      function padRight(str, len, ch = "0") {
        return str.length >= len ? str : str + ch.repeat(len - str.length);
      }

      function createDigitColumn(digitChar) {
        const col = document.createElement("span");
        col.className = "digit";
        const reel = document.createElement("span");
        reel.className = "reel";
        for (const d of DIGITS) {
          const s = document.createElement("span");
          s.textContent = d;
          reel.appendChild(s);
        }
        col.appendChild(reel);
        const start = isDigit(digitChar) ? Number(digitChar) : 0;
        setReelInstant(reel, start);
        col.dataset.current = String(start);
        return col;
      }

      function setReelInstant(reel, index) {
        const rowH = getRowHeight(reel);
        reel.style.transition = "none";
        reel.style.transform = `translateY(${-index * rowH}px)`;
        void reel.offsetHeight;
        reel.style.transition = "";
      }

      function prefersReducedMotion() {
        return window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches === true;
      }

      function ensureDigitStrip(reel) {
        if (reel.children.length === 10) return;
        reel.textContent = "";
        for (const digit of DIGITS) {
          const item = document.createElement("span");
          item.textContent = digit;
          reel.appendChild(item);
        }
      }

      function animateReelTo(reel, fromDigit, toDigit) {
        const start = Number(fromDigit);
        const end = Number(toDigit);
        const needWrap = end < start;

        if (reel._animationFrame) cancelAnimationFrame(reel._animationFrame);
        if (prefersReducedMotion()) {
          ensureDigitStrip(reel);
          setReelInstant(reel, end);
          return;
        }

        if (needWrap) {
          reel.textContent = "";
          for (let r = 0; r < 2; r++) {
            for (const d of DIGITS) {
              const s = document.createElement("span");
              s.textContent = d;
              reel.appendChild(s);
            }
          }
        } else {
          ensureDigitStrip(reel);
        }

        const rowH = getRowHeight(reel);
        setReelInstant(reel, start);

        reel._animationFrame = requestAnimationFrame(() => {
          const targetIndex = needWrap ? 10 + end : end;
          reel.style.transform = `translateY(${-targetIndex * rowH}px)`;
          reel._animationFrame = null;
        });
      }

      function getRowHeight(reel) {
        const first = reel.firstElementChild;
        if (first)
          return (
            first.getBoundingClientRect().height ||
            parseFloat(
              getComputedStyle(document.documentElement).getPropertyValue(
                "--digit-height"
              )
            )
          );
        return parseFloat(
          getComputedStyle(document.documentElement).getPropertyValue(
            "--digit-height"
          )
        );
      }

      function renderValue(container, valueStr, options = getParseOptions()) {
        container.textContent = "";
        const parsed = parseNumberRun(valueStr, options);

        const leftEl = document.createElement("span");
        leftEl.className = "left";
        leftEl.textContent = parsed.left;

        const numberEl = document.createElement("span");
        numberEl.className = "number";

        const intEl = document.createElement("span");
        intEl.className = "integer";
        for (const ch of parsed.ints) {
          intEl.appendChild(createDigitColumn(ch));
        }

        const sepEl = document.createElement("span");
        sepEl.className = "sep";
        if (parsed.fracs.length > 0 && parsed.sep)
          sepEl.textContent = parsed.sep;

        const fracEl = document.createElement("span");
        fracEl.className = "fraction";
        for (const ch of parsed.fracs) {
          fracEl.appendChild(createDigitColumn(ch));
        }

        numberEl.appendChild(intEl);
        if (parsed.fracs.length > 0 && parsed.sep) numberEl.appendChild(sepEl);
        numberEl.appendChild(fracEl);

        const rightEl = document.createElement("span");
        rightEl.className = "right";
        rightEl.textContent = " " + parsed.right;

        container.appendChild(leftEl);
        container.appendChild(numberEl);
        container.appendChild(rightEl);

        container._state = parsed;
      }

      function syncDigitColumns(wrapperEl, desiredCount) {
        const existing = Array.from(wrapperEl.querySelectorAll(".digit"));
        const currentCount = existing.length;

        if (currentCount < desiredCount) {
          const toAdd = desiredCount - currentCount;
          const frag = document.createDocumentFragment();
          for (let i = 0; i < toAdd; i++) {
            frag.appendChild(createDigitColumn("0"));
          }
          // Добавляем слева для выравнивания по правому краю
          wrapperEl.insertBefore(frag, wrapperEl.firstChild);
        } else if (currentCount > desiredCount) {
          const toRemove = currentCount - desiredCount;
          for (let i = 0; i < toRemove; i++) {
            if (wrapperEl.firstElementChild)
              wrapperEl.removeChild(wrapperEl.firstElementChild);
          }
        }
      }

      function animateTo(container, nextStr, options = getParseOptions()) {
        const prev = container._state || parseNumberRun("", options);
        const next = parseNumberRun(nextStr, options);

        // When one side has no number, render it as plain text rather than leaving stale zero reels.
        if (!prev.num || !next.num) {
          renderValue(container, nextStr, options);
          return;
        }

        const sep = next.sep || prev.sep || ",";
        const maxFrac = Math.max(prev.fracs.length, next.fracs.length);
        const maxInt = Math.max(prev.ints.length, next.ints.length);

        const prevInts = padLeft(prev.ints, maxInt, "0");
        const nextInts = padLeft(next.ints, maxInt, "0");
        const prevFracs = padRight(prev.fracs, maxFrac, "0");
        const nextFracs = padRight(next.fracs, maxFrac, "0");

        const leftEl = container.querySelector(".left");
        const rightEl = container.querySelector(".right");
        if (leftEl) leftEl.textContent = next.left;
        if (rightEl) rightEl.textContent = " " + next.right;

        const numberEl = container.querySelector(".number");
        let sepEl = container.querySelector(".sep");
        if (maxFrac > 0) {
          if (!sepEl) {
            sepEl = document.createElement("span");
            sepEl.className = "sep";
            const fracElPos = container.querySelector(".fraction");
            numberEl.insertBefore(sepEl, fracElPos);
          }
          sepEl.textContent = sep;
        } else if (sepEl) {
          sepEl.remove();
        }

        const intEl = container.querySelector(".integer");
        const fracEl = container.querySelector(".fraction");
        syncDigitColumns(intEl, maxInt);
        syncDigitColumns(fracEl, maxFrac);

        const intCols = Array.from(intEl.querySelectorAll(".digit"));
        const fracCols = Array.from(fracEl.querySelectorAll(".digit"));

        for (let i = 0; i < maxInt; i++) {
          const col = intCols[i];
          const reel = col.querySelector(".reel");
          const fromDigit = prevInts[i] || "0";
          const toDigit = nextInts[i] || "0";
          animateReelTo(reel, fromDigit, toDigit);
          col.dataset.current = toDigit;
        }
        // Скрываем ведущие нули
        let leading = true;
        for (let i = 0; i < intCols.length; i++) {
          const col = intCols[i];
          if (
            leading &&
            col.dataset.current === "0" &&
            i < intCols.length - 1
          ) {
            col.classList.add("zero");
          } else {
            leading = false;
            col.classList.remove("zero");
          }
        }
        for (let i = 0; i < maxFrac; i++) {
          const col = fracCols[i];
          const reel = col.querySelector(".reel");
          const fromDigit = prevFracs[i] || "0";
          const toDigit = nextFracs[i] || "0";
          animateReelTo(reel, fromDigit, toDigit);
          col.dataset.current = toDigit;
        }

        container._state = next;
      }

      function getParseOptions() {
        return {
          decimalSeparator: document.getElementById("decimal-separator")?.value ?? "auto"
        };
      }

      // Init
      const roller = document.getElementById("roller");
      const fromInput = document.getElementById("from");
      const toInput = document.getElementById("to");
      const decimalSeparator = document.getElementById("decimal-separator");
      const runBtn = document.getElementById("run");
      const announcement = document.getElementById("roller-announcement");

      renderValue(roller, fromInput.value, getParseOptions());

      let showing = "from";
      runBtn.addEventListener("click", () => {
        const target = showing === "from" ? toInput.value : fromInput.value;
        animateTo(roller, target, getParseOptions());
        showing = showing === "from" ? "to" : "from";
        if (announcement) announcement.textContent = target.trim() || "Пустое значение";
      });

      fromInput.addEventListener("input", () => {
        if (showing === "from") renderValue(roller, fromInput.value, getParseOptions());
      });
      toInput.addEventListener("input", () => {
        if (showing === "to") renderValue(roller, toInput.value, getParseOptions());
      });
      decimalSeparator.addEventListener("change", () => {
        const visibleValue = showing === "from" ? fromInput.value : toInput.value;
        renderValue(roller, visibleValue, getParseOptions());
      });
    