(self["webpackChunk"] = self["webpackChunk"] || []).push([["ibexa-admin-ui-login-js"],{

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/admin.input.text.js":
/*!**********************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/admin.input.text.js ***!
  \**********************************************************************************************/
/***/ (function() {

(function (global, doc) {
  var INPUT_PADDING = 12;
  var EXTRA_SPACING = 6;
  var togglePasswordVisibility = function togglePasswordVisibility(event) {
    var passwordTogglerBtn = event.currentTarget;
    var passwordShowIcon = passwordTogglerBtn.querySelector('.ibexa-input-text-wrapper__password-show');
    var passwordHideIcon = passwordTogglerBtn.querySelector('.ibexa-input-text-wrapper__password-hide');
    var inputTextWrapper = passwordTogglerBtn.closest('.ibexa-input-text-wrapper');
    var input = inputTextWrapper.querySelector('.ibexa-input--text');
    if (input) {
      var inputTypeToSet = input.type === 'password' ? 'text' : 'password';
      input.type = inputTypeToSet;
      passwordShowIcon.classList.toggle('d-none');
      passwordHideIcon.classList.toggle('d-none');
    }
  };
  var clearText = function clearText(_ref) {
    var currentTarget = _ref.currentTarget;
    var inputWrapper = currentTarget.closest('.ibexa-input-text-wrapper');
    var input = inputWrapper.querySelector('.ibexa-input--text, .ibexa-input--date');
    input.value = '';
    input.dispatchEvent(new Event('input'));
    if (!input.readOnly) {
      input.select();
    }
    if (currentTarget.hasAttribute('data-send-form-after-clearing')) {
      currentTarget.closest('form').submit();
    }
  };
  var attachListenersToAllInputs = function attachListenersToAllInputs() {
    var inputClearBtns = doc.querySelectorAll("\n                .ibexa-input--text + .ibexa-input-text-wrapper__actions .ibexa-input-text-wrapper__action-btn--clear,\n                .ibexa-input--date + .ibexa-input-text-wrapper__actions .ibexa-input-text-wrapper__action-btn--clear\n        ");
    var passwordTogglerBtns = doc.querySelectorAll('.ibexa-input-text-wrapper__action-btn--password-toggler');
    inputClearBtns.forEach(function (clearBtn) {
      return clearBtn.addEventListener('click', clearText, false);
    });
    passwordTogglerBtns.forEach(function (passwordTogglerBtn) {
      return passwordTogglerBtn.addEventListener('click', togglePasswordVisibility, false);
    });
    recalculateStyling();
    attachListenersToMultilineInputs();
  };
  var recalculateInputStyling = function recalculateInputStyling(inputActionsContainer) {
    var textWrapper = inputActionsContainer.closest('.ibexa-input-text-wrapper');
    var inputType = textWrapper.classList.contains('ibexa-input-text-wrapper--multiline') ? 'textarea' : 'input';
    var input = textWrapper.querySelector(inputType);
    var _inputActionsContaine = inputActionsContainer.getBoundingClientRect(),
      actionsWidth = _inputActionsContaine.width;
    if (!input) {
      return;
    }
    if (input.type === 'number') {
      var hasValue = input.value !== '' || input.validity.badInput;
      input.style.paddingRight = hasValue ? "".concat(actionsWidth + EXTRA_SPACING, "px") : "".concat(INPUT_PADDING, "px");
      return;
    }
    input.style.paddingRight = "".concat(actionsWidth + INPUT_PADDING, "px");
  };
  var recalculateStyling = function recalculateStyling() {
    var inputActionsContainers = doc.querySelectorAll('.ibexa-input-text-wrapper__actions');
    inputActionsContainers.forEach(function (inputActionsContainer) {
      var inputActionsContainerObserver = new ResizeObserver(function () {
        recalculateInputStyling(inputActionsContainer);
      });
      inputActionsContainerObserver.observe(inputActionsContainer);
      recalculateInputStyling(inputActionsContainer);
    });
  };
  var attachListenersToMultilineInputs = function attachListenersToMultilineInputs() {
    var multilineInputWrappers = doc.querySelectorAll('.ibexa-input-text-wrapper.ibexa-input-text-wrapper--multiline');
    multilineInputWrappers.forEach(function (multilineInputWrapper) {
      var textareaComponent = multilineInputWrapper.querySelector('.ibexa-input--textarea');
      var textareaComponentObserver = new ResizeObserver(function () {
        toggleScrollbarStyles(multilineInputWrapper);
      });
      textareaComponentObserver.observe(textareaComponent);
      toggleScrollbarStyles(multilineInputWrapper);
    });
  };
  var toggleScrollbarStyles = function toggleScrollbarStyles(multilineInputWrapper) {
    var textareaComponent = multilineInputWrapper.querySelector('textarea');
    var scrollHeight = textareaComponent.scrollHeight,
      clientHeight = textareaComponent.clientHeight,
      offsetWidth = textareaComponent.offsetWidth,
      clientWidth = textareaComponent.clientWidth;
    var _global$getComputedSt = global.getComputedStyle(textareaComponent),
      overflowY = _global$getComputedSt.overflowY;
    var hasScrollbar = overflowY !== 'hidden' && scrollHeight > clientHeight;
    var scrollbarWidth = offsetWidth - clientWidth;
    multilineInputWrapper.classList.toggle('ibexa-input-text-wrapper--scrollbar-visible', hasScrollbar);
    multilineInputWrapper.style.setProperty('--scrollbar-width', "".concat(scrollbarWidth + EXTRA_SPACING, "px"));
  };
  doc.body.addEventListener('ibexa-inputs:added', attachListenersToAllInputs, false);
  doc.body.addEventListener('ibexa-inputs:recalculate-styling', recalculateStyling, false);
  attachListenersToAllInputs();
})(window, window.document);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/login.js":
/*!***********************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/login.js ***!
  \***********************************************************************************/
/***/ (function() {

(function (global, doc) {
  var AUTOFILL_TIMEOUT = 500;
  var loginBtn = doc.querySelector('.ibexa-login__btn--sign-in');
  var nameInput = doc.querySelector('.ibexa-login__input--name');
  var passwordInput = doc.querySelector('.ibexa-login__input--password');
  var toggleLoginBtnState = function toggleLoginBtnState() {
    var shouldBeDisabled = !nameInput.value || !passwordInput.value;
    loginBtn.toggleAttribute('disabled', shouldBeDisabled);
  };
  var handleAutofill = function handleAutofill() {
    var isNameInputAutofilled = nameInput.matches(':-webkit-autofill');
    var isPasswordInputAutofilled = nameInput.matches(':-webkit-autofill');
    var isAutofilled = isNameInputAutofilled && isPasswordInputAutofilled;
    if (isAutofilled) {
      loginBtn.removeAttribute('disabled');
    }
  };
  if (loginBtn) {
    nameInput.addEventListener('keyup', toggleLoginBtnState, false);
    nameInput.addEventListener('change', toggleLoginBtnState, false);
    passwordInput.addEventListener('keyup', toggleLoginBtnState, false);
    passwordInput.addEventListener('change', toggleLoginBtnState, false);
    toggleLoginBtnState();
    global.setTimeout(handleAutofill, AUTOFILL_TIMEOUT);
  }
})(window, window.document);

/***/ })

},
/******/ function(__webpack_require__) { // webpackRuntimeModules
/******/ var __webpack_exec__ = function(moduleId) { return __webpack_require__(__webpack_require__.s = moduleId); }
/******/ var __webpack_exports__ = (__webpack_exec__("./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/admin.input.text.js"), __webpack_exec__("./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/login.js"));
/******/ }
]);