/*
 * exp_app_store: the App Store's behaviour, plain JavaScript without a library. Each feature does nothing on a
 * page without its markup.
 *
 *   [data-appstore-scroll]    the previous and next buttons of a shelf scroll its row by one screen
 *   .a4-appstore-row          a shelf's row: dragged with the mouse, with a slider under it instead of a scroll bar
 *   [data-appstore-confirm]   a form that asks before it is sent (install, update, rollback)
 *   [data-ezx-busy]           a button that says it is working once its form is sent
 *   [data-appstore-progress]  a run's page follows the run: progress, the nodes, the log, until it ends
 *   .sidebar-control.left     the admin's left column tab opens and closes the store's navigation
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
(function () {
    'use strict';

    function ready(fn) {
        if (document.readyState !== 'loading') {
            fn();
        } else {
            document.addEventListener('DOMContentLoaded', fn);
        }
    }

    ready(function () {
        document.querySelectorAll('[data-appstore-scroll]').forEach(function (button) {
            var row = document.getElementById(button.getAttribute('aria-controls'));
            if (!row) {
                return;
            }
            var step = parseInt(button.getAttribute('data-appstore-scroll'), 10) || 1;
            var update = function () {
                var max = row.scrollWidth - row.clientWidth - 2;
                button.disabled = step < 0 ? row.scrollLeft <= 2 : row.scrollLeft >= max;
            };
            button.addEventListener('click', function () {
                row.scrollBy({ left: step * Math.max(200, row.clientWidth * 0.9), behavior: 'smooth' });
            });
            row.addEventListener('scroll', update, { passive: true });
            window.addEventListener('resize', update);
            update();
        });

        document.querySelectorAll('.a4-appstore-row').forEach(shelfSlider);

        document.querySelectorAll('form[data-appstore-confirm]').forEach(function (form) {
            form.addEventListener('submit', function (event) {
                if (!window.confirm(form.getAttribute('data-appstore-confirm'))) {
                    event.preventDefault();
                    return;
                }
                var busy = form.querySelector('[data-ezx-busy]');
                if (busy) {
                    busy.textContent = busy.getAttribute('data-ezx-busy');
                    window.setTimeout(function () { busy.disabled = true; }, 0);
                }
            });
        });

        followLeftColumnTab();

        var progress = document.querySelector('[data-appstore-progress].is-running');
        if (progress) {
            follow(progress);
        }
    });

    /*
     * The store's own navigation (#appstore-nav) is the page's left column: the admin's left column tab
     * (.sidebar-control.left, admin4's ezadmin_menubar.js) opens and closes it, and the frame remembers the choice
     * (the preference admin_left_sidebar). The frame marks the tab with "rotate" while its column shows; the store
     * follows that mark, and names its navigation as what the tab controls.
     */
    function followLeftColumnTab() {
        var store = document.querySelector('.a4-appstore');
        var nav = document.getElementById('appstore-nav');
        var tab = document.querySelector('.sidebar-control.left');
        if (!store || !nav || !tab) {
            return;
        }
        var sync = function (open) {
            store.classList.toggle('is-nav-open', open);
            store.classList.toggle('is-nav-collapsed', !open);
            tab.setAttribute('aria-controls', 'appstore-nav');
            tab.setAttribute('aria-expanded', open ? 'true' : 'false');
        };
        // the saved choice first (the frame writes it on <html>), then the tab's mark as it changes
        sync(document.documentElement.getAttribute('data-a4-pref-admin-left-sidebar') !== '0');
        if (window.MutationObserver) {
            new MutationObserver(function () {
                sync(tab.classList.contains('rotate'));
            }).observe(tab, { attributes: true, attributeFilter: ['class'] });
        }
    }

    function follow(box) {
        var url = box.getAttribute('data-appstore-progress');
        var next = parseInt(box.getAttribute('data-appstore-next'), 10) || 0;
        var log = document.getElementById('appstore-log');
        var text = box.querySelector('.a4-appstore-progress-text');
        var meter = box.querySelector('progress');
        var tick = function () {
            fetch(url + '/(from)/' + next, { credentials: 'same-origin', headers: { 'Accept': 'application/json' } })
                .then(function (response) {
                    if (!response.ok) {
                        throw new Error('HTTP ' + response.status);
                    }
                    return response.json();
                })
                .then(function (run) {
                    if (run.log && log) {
                        var atEnd = log.scrollTop + log.clientHeight >= log.scrollHeight - 8;
                        log.appendChild(document.createTextNode(run.log));
                        if (atEnd) {
                            log.scrollTop = log.scrollHeight;
                        }
                    }
                    next = run.next;
                    if (run.progress) {
                        text.textContent = run.progress.message + ' (' + run.progress.done + '/' + run.progress.total + ')';
                        meter.max = Math.max(1, run.progress.total);
                        meter.value = run.progress.done;
                    }
                    if (run.status === 'queued' || run.status === 'running') {
                        window.setTimeout(tick, 2000);
                    } else {
                        // the run ended: the page again, with the nodes' results and the rollback button
                        window.location.reload();
                    }
                })
                .catch(function () {
                    window.setTimeout(tick, 5000);
                });
        };
        window.setTimeout(tick, 1500);
    }

    /**
     * A shelf's row without the browser's scroll bar: the row is dragged sideways with the mouse (touch keeps its own
     * swipe), and a slider under it shows where the row is and how much of it is in view. Its thumb is dragged, the
     * track is clicked to jump there, and the keyboard moves it (arrows, Page Up/Down, Home, End). The row's edges fade
     * where there is more to see. The slider is built here, so a page without the script keeps the plain scroll bar.
     */
    function shelfSlider(row) {
        if (!row.id || row.getAttribute('data-appstore-slider') === 'on') {
            return;
        }
        row.setAttribute('data-appstore-slider', 'on');
        var shelf = row.closest('.a4-appstore-shelf');
        var title = shelf ? shelf.querySelector('h2') : null;
        var track = document.createElement('div');
        track.className = 'a4-appstore-slider';
        var thumb = document.createElement('div');
        thumb.className = 'a4-appstore-slider-thumb';
        thumb.setAttribute('role', 'slider');
        thumb.setAttribute('tabindex', '0');
        thumb.setAttribute('aria-controls', row.id);
        thumb.setAttribute('aria-orientation', 'horizontal');
        thumb.setAttribute('aria-valuemin', '0');
        thumb.setAttribute('aria-valuemax', '100');
        thumb.setAttribute('aria-label', (title ? title.textContent.trim() + ': ' : '') + 'scroll');
        track.appendChild(thumb);
        row.parentNode.insertBefore(track, row.nextSibling);

        var overflow = function () { return Math.max(0, row.scrollWidth - row.clientWidth); };
        var frame = 0;
        var update = function () {
            frame = 0;
            var max = overflow();
            var on = max > 2;
            track.hidden = !on;
            row.classList.toggle('is-scrollable', on);
            var pos = on ? Math.min(1, Math.max(0, row.scrollLeft / max)) : 0;
            row.classList.toggle('has-more-start', on && row.scrollLeft > 2);
            row.classList.toggle('has-more-end', on && row.scrollLeft < max - 2);
            var size = on ? Math.max(12, Math.min(100, row.clientWidth / row.scrollWidth * 100)) : 100;
            track.style.setProperty('--appstore-thumb-size', size.toFixed(2) + '%');
            track.style.setProperty('--appstore-thumb-pos', pos.toFixed(4));
            thumb.setAttribute('aria-valuenow', String(Math.round(pos * 100)));
        };
        var schedule = function () {
            if (!frame) {
                frame = window.requestAnimationFrame(update);
            }
        };
        row.addEventListener('scroll', schedule, { passive: true });
        window.addEventListener('resize', schedule);
        if (window.ResizeObserver) {
            new ResizeObserver(schedule).observe(row);
        }
        row.querySelectorAll('img').forEach(function (img) { img.addEventListener('load', schedule); });

        // the row dragged with the mouse; a drag is not a click on the card under it
        var drag = null;
        var swallowClick = false;
        row.addEventListener('dragstart', function (event) { event.preventDefault(); });
        row.addEventListener('pointerdown', function (event) {
            if (event.pointerType !== 'mouse' || event.button !== 0 || overflow() <= 2) {
                return;
            }
            drag = { x: event.clientX, left: row.scrollLeft, moved: false, id: event.pointerId };
        });
        window.addEventListener('pointermove', function (event) {
            if (!drag || event.pointerId !== drag.id) {
                return;
            }
            var dx = event.clientX - drag.x;
            if (!drag.moved && Math.abs(dx) > 5) {
                drag.moved = true;
                row.classList.add('is-dragging');
            }
            if (drag.moved) {
                row.scrollLeft = drag.left - dx;
            }
        });
        var endDrag = function (event) {
            if (!drag || event.pointerId !== drag.id) {
                return;
            }
            swallowClick = drag.moved;
            drag = null;
            if (row.classList.contains('is-dragging')) {
                row.classList.remove('is-dragging');
                snapNear();
            }
        };
        window.addEventListener('pointerup', endDrag);
        window.addEventListener('pointercancel', endDrag);
        row.addEventListener('click', function (event) {
            if (swallowClick) {
                event.preventDefault();
                event.stopPropagation();
                swallowClick = false;
            }
        }, true);
        // after a drag the row settles on the nearest card, as the arrows and a swipe do
        var snapNear = function () {
            var first = row.firstElementChild;
            if (!first) {
                return;
            }
            var step = first.getBoundingClientRect().width + (parseFloat(getComputedStyle(row).columnGap) || 0);
            if (step > 0) {
                var max = overflow();
                var to = Math.round(row.scrollLeft / step) * step;
                // the last card ends the row: near the end, the end
                row.scrollTo({ left: row.scrollLeft > max - step / 2 ? max : Math.min(to, max), behavior: 'smooth' });
            }
        };

        // the slider: drag the thumb, click the track, or use the keyboard
        var slide = null;
        thumb.addEventListener('pointerdown', function (event) {
            if (event.button !== 0) {
                return;
            }
            event.preventDefault();
            event.stopPropagation();
            thumb.setPointerCapture(event.pointerId);
            slide = { x: event.clientX, left: row.scrollLeft };
            track.classList.add('is-dragging');
            row.classList.add('is-dragging');
            thumb.focus({ preventScroll: true });
        });
        thumb.addEventListener('pointermove', function (event) {
            if (!slide) {
                return;
            }
            var room = track.clientWidth - thumb.offsetWidth;
            if (room > 0) {
                row.scrollLeft = slide.left + ( event.clientX - slide.x ) / room * overflow();
            }
        });
        var endSlide = function () {
            if (slide) {
                slide = null;
                track.classList.remove('is-dragging');
                row.classList.remove('is-dragging');
                snapNear();
            }
        };
        thumb.addEventListener('pointerup', endSlide);
        thumb.addEventListener('pointercancel', endSlide);
        track.addEventListener('pointerdown', function (event) {
            if (event.target !== track || event.button !== 0) {
                return;
            }
            var box = track.getBoundingClientRect();
            var room = box.width - thumb.offsetWidth;
            var at = room > 0 ? ( event.clientX - box.left - thumb.offsetWidth / 2 ) / room : 0;
            row.scrollTo({ left: Math.min(1, Math.max(0, at)) * overflow(), behavior: 'smooth' });
        });
        thumb.addEventListener('keydown', function (event) {
            var page = Math.max(200, row.clientWidth * 0.9);
            var to = { ArrowLeft: row.scrollLeft - 120, ArrowRight: row.scrollLeft + 120, PageUp: row.scrollLeft - page,
                       PageDown: row.scrollLeft + page, Home: 0, End: overflow() }[event.key];
            if (to !== undefined) {
                event.preventDefault();
                row.scrollTo({ left: to, behavior: 'smooth' });
            }
        });
        update();
    }
})();
