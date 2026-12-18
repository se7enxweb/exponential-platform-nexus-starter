(self["webpackChunk"] = self["webpackChunk"] || []).push([["ibexa-admin-ui-dashboard-js"],{

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/admin.version.edit.conflict.js":
/*!*********************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/admin.version.edit.conflict.js ***!
  \*********************************************************************************************************/
/***/ (function() {

(function (global, doc, bootstrap, ibexa, Translator, Routing) {
  var editVersion = function editVersion(event) {
    var showErrorNotification = ibexa.helpers.notification.showErrorNotification;
    var _event$currentTarget$ = event.currentTarget.dataset,
      contentDraftEditUrl = _event$currentTarget$.contentDraftEditUrl,
      versionHasConflictUrl = _event$currentTarget$.versionHasConflictUrl,
      contentId = _event$currentTarget$.contentId,
      languageCode = _event$currentTarget$.languageCode;
    var checkEditPermissionLink = Routing.generate('ibexa.content.check_edit_permission', {
      contentId: contentId,
      languageCode: languageCode
    });
    var errorMessage = Translator.trans(/* @Desc("You don't have permission to edit this Content item") */'content.edit.permission.error', {}, 'ibexa_content');
    var handleCanEditCheck = function handleCanEditCheck(response) {
      if (response.canEdit) {
        return fetch(versionHasConflictUrl, {
          mode: 'same-origin',
          credentials: 'same-origin'
        });
      }
      throw new Error(errorMessage);
    };
    var handleVersionDraftConflict = function handleVersionDraftConflict(response) {
      // Status 409 means that a draft conflict has occurred and the modal must be displayed.
      // Otherwise we can go to Content Item edit page.
      if (response.status === 409) {
        doc.querySelector('#edit-conflicted-draft').href = contentDraftEditUrl;
        bootstrap.Modal.getOrCreateInstance(doc.querySelector('#version-conflict-modal')).show();
      }
      if (response.status === 403) {
        response.text().then(showErrorNotification);
      }
      if (response.status === 200) {
        global.location.href = contentDraftEditUrl;
      }
    };
    event.preventDefault();
    fetch(checkEditPermissionLink, {
      mode: 'same-origin',
      credentials: 'same-origin'
    }).then(ibexa.helpers.request.getJsonFromResponse).then(handleCanEditCheck).then(handleVersionDraftConflict).catch(showErrorNotification);
  };
  doc.querySelectorAll('.ibexa-btn--content-draft-edit').forEach(function (button) {
    return button.addEventListener('click', editVersion, false);
  });
})(window, window.document, window.bootstrap, window.ibexa, window.Translator, window.Routing);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/button.content.edit.js":
/*!*************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/button.content.edit.js ***!
  \*************************************************************************************************/
/***/ (function() {

(function (global, doc, bootstrap, ibexa, Translator, Routing) {
  var FORM_EDIT = 'form.ibexa-edit-content-form';
  var showErrorNotification = ibexa.helpers.notification.showErrorNotification;
  var editVersion = function editVersion(event) {
    var versionEditForm = doc.querySelector(FORM_EDIT);
    var versionEditFormName = versionEditForm.name;
    var _event$currentTarget$ = event.currentTarget.dataset,
      contentId = _event$currentTarget$.contentId,
      versionNo = _event$currentTarget$.versionNo,
      languageCode = _event$currentTarget$.languageCode,
      withConfirm = _event$currentTarget$.withConfirm;
    var contentInfoInput = versionEditForm.querySelector("input[name=\"".concat(versionEditFormName, "[content_info]\"]"));
    var versionInfoContentInfoInput = versionEditForm.querySelector("input[name=\"".concat(versionEditFormName, "[version_info][content_info]\"]"));
    var versionInfoVersionNoInput = versionEditForm.querySelector("input[name=\"".concat(versionEditFormName, "[version_info][version_no]\"]"));
    var languageInput = versionEditForm.querySelector("#".concat(versionEditFormName, "_language_").concat(languageCode));
    var checkVersionDraftLink = Routing.generate('ibexa.version_draft.has_no_conflict', {
      contentId: contentId,
      languageCode: languageCode
    });
    var checkEditPermissionLink = Routing.generate('ibexa.content.check_edit_permission', {
      contentId: contentId,
      languageCode: languageCode
    });
    var errorMessage = Translator.trans(/* @Desc("You don't have permission to edit this Content item") */'content.edit.permission.error', {}, 'ibexa_content');
    var submitVersionEditForm = function submitVersionEditForm() {
      contentInfoInput.value = contentId;
      versionInfoContentInfoInput.value = contentId;
      versionInfoVersionNoInput.value = versionNo !== undefined ? versionNo : null;
      languageInput.checked = true;
      versionEditForm.submit();
    };
    var addDraft = function addDraft() {
      submitVersionEditForm();
      bootstrap.Modal.getOrCreateInstance(doc.querySelector('#version-draft-conflict-modal')).hide();
    };
    var showModal = function showModal(modalHtml) {
      var wrapper = doc.querySelector('.ibexa-modal-wrapper');
      wrapper.innerHTML = modalHtml;
      var conflictModal = doc.querySelector('#version-draft-conflict-modal');
      var addDraftButton = wrapper.querySelector('.ibexa-btn--add-draft');
      if (addDraftButton) {
        addDraftButton.addEventListener('click', addDraft, false);
      }
      wrapper.querySelectorAll('.ibexa-btn--prevented').forEach(function (btn) {
        return btn.addEventListener('click', function (wrapperBtnEvent) {
          return wrapperBtnEvent.preventDefault();
        }, false);
      });
      bootstrap.Modal.getOrCreateInstance(conflictModal).show();
      conflictModal.addEventListener('hide.bs.modal', function () {
        doc.body.dispatchEvent(new CustomEvent('ibexa:edit-content-reset-language-selector'));
      });
    };
    var handleCanEditCheck = function handleCanEditCheck(response) {
      if (response.canEdit) {
        return fetch(checkVersionDraftLink, {
          mode: 'same-origin',
          credentials: 'same-origin'
        });
      }
      throw new Error(errorMessage);
    };
    var handleDraftConflict = function handleDraftConflict(response) {
      // Status 409 means that a draft conflict has occurred and the modal must be displayed.
      // Otherwise we can go to Content Item edit page.
      if (response.status === 409) {
        response.text().then(showModal);
      } else if (response.status === 403) {
        response.text().then(showErrorNotification);
      } else if (response.status === 200) {
        if (!withConfirm) {
          submitVersionEditForm();
        }
      }
    };
    event.preventDefault();
    fetch(checkEditPermissionLink, {
      mode: 'same-origin',
      credentials: 'same-origin'
    }).then(ibexa.helpers.request.getJsonFromResponse).then(handleCanEditCheck).then(handleDraftConflict).catch(showErrorNotification);
  };
  doc.querySelectorAll('.ibexa-btn--content-edit').forEach(function (button) {
    return button.addEventListener('click', editVersion, false);
  });
})(window, window.document, window.bootstrap, window.ibexa, window.Translator, window.Routing);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/button.translation.edit.js":
/*!*****************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/button.translation.edit.js ***!
  \*****************************************************************************************************/
/***/ (function() {

function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function _classCallCheck(a, n) { if (!(a instanceof n)) throw new TypeError("Cannot call a class as a function"); }
function _defineProperties(e, r) { for (var t = 0; t < r.length; t++) { var o = r[t]; o.enumerable = o.enumerable || !1, o.configurable = !0, "value" in o && (o.writable = !0), Object.defineProperty(e, _toPropertyKey(o.key), o); } }
function _createClass(e, r, t) { return r && _defineProperties(e.prototype, r), t && _defineProperties(e, t), Object.defineProperty(e, "prototype", { writable: !1 }), e; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == _typeof(i) ? i : i + ""; }
function _toPrimitive(t, r) { if ("object" != _typeof(t) || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r || "default"); if ("object" != _typeof(i)) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }
(function (global, doc, ibexa) {
  var EditTranslation = /*#__PURE__*/function () {
    "use strict";

    function EditTranslation(config) {
      _classCallCheck(this, EditTranslation);
      this.container = config.container;
      this.toggler = config.container.querySelector('.ibexa-btn--translations-list-toggler');
      this.extraActionsContainer = config.container.querySelector('.ibexa-extra-actions');
      this.closeBtn = config.container.querySelector('.ibexa-extra-actions__close-btn');
      this.confirmBtn = config.container.querySelector('.ibexa-extra-actions__confirm-btn');
      this.languagesBtns = config.container.querySelectorAll('.ibexa-btn--select-language');
      this.backdrop = config.backdrop;
      this.tableNode = null;
      this.hideExtraActionPanel = this.hideExtraActionPanel.bind(this);
      this.showExtraActionPanel = this.showExtraActionPanel.bind(this);
      this.setActiveLanguage = this.setActiveLanguage.bind(this);
      this.resetLanguageSelector = this.resetLanguageSelector.bind(this);
      this.setPosition = this.setPosition.bind(this);
    }
    return _createClass(EditTranslation, [{
      key: "setPosition",
      value: function setPosition() {
        var topOffset = parseInt(this.extraActionsContainer.dataset.topOffset, 10);
        var topPosition = window.scrollY > topOffset ? 0 : topOffset - window.scrollY;
        var height = window.scrollY > topOffset ? window.innerHeight : window.innerHeight + window.scrollY - topOffset;
        this.extraActionsContainer.style.top = "".concat(topPosition, "px");
        this.extraActionsContainer.style.height = "".concat(height, "px");
      }
    }, {
      key: "hideExtraActionPanel",
      value: function hideExtraActionPanel() {
        if (this.tableNode) {
          this.tableNode.classList.add('ibexa-table--last-column-sticky');
          this.tableNode = null;
        }
        this.backdrop.hide();
        this.extraActionsContainer.classList.add('ibexa-extra-actions--hidden');
        this.closeBtn.removeEventListener('click', this.hideExtraActionPanel, false);
      }
    }, {
      key: "showExtraActionPanel",
      value: function showExtraActionPanel(_ref) {
        var currentTarget = _ref.currentTarget;
        this.extraActionsContainer.classList.remove('ibexa-extra-actions--hidden');
        this.tableNode = currentTarget.closest('.ibexa-table--last-column-sticky');
        if (this.tableNode) {
          this.tableNode.classList.remove('ibexa-table--last-column-sticky');
        }
        this.setPosition();
        this.backdrop.show();
        this.closeBtn.addEventListener('click', this.hideExtraActionPanel, false);
        ibexa.helpers.tooltips.hideAll();
      }
    }, {
      key: "setActiveLanguage",
      value: function setActiveLanguage(event) {
        var _event$currentTarget$ = event.currentTarget.dataset,
          contentId = _event$currentTarget$.contentId,
          languageCode = _event$currentTarget$.languageCode;
        this.confirmBtn.dataset.contentId = contentId;
        this.confirmBtn.dataset.languageCode = languageCode;
        this.confirmBtn.disabled = false;
        this.languagesBtns.forEach(function (btn) {
          return btn.classList.remove('ibexa-btn--active');
        });
        event.currentTarget.classList.add('ibexa-btn--active');
      }
    }, {
      key: "resetLanguageSelector",
      value: function resetLanguageSelector() {
        this.confirmBtn.dataset.contentId = null;
        this.confirmBtn.dataset.languageCode = null;
        this.confirmBtn.disabled = true;
        this.languagesBtns.forEach(function (btn) {
          return btn.classList.remove('ibexa-btn--active');
        });
      }
    }, {
      key: "init",
      value: function init() {
        var _this = this;
        this.toggler.addEventListener('click', this.showExtraActionPanel, false);
        this.languagesBtns.forEach(function (btn) {
          btn.addEventListener('click', _this.setActiveLanguage, false);
        });
        document.body.addEventListener('ibexa:edit-content-reset-language-selector', this.resetLanguageSelector, false);
      }
    }]);
  }();
  var translationSelectors = doc.querySelectorAll('.ibexa-translation-selector');
  translationSelectors.forEach(function (translationSelector) {
    var backdrop = new ibexa.core.Backdrop();
    var editTranslation = new EditTranslation({
      container: translationSelector,
      backdrop: backdrop
    });
    editTranslation.init();
  });
})(window, document, window.ibexa);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/cotf/create.js":
/*!*****************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/cotf/create.js ***!
  \*****************************************************************************************/
/***/ (function() {

function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function ownKeys(e, r) { var t = Object.keys(e); if (Object.getOwnPropertySymbols) { var o = Object.getOwnPropertySymbols(e); r && (o = o.filter(function (r) { return Object.getOwnPropertyDescriptor(e, r).enumerable; })), t.push.apply(t, o); } return t; }
function _objectSpread(e) { for (var r = 1; r < arguments.length; r++) { var t = null != arguments[r] ? arguments[r] : {}; r % 2 ? ownKeys(Object(t), !0).forEach(function (r) { _defineProperty(e, r, t[r]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys(Object(t)).forEach(function (r) { Object.defineProperty(e, r, Object.getOwnPropertyDescriptor(t, r)); }); } return e; }
function _defineProperty(e, r, t) { return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, { value: t, enumerable: !0, configurable: !0, writable: !0 }) : e[r] = t, e; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == _typeof(i) ? i : i + ""; }
function _toPrimitive(t, r) { if ("object" != _typeof(t) || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r || "default"); if ("object" != _typeof(i)) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }
(function (global, doc, ibexa, React, ReactDOMClient, Translator, Routing) {
  var btns = doc.querySelectorAll('.ibexa-btn--cotf-create');
  var udwContainer = doc.getElementById('react-udw');
  var udwRoot = null;
  var closeUDW = function closeUDW() {
    return udwRoot.unmount();
  };
  var onConfirm = function onConfirm(items) {
    closeUDW();
    global.location.href = Routing.generate('ibexa.content.view', {
      contentId: items[0].ContentInfo.Content._id,
      locationId: items[0].id
    });
  };
  var onCancel = function onCancel() {
    return closeUDW();
  };
  var openUDW = function openUDW(event) {
    event.preventDefault();
    var config = JSON.parse(event.currentTarget.dataset.udwConfig);
    var title = Translator.trans(/* @Desc("Create content") */'dashboard.create.title', {}, 'ibexa_universal_discovery_widget');
    udwRoot = ReactDOMClient.createRoot(udwContainer);
    udwRoot.render(React.createElement(ibexa.modules.UniversalDiscovery, _objectSpread({
      onConfirm: onConfirm,
      onCancel: onCancel,
      title: title,
      activeTab: 'create',
      multiple: false
    }, config)));
  };
  btns.forEach(function (btn) {
    return btn.addEventListener('click', openUDW, false);
  });
})(window, window.document, window.ibexa, window.React, window.ReactDOMClient, window.Translator, window.Routing);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/udw/browse.js":
/*!****************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/udw/browse.js ***!
  \****************************************************************************************/
/***/ (function() {

function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function ownKeys(e, r) { var t = Object.keys(e); if (Object.getOwnPropertySymbols) { var o = Object.getOwnPropertySymbols(e); r && (o = o.filter(function (r) { return Object.getOwnPropertyDescriptor(e, r).enumerable; })), t.push.apply(t, o); } return t; }
function _objectSpread(e) { for (var r = 1; r < arguments.length; r++) { var t = null != arguments[r] ? arguments[r] : {}; r % 2 ? ownKeys(Object(t), !0).forEach(function (r) { _defineProperty(e, r, t[r]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys(Object(t)).forEach(function (r) { Object.defineProperty(e, r, Object.getOwnPropertyDescriptor(t, r)); }); } return e; }
function _defineProperty(e, r, t) { return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, { value: t, enumerable: !0, configurable: !0, writable: !0 }) : e[r] = t, e; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == _typeof(i) ? i : i + ""; }
function _toPrimitive(t, r) { if ("object" != _typeof(t) || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r || "default"); if ("object" != _typeof(i)) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }
(function (global, doc, ibexa, React, ReactDOMClient, Translator, Routing) {
  var btns = doc.querySelectorAll('.ibexa-btn--udw-browse');
  var udwContainer = doc.getElementById('react-udw');
  var udwRoot = null;
  var closeUDW = function closeUDW() {
    return udwRoot.unmount();
  };
  var onConfirm = function onConfirm(items) {
    closeUDW();
    global.location.href = Routing.generate('ibexa.content.view', {
      contentId: items[0].ContentInfo.Content._id,
      locationId: items[0].id
    });
  };
  var onCancel = function onCancel() {
    return closeUDW();
  };
  var openUDW = function openUDW(event) {
    event.preventDefault();
    var config = JSON.parse(event.currentTarget.dataset.udwConfig);
    var title = Translator.trans(/* @Desc("Browse content") */'browse.title', {}, 'ibexa_universal_discovery_widget');
    udwRoot = ReactDOMClient.createRoot(udwContainer);
    udwRoot.render(React.createElement(ibexa.modules.UniversalDiscovery, _objectSpread({
      onConfirm: onConfirm,
      onCancel: onCancel,
      title: title,
      multiple: false
    }, config)));
  };
  btns.forEach(function (btn) {
    return btn.addEventListener('click', openUDW, false);
  });
})(window, window.document, window.ibexa, window.React, window.ReactDOMClient, window.Translator, window.Routing);

/***/ })

},
/******/ function(__webpack_require__) { // webpackRuntimeModules
/******/ var __webpack_exec__ = function(moduleId) { return __webpack_require__(__webpack_require__.s = moduleId); }
/******/ var __webpack_exports__ = (__webpack_exec__("./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/udw/browse.js"), __webpack_exec__("./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/cotf/create.js"), __webpack_exec__("./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/button.content.edit.js"), __webpack_exec__("./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/admin.version.edit.conflict.js"), __webpack_exec__("./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/button.translation.edit.js"));
/******/ }
]);