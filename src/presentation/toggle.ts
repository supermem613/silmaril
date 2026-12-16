export function engineeringToggleMarkup(defaultTheme: "dark" | "light" = "dark"): string {
  const isLight = defaultTheme === "light";
  const label = isLight ? "Dark mode" : "Light mode";
  const aria = isLight ? "Switch to dark mode" : "Switch to light mode";
  return `
  <div class="engineering-shell" data-theme="${defaultTheme}" data-default-theme="${defaultTheme}" data-attribute="theme">
    <button class="engineering-toggle" id="engineering-theme-toggle" type="button" aria-label="${aria}" aria-pressed="${isLight ? "true" : "false"}" title="${aria}">
      <span class="engineering-toggle__label">${label}</span>
    </button>
  </div>
`;
}

export function engineeringProgressMarkup(): string {
  return `
  <div class="engineering-slide-progress" data-slide-progress aria-live="polite" hidden>
    <span data-slide-progress-current>1</span> / <span data-slide-progress-total>1</span>
  </div>
  <button class="engineering-slide-cue engineering-slide-cue--previous" data-slide-cue-previous type="button" aria-label="Previous slide" hidden>&lsaquo;</button>
  <button class="engineering-slide-cue engineering-slide-cue--next" data-slide-cue-next type="button" aria-label="Next slide" hidden>&rsaquo;</button>
  <aside class="silmaril-presenter-panel" id="silmaril-presenter-panel" aria-label="Presenter notes" hidden>
    <div class="silmaril-presenter-header">
      <strong class="silmaril-presenter-slide-label" data-presenter-slide>Overview</strong>
      <span class="silmaril-presenter-next" data-presenter-next></span>
      <span class="silmaril-presenter-timer" data-presenter-timer>00:00</span>
      <button type="button" class="silmaril-presenter-btn" data-presenter-reset>Reset</button>
      <button type="button" class="silmaril-presenter-btn" data-presenter-close aria-label="Close presenter notes">Close (P)</button>
    </div>
    <div class="silmaril-presenter-notes" data-presenter-notes></div>
  </aside>
`;
}

export const engineeringToggleScript = `
  <script>
    (function () {
      var installTheme = function () {
        var storageKey = 'silmaril-engineering-theme';
        var shell = document.querySelector('.engineering-shell');
        var toggle = document.getElementById('engineering-theme-toggle');
        var cards = Array.prototype.slice.call(document.querySelectorAll('.engineering-card, .engineering-section'));
        if (shell && shell.parentElement !== document.body) {
          document.body.appendChild(shell);
        }
        var setTheme = function (theme) {
          var nextTheme = theme === 'light' ? 'light' : 'dark';
          if (shell) {
            shell.setAttribute('data-theme', nextTheme);
          }
          if (document.documentElement) {
            document.documentElement.setAttribute('data-theme', nextTheme);
          }
          if (document.body) {
            document.body.setAttribute('data-theme', nextTheme);
          }
          cards.forEach(function (card) {
            card.setAttribute('data-theme', nextTheme);
          });
          if (toggle) {
            toggle.setAttribute('aria-pressed', nextTheme === 'light' ? 'true' : 'false');
            toggle.setAttribute('aria-label', nextTheme === 'light' ? 'Switch to dark mode' : 'Switch to light mode');
            toggle.setAttribute('title', nextTheme === 'light' ? 'Switch to dark mode' : 'Switch to light mode');
            var label = toggle.querySelector('.engineering-toggle__label');
            if (label) {
              label.textContent = nextTheme === 'light' ? 'Dark mode' : 'Light mode';
            }
          }
        };
        var storedTheme = null;
        try {
          storedTheme = window.localStorage.getItem(storageKey);
        } catch (error) {
          storedTheme = null;
        }
        var defaultTheme = shell && shell.getAttribute('data-default-theme') === 'light' ? 'light' : 'dark';
        var activeTheme = storedTheme === 'light' || storedTheme === 'dark' ? storedTheme : defaultTheme;
        setTheme(activeTheme);
        var toggleTheme = function () {
          var nextTheme = shell && shell.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
          try {
            window.localStorage.setItem(storageKey, nextTheme);
          } catch (error) {
            // Keep the toggle deterministic even when storage is unavailable.
          }
          setTheme(nextTheme);
        };
        window.__silmarilControls = window.__silmarilControls || {};
        window.__silmarilControls.toggleTheme = toggleTheme;
        if (toggle) {
          toggle.addEventListener('click', toggleTheme);
        }
      };
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', installTheme, { once: true });
      } else {
        installTheme();
      }
    })();
  </script>
`;

