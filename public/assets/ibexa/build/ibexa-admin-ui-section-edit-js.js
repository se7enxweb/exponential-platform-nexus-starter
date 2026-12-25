(self["webpackChunk"] = self["webpackChunk"] || []).push([["ibexa-admin-ui-section-edit-js"],{

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/admin.section.edit.js":
/*!************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/admin.section.edit.js ***!
  \************************************************************************************************/
/***/ (function() {

function _toConsumableArray(r) { return _arrayWithoutHoles(r) || _iterableToArray(r) || _unsupportedIterableToArray(r) || _nonIterableSpread(); }
function _nonIterableSpread() { throw new TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _iterableToArray(r) { if ("undefined" != typeof Symbol && null != r[Symbol.iterator] || null != r["@@iterator"]) return Array.from(r); }
function _arrayWithoutHoles(r) { if (Array.isArray(r)) return _arrayLikeToArray(r); }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
(function (global, doc, ibexa) {
  var form = doc.querySelector('.ibexa-section-edit__form');
  var inputsToValidate = _toConsumableArray(form.querySelectorAll('.ibexa-input[required]'));
  var validateInput = function validateInput(input) {
    return ibexa.helpers.formValidation.validateIsEmptyField(input.closest('.form-group'));
  };
  var validateForm = function validateForm(event) {
    var isFormValid = inputsToValidate.map(validateInput).every(function (_ref) {
      var isValid = _ref.isValid;
      return isValid;
    });
    if (!isFormValid) {
      event.preventDefault();
      form.querySelector('.ibexa-input.is-invalid').focus();
    }
  };
  form.setAttribute('novalidate', true);
  form.addEventListener('submit', validateForm, false);
  inputsToValidate.forEach(function (input) {
    return input.addEventListener('blur', function () {
      return validateInput(input);
    }, false);
  });
})(window, window.document, window.ibexa);

/***/ })

},
/******/ function(__webpack_require__) { // webpackRuntimeModules
/******/ var __webpack_exec__ = function(moduleId) { return __webpack_require__(__webpack_require__.s = moduleId); }
/******/ var __webpack_exports__ = (__webpack_exec__("./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/admin.section.edit.js"));
/******/ }
]);