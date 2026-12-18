/*
 * Click to load for Vimeo and Dailymotion videos (content/parts/video_click_player.tpl).
 *
 * The page carries a preview for each video: its poster or a local copy of its
 * thumbnail, a play button and the title, as a link to the video on the
 * service's site. Nothing is requested from the service until the visitor
 * plays it. This script turns the link into a button (Enter and Space work as
 * for any button) that puts the service's player in its place, starts it and
 * moves the focus to it. Without JavaScript the link stays a link.
 */
(function () {
    'use strict';

    var PATTERNS = {
        vimeo: { id: /^[0-9]+(\/[A-Za-z0-9]+)?$/, src: /^https:\/\/player\.vimeo\.com\/video\// },
        dailymotion: { id: /^[A-Za-z0-9]+$/, src: /^https:\/\/www\.dailymotion\.com\/embed\/video\// }
    };
    var ALLOW = 'autoplay; fullscreen; picture-in-picture; encrypted-media';

    function valid(player) {
        var service = player.getAttribute('data-exp-video-service') || '';
        var rule = PATTERNS[service];
        return !!rule && rule.id.test(player.getAttribute('data-exp-video-id') || '') &&
            rule.src.test(player.getAttribute('data-exp-video-src') || '');
    }

    function play(player, button) {
        if (player.classList.contains('is-loaded')) {
            return;
        }
        var frame = document.createElement('iframe');
        frame.src = player.getAttribute('data-exp-video-src');
        frame.title = player.getAttribute('data-exp-video-title') || button.getAttribute('aria-label') || '';
        frame.width = '770';
        frame.height = '433';
        frame.setAttribute('frameborder', '0');
        frame.setAttribute('allow', ALLOW);
        frame.setAttribute('allowfullscreen', '');
        frame.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
        button.parentNode.replaceChild(frame, button);
        player.classList.add('is-loaded');
        frame.focus();
    }

    function enhance(player) {
        if (player.getAttribute('data-exp-video-ready') === '1' || !valid(player)) {
            return;
        }
        var link = player.querySelector('a.js-exp-video-play');
        if (!link) {
            return;
        }
        player.setAttribute('data-exp-video-ready', '1');
        var button = document.createElement('button');
        button.type = 'button';
        button.className = link.className;
        button.setAttribute('aria-label', link.getAttribute('aria-label') || 'Play video');
        while (link.firstChild) {
            button.appendChild(link.firstChild);
        }
        link.parentNode.replaceChild(button, link);
        button.addEventListener('click', function () {
            play(player, button);
        });
    }

    function init(root) {
        Array.prototype.forEach.call((root || document).querySelectorAll('.js-exp-video'), enhance);
    }

    window.ExpVideoClick = { init: init };
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', function () { init(); });
    } else {
        init();
    }
})();
