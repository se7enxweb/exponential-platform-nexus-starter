(self["webpackChunk"] = self["webpackChunk"] || []).push([["ibexa-admin-ui-content-type-list-js"],{

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/admin.contenttype.copy.js":
/*!****************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/admin.contenttype.copy.js ***!
  \****************************************************************************************************/
/***/ (function() {

(function (global, doc, ibexa, Routing) {
  var copyButtons = doc.querySelectorAll('.ids-btn--copy-content-type');
  var copyContentType = function copyContentType(_ref) {
    var currentTarget = _ref.currentTarget;
    var contentTypeCopyForm = doc.querySelector('form[name="content_type_copy"]');
    var contentTypeIdentifierInput = contentTypeCopyForm.querySelector('#content_type_copy_content_type');
    var _currentTarget$datase = currentTarget.dataset,
      contentTypeId = _currentTarget$datase.contentTypeId,
      contentTypeIdentifier = _currentTarget$datase.contentTypeIdentifier,
      contentTypeGroupId = _currentTarget$datase.contentTypeGroupId;
    var formAction = Routing.generate('ibexa.content_type.copy', {
      contentTypeId: contentTypeId,
      contentTypeGroupId: contentTypeGroupId
    });
    contentTypeIdentifierInput.value = contentTypeIdentifier;
    contentTypeCopyForm.action = formAction;
    contentTypeCopyForm.submit();
  };
  copyButtons.forEach(function (copyButton) {
    return copyButton.addEventListener('click', copyContentType, false);
  });
})(window, window.document, window.ibexa, window.Routing);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/button.state.toggle.js":
/*!*************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/button.state.toggle.js ***!
  \*************************************************************************************************/
/***/ (function() {

function _toConsumableArray(r) { return _arrayWithoutHoles(r) || _iterableToArray(r) || _unsupportedIterableToArray(r) || _nonIterableSpread(); }
function _nonIterableSpread() { throw new TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _iterableToArray(r) { if ("undefined" != typeof Symbol && null != r[Symbol.iterator] || null != r["@@iterator"]) return Array.from(r); }
function _arrayWithoutHoles(r) { if (Array.isArray(r)) return _arrayLikeToArray(r); }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
(function (global, doc) {
  var SELECTOR_TABLE_CHECKBOX = '.ids-input--checkbox';
  var toggleForms = doc.querySelectorAll('.ibexa-toggle-btn-state');
  toggleForms.forEach(function (toggleForm) {
    var checkboxes = _toConsumableArray(toggleForm.querySelectorAll(".ibexa-table__cell--has-checkbox ".concat(SELECTOR_TABLE_CHECKBOX)));
    var buttonRemove = doc.querySelector(toggleForm.dataset.toggleButtonId);
    if (!buttonRemove) {
      return;
    }
    var toggleButtonState = function toggleButtonState() {
      var isAnythingSelected = checkboxes.some(function (el) {
        return el.checked;
      });
      buttonRemove.disabled = !isAnythingSelected;
    };
    toggleButtonState();
    checkboxes.forEach(function (checkbox) {
      return checkbox.addEventListener('change', toggleButtonState, false);
    });
  });
})(window, window.document);

/***/ })

},
/******/ function(__webpack_require__) { // webpackRuntimeModules
/******/ var __webpack_exec__ = function(moduleId) { return __webpack_require__(moduleId); }
/******/ var __webpack_exports__ = (__webpack_exec__("./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/button.state.toggle.js"), __webpack_exec__("./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/admin.contenttype.copy.js"));
/******/ }
]);