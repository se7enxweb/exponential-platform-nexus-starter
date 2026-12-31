/*
 * The administration when the layouts are stored by Exponential, which cannot take all changes from here.
 *
 * A change which the server refuses shows the reason instead of nothing.
 */
(function () {
  'use strict';

  var send = window.fetch;

  function meta(name) {
    var element = document.querySelector('meta[name="nglayouts-storage-' + name + '"]');

    return element ? element.content : '';
  }

  function add(parent, tag, className, text) {
    var element = document.createElement(tag);
    element.className = className;
    element.textContent = text || '';
    parent.appendChild(element);

    return element;
  }

  // The page may already show the change, so it is loaded again
  function show(message) {
    if (document.querySelector('.storage-refusal')) { return; }

    var mask = add(document.querySelector('.ng-layouts-app') || document.body, 'div', 'nl-modal-mask storage-refusal');
    var modal = add(add(mask, 'div', 'nl-modal-container'), 'div', 'nl-modal');
    modal.setAttribute('role', 'alertdialog');
    modal.setAttribute('aria-label', meta('title'));
    add(modal, 'div', 'nl-modal-head', meta('title'));
    add(add(modal, 'div', 'nl-modal-body'), 'p', '', message);

    var button = add(add(modal, 'div', 'nl-modal-actions'), 'button', 'nl-btn nl-btn-primary', 'OK');
    button.type = 'button';
    button.addEventListener('click', function () { window.location.reload(); });
    button.focus();
  }

  window.fetch = function () {
    return send.apply(window, arguments).then(function (response) {
      var type = response.headers.get('Content-Type') || '';
      if (response.status !== 422 || type.indexOf('application/json') !== 0) { return response; }

      return response.json().then(function (data) {
        show(data.message || '');

        return new Response('', { status: 422 });
      });
    });
  };
}());
