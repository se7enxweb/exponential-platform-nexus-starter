(self["webpackChunk"] = self["webpackChunk"] || []).push([["ibexa-admin-ui-modal-location-trash-js"],{

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/admin.trash.js":
/*!*****************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/admin.trash.js ***!
  \*****************************************************************************************/
/***/ (function() {

function _toConsumableArray(r) { return _arrayWithoutHoles(r) || _iterableToArray(r) || _unsupportedIterableToArray(r) || _nonIterableSpread(); }
function _nonIterableSpread() { throw new TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _iterableToArray(r) { if ("undefined" != typeof Symbol && null != r[Symbol.iterator] || null != r["@@iterator"]) return Array.from(r); }
function _arrayWithoutHoles(r) { if (Array.isArray(r)) return _arrayLikeToArray(r); }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
(function (global, doc, ibexa, Translator) {
  var form = doc.querySelector('form[name="location_trash"]');
  var submitButton = form.querySelector('button[type="submit"]');
  var allOptions = form.querySelectorAll('.ibexa-modal__trash-option');
  var confirmCheckbox = form.querySelector('input[name="location_trash[confirm][]"]');
  var enableButton = function enableButton(button) {
    button.disabled = false;
    button.classList.remove('disabled');
  };
  var disableButton = function disableButton(button) {
    button.disabled = true;
    button.classList.add('disabled');
  };
  var refreshTrashModal = function refreshTrashModal(event) {
    var escapeHTML = ibexa.helpers.text.escapeHTML;
    var numberOfSubitems = event.detail.numberOfSubitems;
    var sendToTrashModal = document.querySelector('.ibexa-modal--trash-location');
    var modalBody = sendToTrashModal.querySelector('.modal-body');
    var modalSendToTrashButton = sendToTrashModal.querySelector('.modal-footer .ibexa-btn--confirm-send-to-trash');
    var contentName = sendToTrashModal.dataset.contentName;
    if (numberOfSubitems) {
      var message = Translator.trans(/* @Desc("Sending '%content%' and its %children_count% Content item(s) to Trash will also send the sub-items of this Location to Trash.") */'trash_container.modal.message_main', {
        content: escapeHTML(contentName),
        children_count: numberOfSubitems
      }, 'ibexa_content');
      modalBody.querySelector('.ibexa-modal__option-description').innerHTML = message;
    } else {
      var _message = Translator.trans(/* @Desc("Are you sure you want to send this Content item to Trash?") */'trash.modal.message', {}, 'ibexa_content');
      modalBody.innerHTML = _message;
      modalSendToTrashButton.removeAttribute('disabled');
      modalSendToTrashButton.classList.remove('disabled');
    }
  };
  doc.body.addEventListener('ibexa-trash-modal-refresh', refreshTrashModal, false);
  if (!confirmCheckbox) {
    enableButton(submitButton);
    return;
  }
  var toggleSubmitButton = function toggleSubmitButton() {
    var areAllOptionsChecked = _toConsumableArray(allOptions).every(function (option) {
      var inputs = _toConsumableArray(option.querySelectorAll('input'));
      var isInputChecked = function isInputChecked(input) {
        return input.checked;
      };
      return inputs.length === 0 || inputs.some(isInputChecked);
    });
    areAllOptionsChecked && confirmCheckbox.checked ? enableButton(submitButton) : disableButton(submitButton);
  };
  form.addEventListener('change', toggleSubmitButton, false);
})(window, window.document, window.ibexa, window.Translator);

/***/ })

},
/******/ function(__webpack_require__) { // webpackRuntimeModules
/******/ var __webpack_exec__ = function(moduleId) { return __webpack_require__(__webpack_require__.s = moduleId); }
/******/ var __webpack_exports__ = (__webpack_exec__("./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/admin.trash.js"));
/******/ }
]);