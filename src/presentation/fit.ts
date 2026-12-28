export const engineeringFitScript = `
  <script>
    (function () {
      // 0.0005 precision (~11 bisection steps) is <0.01px at 18px body size, well below subpixel layout rounding.
      var FIT_TOLERANCE = 0.0005;
      var lastFittedSize = new WeakMap();

      function allFit(elements) {
        for (var i = 0; i < elements.length; i += 1) {
          var element = elements[i];
          if (element.scrollHeight > element.clientHeight || element.scrollWidth > element.clientWidth) {
            return false;
          }
          // At fractional zoom, rounded dimensions can match despite a real scrollbar on either axis.
          if (element.tagName === 'PRE') {
            var left = element.scrollLeft;
            var top = element.scrollTop;
            element.scrollLeft = element.scrollWidth;
            element.scrollTop = element.scrollHeight;
            var scrollable = element.scrollLeft !== 0 || element.scrollTop !== 0;
            element.scrollLeft = left;
            element.scrollTop = top;
            if (scrollable) {
              return false;
            }
          }
        }
        return true;
      }

      function fit(card) {
        delete card.dataset.slideFit;
        card.style.removeProperty('height');
        card.style.setProperty('--slide-fit', '1');
        var style = getComputedStyle(card);
        var availableHeight = card.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
        card.style.setProperty('--slide-media-height', Math.max(0, availableHeight) + 'px');
        var elements = [card].concat(Array.from(card.querySelectorAll('pre, table')));
        if (allFit(elements)) {
          card.dataset.slideFit = '1';
          lastFittedSize.set(card, { width: card.clientWidth, height: card.clientHeight });
          return;
        }

        card.style.height = card.offsetHeight + 'px';
        var low = Number.EPSILON;
        var high = 1;
        card.style.setProperty('--slide-fit', String(low));
        if (!allFit(elements)) {
          card.style.setProperty('--slide-fit', '1');
          card.dataset.slideFit = 'overflow';
          lastFittedSize.set(card, { width: card.clientWidth, height: card.clientHeight });
          return;
        }

        while (high - low > FIT_TOLERANCE) {
          var next = (low + high) / 2;
          if (next === low || next === high) {
            break;
          }
          card.style.setProperty('--slide-fit', String(next));
          if (allFit(elements)) {
            low = next;
          } else {
            high = next;
          }
        }
        card.style.setProperty('--slide-fit', String(low));
        card.dataset.slideFit = String(low);
        lastFittedSize.set(card, { width: card.clientWidth, height: card.clientHeight });
      }

      function sizeChanged(card) {
        var previous = lastFittedSize.get(card);
        return !previous || previous.width !== card.clientWidth || previous.height !== card.clientHeight;
      }

      function start() {
        var cards = Array.from(document.querySelectorAll('.engineering-card'));
        var pending = new Set();
        var frame = null;
        function schedule(card) {
          pending.add(card);
          if (frame !== null) {
            return;
          }
          frame = requestAnimationFrame(function () {
            frame = null;
            var changed = Array.from(pending);
            pending.clear();
            changed.forEach(fit);
          });
        }
        function scheduleAll() {
          cards.forEach(schedule);
        }
        cards.forEach(function (card) {
          fit(card);
          new MutationObserver(function () {
            schedule(card);
          }).observe(card, {
            subtree: true,
            childList: true,
            characterData: true,
            attributes: true,
            attributeFilter: ['src', 'width', 'height']
          });
        });
        if (typeof ResizeObserver === 'function') {
          var observer = new ResizeObserver(function (entries) {
            entries.forEach(function (entry) {
              if (sizeChanged(entry.target)) {
                schedule(entry.target);
              }
            });
          });
          cards.forEach(function (card) {
            observer.observe(card);
          });
        }
        function mediaChanged(event) {
          if (event.target instanceof Element) {
            var card = event.target.closest('.engineering-card');
            if (card) {
              schedule(card);
            }
          }
        }
        document.addEventListener('load', mediaChanged, true);
        document.addEventListener('error', mediaChanged, true);
        document.addEventListener('impress:stepenter', function (event) {
          if (event.target instanceof Element) {
            var card = event.target.querySelector('.engineering-card');
            if (card && sizeChanged(card)) {
              schedule(card);
            }
          }
        });
        window.addEventListener('resize', scheduleAll);
        window.addEventListener('beforeprint', function () {
          cards.forEach(fit);
        });
        window.addEventListener('afterprint', scheduleAll);
        if (document.fonts) {
          document.fonts.ready.then(scheduleAll);
          document.fonts.addEventListener('loadingdone', scheduleAll);
        }
      }
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', start, { once: true });
      } else {
        start();
      }
    })();
  </script>
`;