export const engineeringNavigationScript = `
  <script>
    (function () {
      var installSlideTransitionPolicy = function () {
        window.impress.addPreStepLeavePlugin(function (event) {
          var current = event && event.target;
          var next = event && event.detail ? event.detail.next : null;
          if (current
            && next
            && !current.classList.contains('overview')
            && !next.classList.contains('overview')) {
            event.detail.transitionDuration = 0;
          }
        }, 10);
      };
      document.addEventListener('impress:init', installSlideTransitionPolicy, { once: true });

      var installNavigation = function () {
        var overview = document.querySelector('.step[data-id="overview"]');
        var slides = Array.prototype.slice.call(document.querySelectorAll('.step:not([data-id="overview"])'));
        var progress = document.querySelector('[data-slide-progress]');
        var progressCurrent = progress ? progress.querySelector('[data-slide-progress-current]') : null;
        var progressTotal = progress ? progress.querySelector('[data-slide-progress-total]') : null;
        var previousCue = document.querySelector('[data-slide-cue-previous]');
        var nextCue = document.querySelector('[data-slide-cue-next]');
        if (progress && progress.parentElement !== document.body) {
          document.body.appendChild(progress);
        }
        [previousCue, nextCue].forEach(function (cue) {
          if (cue && cue.parentElement !== document.body) {
            document.body.appendChild(cue);
          }
        });
        var goRelative = function (delta) {
          if (typeof window.impress !== 'function') {
            return;
          }
          if (delta < 0) {
            window.impress().prev();
          } else {
            window.impress().next();
          }
        };
        if (previousCue) {
          previousCue.addEventListener('click', function () {
            goRelative(-1);
          });
        }
        if (nextCue) {
          nextCue.addEventListener('click', function () {
            goRelative(1);
          });
        }
        var updateProgress = function () {
          if (!progress || !progressCurrent || !progressTotal) {
            return;
          }
          var active = document.querySelector('.step.active');
          var index = slides.indexOf(active);
          if (index < 0) {
            progress.setAttribute('hidden', '');
            if (previousCue) {
              previousCue.setAttribute('hidden', '');
            }
            if (nextCue) {
              nextCue.setAttribute('hidden', '');
            }
            return;
          }
          progressCurrent.textContent = String(index + 1);
          progressTotal.textContent = String(slides.length);
          progress.removeAttribute('hidden');
          if (previousCue) {
            if (index > 0) {
              previousCue.removeAttribute('hidden');
            } else {
              previousCue.setAttribute('hidden', '');
            }
          }
          if (nextCue) {
            if (index < slides.length - 1) {
              nextCue.removeAttribute('hidden');
            } else {
              nextCue.setAttribute('hidden', '');
            }
          }
        };
        var refreshScheduled = false;
        var scheduleGeometryRefresh = function () {
          if (refreshScheduled) {
            return;
          }
          refreshScheduled = true;
          window.requestAnimationFrame(function () {
            refreshScheduled = false;
            var active = document.querySelector('.step.active');
            if (active && typeof window.impress === 'function') {
              window.impress().goto(active, 0);
            }
          });
        };
        var goToOverview = function () {
          if (overview && typeof window.impress === 'function') {
            window.impress().goto(overview);
          }
        };
        var scheduleOverview = function () {
          window.requestAnimationFrame(function () {
            window.requestAnimationFrame(goToOverview);
          });
        };
        var pendingOverviewKey = null;
        var preserveBrowserRefresh = function (event) {
          if (event.key === 'F5' || event.code === 'F5') {
            event.stopImmediatePropagation();
          }
        };
        var handleNavigation = function (event) {
          if (event.key === 'Tab' || event.key === 'End') {
            event.preventDefault();
            event.stopImmediatePropagation();
            if (event.type === 'keydown') {
              scheduleOverview();
            }
            return;
          }
          if (event.type === 'keyup' && event.key === pendingOverviewKey) {
            event.preventDefault();
            event.stopImmediatePropagation();
            pendingOverviewKey = null;
            return;
          }
          var active = document.querySelector('.step.active');
          var lastSlide = slides[slides.length - 1];
          var movesForward = event.key === 'ArrowRight'
            || event.key === 'PageDown'
            || event.key === ' ';
          if (event.type === 'keydown' && active === lastSlide && movesForward) {
            event.preventDefault();
            event.stopImmediatePropagation();
            pendingOverviewKey = event.key;
            scheduleOverview();
          }
        };
        var openBoardStep = function (event) {
          if (!document.querySelector('.step.active[data-id="overview"]')) {
            return;
          }
          var target = event.target instanceof Element ? event.target : null;
          var step = target ? target.closest('.step:not(.overview)') : null;
          if (!step || typeof window.impress !== 'function') {
            return;
          }
          if (event.type === 'keydown' && event.key !== 'Enter') {
            return;
          }
          event.preventDefault();
          window.impress().goto(step);
        };
        slides.forEach(function (slide) {
          slide.setAttribute('role', 'button');
          slide.setAttribute('tabindex', '0');
        });
        var presenterPanel = document.getElementById('silmaril-presenter-panel');
        if (presenterPanel && presenterPanel.parentElement !== document.body) {
          document.body.appendChild(presenterPanel);
        }
        var presenterSlide = presenterPanel ? presenterPanel.querySelector('[data-presenter-slide]') : null;
        var presenterNext = presenterPanel ? presenterPanel.querySelector('[data-presenter-next]') : null;
        var presenterNotes = presenterPanel ? presenterPanel.querySelector('[data-presenter-notes]') : null;
        var presenterTimer = presenterPanel ? presenterPanel.querySelector('[data-presenter-timer]') : null;
        var presenterReset = presenterPanel ? presenterPanel.querySelector('[data-presenter-reset]') : null;
        var presenterClose = presenterPanel ? presenterPanel.querySelector('[data-presenter-close]') : null;
        var presenterStartedAt = Date.now();
        var presenterInterval = null;
        var formatElapsed = function (ms) {
          var totalSec = Math.max(0, Math.floor(ms / 1000));
          var mins = String(Math.floor(totalSec / 60)).padStart(2, '0');
          var secs = String(totalSec % 60).padStart(2, '0');
          return mins + ':' + secs;
        };
        var updatePresenter = function () {
          if (!presenterPanel || presenterPanel.hidden) {
            return;
          }
          var active = document.querySelector('.step.active');
          var activeIdx = slides.indexOf(active);
          if (presenterSlide) {
            var h2 = active ? active.querySelector('h2') : null;
            presenterSlide.textContent = activeIdx >= 0
              ? 'Slide ' + (activeIdx + 1) + '/' + slides.length + (h2 ? ' — ' + h2.textContent : '')
              : 'Overview';
          }
          if (presenterNext) {
            var nextSlide = activeIdx >= 0 && activeIdx + 1 < slides.length ? slides[activeIdx + 1] : null;
            var nextTitle = nextSlide ? nextSlide.querySelector('h2') : null;
            presenterNext.textContent = nextTitle ? 'Next: ' + nextTitle.textContent : '';
          }
          if (presenterNotes) {
            var tmpl = active ? active.querySelector('template.silmaril-slide-notes') : null;
            presenterNotes.innerHTML = tmpl ? tmpl.innerHTML : '<p class="silmaril-presenter-empty">No speaker notes for this slide.</p>';
          }
          if (presenterTimer) {
            presenterTimer.textContent = formatElapsed(Date.now() - presenterStartedAt);
          }
        };
        var togglePresenter = function () {
          if (!presenterPanel) {
            return;
          }
          presenterPanel.hidden = !presenterPanel.hidden;
          if (!presenterPanel.hidden) {
            updatePresenter();
            if (!presenterInterval) {
              presenterInterval = window.setInterval(function () {
                if (presenterTimer && !presenterPanel.hidden) {
                  presenterTimer.textContent = formatElapsed(Date.now() - presenterStartedAt);
                }
              }, 1000);
            }
          }
        };
        window.__silmarilControls = window.__silmarilControls || {};
        window.__silmarilControls.togglePresenter = togglePresenter;
        window.__silmarilControls.gotoOverview = function () {
          if (typeof window.impress === 'function') {
            window.impress().goto('overview');
          }
        };
        if (presenterReset) {
          presenterReset.addEventListener('click', function () {
            presenterStartedAt = Date.now();
            if (presenterTimer) {
              presenterTimer.textContent = '00:00';
            }
          });
        }
        if (presenterClose) {
          presenterClose.addEventListener('click', function () {
            if (presenterPanel) {
              presenterPanel.hidden = true;
            }
          });
        }
        window.addEventListener('keydown', function (event) {
          var target = event.target;
          var tag = target && target.tagName ? target.tagName.toLowerCase() : '';
          if (tag === 'input' || tag === 'textarea' || (target && target.isContentEditable)) {
            return;
          }
          if ((event.key === 'p' || event.key === 'P') && !event.ctrlKey && !event.metaKey && !event.altKey) {
            event.preventDefault();
            togglePresenter();
          }
        });
        document.addEventListener('impress:stepenter', updatePresenter);
        document.addEventListener('click', openBoardStep);
        document.addEventListener('keydown', openBoardStep);
        document.addEventListener('impress:stepenter', updateProgress);
        window.addEventListener('keydown', preserveBrowserRefresh, true);
        window.addEventListener('keydown', handleNavigation, true);
        window.addEventListener('keyup', handleNavigation, true);
        window.addEventListener('resize', scheduleGeometryRefresh);
        if (window.visualViewport) {
          window.visualViewport.addEventListener('resize', scheduleGeometryRefresh);
        }
        updateProgress();
      };
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', installNavigation, { once: true });
      } else {
        installNavigation();
      }
    })();
  </script>
`;
