(self["webpackChunk"] = self["webpackChunk"] || []).push([["ibexa-admin-ui-search-js"],{

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/admin.search.filters.js":
/*!**************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/admin.search.filters.js ***!
  \**************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _ibexa_design_system_src_bundle_Resources_public_ts_components_chip__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @ibexa-design-system/src/bundle/Resources/public/ts/components/chip */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/chip.ts");
function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function ownKeys(e, r) { var t = Object.keys(e); if (Object.getOwnPropertySymbols) { var o = Object.getOwnPropertySymbols(e); r && (o = o.filter(function (r) { return Object.getOwnPropertyDescriptor(e, r).enumerable; })), t.push.apply(t, o); } return t; }
function _objectSpread(e) { for (var r = 1; r < arguments.length; r++) { var t = null != arguments[r] ? arguments[r] : {}; r % 2 ? ownKeys(Object(t), !0).forEach(function (r) { _defineProperty(e, r, t[r]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys(Object(t)).forEach(function (r) { Object.defineProperty(e, r, Object.getOwnPropertyDescriptor(t, r)); }); } return e; }
function _defineProperty(e, r, t) { return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, { value: t, enumerable: !0, configurable: !0, writable: !0 }) : e[r] = t, e; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == _typeof(i) ? i : i + ""; }
function _toPrimitive(t, r) { if ("object" != _typeof(t) || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r || "default"); if ("object" != _typeof(i)) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }
function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t.return && (u = t.return(), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }
function _toConsumableArray(r) { return _arrayWithoutHoles(r) || _iterableToArray(r) || _unsupportedIterableToArray(r) || _nonIterableSpread(); }
function _nonIterableSpread() { throw new TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _iterableToArray(r) { if ("undefined" != typeof Symbol && null != r[Symbol.iterator] || null != r["@@iterator"]) return Array.from(r); }
function _arrayWithoutHoles(r) { if (Array.isArray(r)) return _arrayLikeToArray(r); }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
;
(function (global, doc, ibexa, flatpickr, React, ReactDOMClient) {
  var _this = this;
  var _ibexa$helpers$text = ibexa.helpers.text,
    escapeHTML = _ibexa$helpers$text.escapeHTML,
    escapeHTMLAttribute = _ibexa$helpers$text.escapeHTMLAttribute;
  var dangerouslySetInnerHTML = ibexa.helpers.dom.dangerouslySetInnerHTML;
  var getInstance = ibexa.helpers.objectInstances.getInstance;
  var getUsersTimeout;
  var SELECTOR_TAG = '.ids-chip';
  var token = doc.querySelector('meta[name="CSRF-Token"]').content;
  var siteaccess = doc.querySelector('meta[name="SiteAccess"]').content;
  var filters = doc.querySelector('.ibexa-filters');
  var clearBtn = filters.querySelector('.ids-btn--clear');
  var applyBtn = filters.querySelector('.ids-btn--apply');
  var contentTypeSelect = doc.querySelector('.ibexa-filters__item--content-type .ibexa-filters__select');
  var sectionSelect = filters.querySelector('.ibexa-filters__item--section .ibexa-input--select, .ibexa-filters__item--section .ids-dropdown__source select');
  var lastModifiedDropdownNode = filters.querySelector('.ibexa-filters__item--modified .ibexa-dropdown, .ibexa-filters__item--modified .ids-dropdown');
  var lastModifiedSelectNode = filters.querySelector('.ibexa-filters__item--modified .ibexa-input--select, .ibexa-filters__item--modified .ids-dropdown__source select');
  var lastModifiedSelect = getInstance(lastModifiedDropdownNode);
  var lastModifiedDateRangeNode = doc.querySelector('.ibexa-filters__item--modified .ibexa-date-time-range-single');
  var lastModifiedDateRange = getInstance(lastModifiedDateRangeNode);
  var _lastModifiedDateRang = lastModifiedDateRangeNode.dataset,
    lastModifiedPeriodSelector = _lastModifiedDateRang.periodSelector,
    lastModifiedStartSelector = _lastModifiedDateRang.startSelector,
    lastModifiedEndSelector = _lastModifiedDateRang.endSelector;
  var lastModifiedPeriod = doc.querySelector(lastModifiedPeriodSelector);
  var lastModifiedStartDate = doc.querySelector(lastModifiedStartSelector);
  var lastModifiedEndDate = doc.querySelector(lastModifiedEndSelector);
  var lastCreatedDropdownNode = filters.querySelector('.ibexa-filters__item--created .ibexa-dropdown, .ibexa-filters__item--created .ids-dropdown');
  var lastCreatedSelectNode = filters.querySelector('.ibexa-filters__item--created .ibexa-input--select, .ibexa-filters__item--created .ids-dropdown__source select');
  var lastCreatedSelect = getInstance(lastCreatedDropdownNode);
  var lastCreatedDateRangeNode = doc.querySelector('.ibexa-filters__item--created .ibexa-date-time-range-single');
  var lastCreatedDateRange = getInstance(lastCreatedDateRangeNode);
  var _lastCreatedDateRange = lastCreatedDateRangeNode.dataset,
    lastCreatedPeriodSelector = _lastCreatedDateRange.periodSelector,
    lastCreatedStartDateSelector = _lastCreatedDateRange.startSelector,
    lastCreatedEndDateSelector = _lastCreatedDateRange.endSelector;
  var lastCreatedPeriod = doc.querySelector(lastCreatedPeriodSelector);
  var lastCreatedStartDate = doc.querySelector(lastCreatedStartDateSelector);
  var lastCreatedEndDate = doc.querySelector(lastCreatedEndDateSelector);
  var creatorInput = doc.querySelector('.ibexa-filters__item--creator input:not([type="hidden"])');
  var isInitializedCreatorInput = !!creatorInput.value;
  var creatorInputBtnClear = doc.querySelector('.ibexa-filters__item--creator .ids-clear-btn');
  var searchCreatorInput = doc.querySelector('#search_creator');
  var usersList = doc.querySelector('.ibexa-filters__item--creator .ibexa-filters__user-list');
  var contentTypeCheckboxes = doc.querySelectorAll('.ibexa-content-type-selector__item [type="checkbox"]');
  var selectSubtreeBtn = doc.querySelector('.ibexa-filters__item--subtree .ibexa-tag-view-select__btn-select-path');
  var subtreeInput = doc.querySelector('#search_subtree');
  var showMoreBtns = doc.querySelectorAll('.ibexa-content-type-selector__show-more');
  var clearFilters = function clearFilters(event) {
    event.preventDefault();
    var option = contentTypeSelect.querySelector('option');
    var defaultText = option.dataset.default;
    var lastModifiedDataRange = doc.querySelector(lastModifiedSelectNode.dataset.targetSelector);
    var lastCreatedDataRange = doc.querySelector(lastCreatedSelectNode.dataset.targetSelector);
    var lastModifiedEnd = doc.querySelector(lastModifiedDataRange.dataset.endSelector);
    var lastCreatedEnd = doc.querySelector(lastCreatedDataRange.dataset.endSelector);
    option.innerHTML = defaultText;
    contentTypeCheckboxes.forEach(function (checkbox) {
      checkbox.removeAttribute('checked');
      checkbox.checked = false;
    });
    if (sectionSelect) {
      sectionSelect[0].selected = true;
    }
    lastModifiedSelect.selectFirstOption();
    lastCreatedSelect.selectFirstOption();
    lastModifiedPeriod.value = '';
    lastModifiedEnd.value = '';
    lastCreatedPeriod.value = '';
    lastCreatedEnd.value = '';
    subtreeInput.value = '';
    handleResetUser();
    event.target.closest('form').submit();
  };
  var toggleDisabledStateOnApplyBtn = function toggleDisabledStateOnApplyBtn() {
    var contentTypeOption = contentTypeSelect.querySelector('option');
    var isContentTypeSelected = contentTypeOption.innerHTML !== contentTypeOption.dataset.default;
    var isSectionSelected = sectionSelect ? !!sectionSelect.value : false;
    var isCreatorSelected = !!searchCreatorInput.value !== isInitializedCreatorInput;
    var isSubtreeSelected = !!subtreeInput.value.trim().length;
    var isModifiedSelected = !!lastModifiedSelectNode.value;
    var isCreatedSelected = !!lastCreatedSelectNode.value;
    if (lastModifiedSelectNode.value === 'custom_range') {
      var lastModifiedStartDateValue = lastModifiedStartDate.value;
      var lastModifiedEndDateValue = lastModifiedEndDate.value;
      if (!lastModifiedStartDateValue || !lastModifiedEndDateValue) {
        isModifiedSelected = false;
      }
    }
    if (lastCreatedSelectNode.value === 'custom_range') {
      var lastCreatedStartDateValue = lastCreatedStartDate.value;
      var lastCreatedEndDateValue = lastCreatedEndDate.value;
      if (!lastCreatedStartDateValue || !lastCreatedEndDateValue) {
        isCreatedSelected = false;
      }
    }
    var isEnabled = isContentTypeSelected || isSectionSelected || isModifiedSelected || isCreatedSelected || isCreatorSelected || isSubtreeSelected;
    var methodName = isEnabled ? 'removeAttribute' : 'setAttribute';
    applyBtn[methodName]('disabled', !isEnabled);
    // ids-btn--disabled class no longer needed - native [disabled] attribute handles styling
  };
  var toggleDatesSelectVisibility = function toggleDatesSelectVisibility(event, select, dateRange) {
    var datesRangeNode = doc.querySelector(event.target.dataset.targetSelector);
    if (select.value !== 'custom_range') {
      dateRange.toggleHidden(true);
      dateRange.clearDates();
      doc.querySelector(datesRangeNode.dataset.periodSelector).value = event.target.value;
      toggleDisabledStateOnApplyBtn();
      return;
    }
    dateRange.toggleHidden(false);
  };
  var filterByContentType = function filterByContentType() {
    var selectedCheckboxes = _toConsumableArray(contentTypeCheckboxes).filter(function (checkbox) {
      return checkbox.checked;
    });
    var contentTypesText = selectedCheckboxes.map(function (checkbox) {
      return escapeHTML(checkbox.dataset.name);
    }).join(', ');
    var _contentTypeSelect = _slicedToArray(contentTypeSelect, 1),
      option = _contentTypeSelect[0];
    var defaultText = option.dataset.default;
    dangerouslySetInnerHTML(option, contentTypesText || defaultText);
    toggleDisabledStateOnApplyBtn();
  };
  var getUsersList = function getUsersList(value) {
    var body = JSON.stringify({
      ViewInput: {
        identifier: "find-user-by-name-".concat(encodeURIComponent(value)),
        public: false,
        ContentQuery: {
          FacetBuilders: {},
          SortClauses: {},
          Query: {
            FullTextCriterion: "".concat(value, "*"),
            ContentTypeIdentifierCriterion: creatorInput.dataset.contentTypeIdentifiers.split(',')
          },
          limit: 50,
          offset: 0
        }
      }
    });
    var request = new Request('/api/ibexa/v2/views', {
      method: 'POST',
      headers: {
        Accept: 'application/vnd.ibexa.api.View+json; version=1.1',
        'Content-Type': 'application/vnd.ibexa.api.ViewInput+json; version=1.1',
        'X-Siteaccess': siteaccess,
        'X-CSRF-Token': token
      },
      body: body,
      mode: 'same-origin',
      credentials: 'same-origin'
    });
    fetch(request).then(function (response) {
      return response.json();
    }).then(showUsersList);
  };
  var createUsersListItem = function createUsersListItem(user) {
    var userNameHtmlEscaped = escapeHTML(user.TranslatedName);
    var userNameHtmlAttributeEscaped = escapeHTMLAttribute(user.TranslatedName);
    return "<li data-id=\"".concat(user._id, "\" data-name=\"").concat(userNameHtmlAttributeEscaped, "\" class=\"ibexa-filters__user-item\">").concat(userNameHtmlEscaped, "</li>");
  };
  var showUsersList = function showUsersList(data) {
    var hits = data.View.Result.searchHits.searchHit;
    var users = hits.reduce(function (total, hit) {
      return total + createUsersListItem(hit.value.Content);
    }, '');
    var methodName = users ? 'addEventListener' : 'removeEventListener';
    dangerouslySetInnerHTML(usersList, users);
    usersList.classList.remove('ibexa-filters__user-list--hidden');
    doc.querySelector('body')[methodName]('click', _handleClickOutsideUserList, false);
  };
  var handleTyping = function handleTyping(event) {
    var value = event.target.value.trim();
    window.clearTimeout(getUsersTimeout);
    if (value.length > 2) {
      getUsersTimeout = window.setTimeout(getUsersList.bind(null, value), 200);
    } else {
      usersList.classList.add('ibexa-filters__user-list--hidden');
      doc.querySelector('body').removeEventListener('click', _handleClickOutsideUserList, false);
    }
  };
  var handleSelectUser = function handleSelectUser(event) {
    searchCreatorInput.value = event.target.dataset.id;
    usersList.classList.add('ibexa-filters__user-list--hidden');
    creatorInput.value = event.target.dataset.name;
    doc.querySelector('body').removeEventListener('click', _handleClickOutsideUserList, false);
    toggleDisabledStateOnApplyBtn();
  };
  var handleResetUser = function handleResetUser() {
    searchCreatorInput.value = '';
    creatorInput.value = '';
    creatorInput.removeAttribute('disabled');
    toggleDisabledStateOnApplyBtn();
  };
  var _handleClickOutsideUserList = function handleClickOutsideUserList(event) {
    if (event.target.closest('.ibexa-filters__item--creator')) {
      return;
    }
    creatorInput.value = '';
    usersList.classList.add('ibexa-filters__user-list--hidden');
    doc.querySelector('body').removeEventListener('click', _handleClickOutsideUserList, false);
  };
  var removeSearchTag = function removeSearchTag(event) {
    var tag = event.currentTarget.closest(SELECTOR_TAG);
    var form = event.currentTarget.closest('form');
    ibexa.helpers.tooltips.hideAll();
    tag.remove();
    form.submit();
  };
  var clearContentType = function clearContentType(event) {
    var checkbox = doc.querySelector(event.currentTarget.closest('.ids-chip').dataset.targetSelector);
    checkbox.checked = false;
    removeSearchTag(event);
  };
  var clearSection = function clearSection(event) {
    if (sectionSelect) {
      sectionSelect[0].selected = true;
    }
    removeSearchTag(event);
  };
  var clearSubtree = function clearSubtree(event) {
    subtreeInput.value = '';
    removeSearchTag(event);
  };
  var clearDataRange = function clearDataRange(event, select, dateRange) {
    select.clearCurrentSelection();
    dateRange.clearDates();
    dateRange.toggleHidden(true);
    removeSearchTag(event);
  };
  var clearCreator = function clearCreator(event) {
    handleResetUser();
    removeSearchTag(event);
  };
  var clearSearchTagBtnMethods = {
    section: function section(event) {
      return clearSection(event);
    },
    subtree: function subtree(event) {
      return clearSubtree(event);
    },
    creator: function creator(event) {
      return clearCreator(event);
    },
    'content-types': function contentTypes(event) {
      return clearContentType(event);
    },
    'last-modified': function lastModified(event) {
      return clearDataRange(event, lastModifiedSelect, lastModifiedDateRange);
    },
    'last-created': function lastCreated(event) {
      return clearDataRange(event, lastCreatedSelect, lastCreatedDateRange);
    }
  };
  var initSearchTagChips = function initSearchTagChips() {
    var _loop = function _loop(tagType) {
      var chips = doc.querySelectorAll(".ibexa-search-criteria-tags__tag--".concat(tagType, ".ids-chip"));
      chips.forEach(function (chip) {
        if (!chip.dataset.idsInitialized) {
          var chipInstance = new _ibexa_design_system_src_bundle_Resources_public_ts_components_chip__WEBPACK_IMPORTED_MODULE_0__["default"](chip);
          chipInstance.init();
        }
        chip.addEventListener('ids:chip:delete:before', clearSearchTagBtnMethods[tagType], false);
      });
    };
    for (var tagType in clearSearchTagBtnMethods) {
      _loop(tagType);
    }
  };
  var showMoreContentTypes = function showMoreContentTypes(event) {
    var btn = event.currentTarget;
    var contentTypesList = btn.closest('.ibexa-content-type-selector__list-wrapper').querySelector('.ibexa-content-type-selector__list[hidden]');
    btn.setAttribute('hidden', true);
    contentTypesList.removeAttribute('hidden');
  };
  var selectSubtreeWidget = new ibexa.core.TagViewSelect({
    fieldContainer: doc.querySelector('.ibexa-filters__item--subtree')
  });
  var udwContainer = doc.getElementById('react-udw');
  var udwRoot = null;
  var closeUDW = function closeUDW() {
    return udwRoot.unmount();
  };
  var confirmSubtreeUDW = function confirmSubtreeUDW(data) {
    ibexa.helpers.tagViewSelect.buildItemsFromUDWResponse(data, function (item) {
      return item.pathString;
    }, function (items) {
      selectSubtreeWidget.addItems(items, true);
      closeUDW();
    });
  };
  var openSubtreeUDW = function openSubtreeUDW(event) {
    event.preventDefault();
    var config = JSON.parse(event.currentTarget.dataset.udwConfig);
    udwRoot = ReactDOMClient.createRoot(udwContainer);
    udwRoot.render(React.createElement(ibexa.modules.UniversalDiscovery, _objectSpread({
      onConfirm: confirmSubtreeUDW.bind(_this),
      onCancel: closeUDW,
      multiple: true
    }, config)));
  };
  filterByContentType();
  clearBtn.addEventListener('click', clearFilters, false);
  if (sectionSelect) {
    sectionSelect.addEventListener('change', toggleDisabledStateOnApplyBtn, false);
  }
  initSearchTagChips();
  lastModifiedPeriod.addEventListener('change', toggleDisabledStateOnApplyBtn, false);
  lastModifiedStartDate.addEventListener('change', toggleDisabledStateOnApplyBtn, false);
  lastModifiedEndDate.addEventListener('change', toggleDisabledStateOnApplyBtn, false);
  lastCreatedPeriod.addEventListener('change', toggleDisabledStateOnApplyBtn, false);
  lastCreatedStartDate.addEventListener('change', toggleDisabledStateOnApplyBtn, false);
  lastCreatedEndDate.addEventListener('change', toggleDisabledStateOnApplyBtn, false);
  subtreeInput.addEventListener('change', toggleDisabledStateOnApplyBtn, false);
  lastModifiedSelectNode.addEventListener('change', function (event) {
    return toggleDatesSelectVisibility(event, lastModifiedSelectNode, lastModifiedDateRange);
  }, false);
  lastCreatedSelectNode.addEventListener('change', function (event) {
    return toggleDatesSelectVisibility(event, lastCreatedSelectNode, lastCreatedDateRange);
  }, false);
  creatorInput.addEventListener('keyup', handleTyping, false);
  usersList.addEventListener('click', handleSelectUser, false);
  contentTypeCheckboxes.forEach(function (checkbox) {
    return checkbox.addEventListener('change', filterByContentType, false);
  });
  showMoreBtns.forEach(function (showMoreBtn) {
    return showMoreBtn.addEventListener('click', showMoreContentTypes, false);
  });
  selectSubtreeBtn.addEventListener('click', openSubtreeUDW, false);
  creatorInputBtnClear.addEventListener('click', handleResetUser, false);
})(window, window.document, window.ibexa, window.flatpickr, window.React, window.ReactDOMClient);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/admin.search.sorting.js":
/*!**************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/admin.search.sorting.js ***!
  \**************************************************************************************************/
/***/ (function() {

(function (global, doc) {
  var searchForm = doc.querySelector('.ibexa-search-form');
  var searchSortOrderSelect = doc.querySelector('.ibexa-search-form__sort-order-select');
  if (searchSortOrderSelect) {
    searchSortOrderSelect.addEventListener('change', function () {
      searchForm.submit();
    }, false);
  }
})(window, window.document);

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
      var addDraftButton = wrapper.querySelector('.ids-btn--add-draft');
      if (addDraftButton) {
        addDraftButton.addEventListener('click', addDraft, false);
      }
      wrapper.querySelectorAll('.ids-btn--prevented').forEach(function (btn) {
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
  doc.querySelectorAll('.ids-btn--content-edit').forEach(function (button) {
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
      this.toggler = config.container.querySelector('.ids-btn--translations-list-toggler');
      this.extraActionsContainer = config.container.querySelector('.ibexa-extra-actions');
      this.closeBtn = config.container.querySelector('.ibexa-extra-actions__close-btn');
      this.confirmBtn = config.container.querySelector('.ibexa-extra-actions__confirm-btn');
      this.languagesBtns = config.container.querySelectorAll('.ids-btn--select-language');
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
          return btn.classList.remove('ids-btn--active');
        });
        event.currentTarget.classList.add('ids-btn--active');
      }
    }, {
      key: "resetLanguageSelector",
      value: function resetLanguageSelector() {
        this.confirmBtn.dataset.contentId = null;
        this.confirmBtn.dataset.languageCode = null;
        this.confirmBtn.disabled = true;
        this.languagesBtns.forEach(function (btn) {
          return btn.classList.remove('ids-btn--active');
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

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/udw/select.location.js":
/*!*************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/udw/select.location.js ***!
  \*************************************************************************************************/
/***/ (function() {

function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function ownKeys(e, r) { var t = Object.keys(e); if (Object.getOwnPropertySymbols) { var o = Object.getOwnPropertySymbols(e); r && (o = o.filter(function (r) { return Object.getOwnPropertyDescriptor(e, r).enumerable; })), t.push.apply(t, o); } return t; }
function _objectSpread(e) { for (var r = 1; r < arguments.length; r++) { var t = null != arguments[r] ? arguments[r] : {}; r % 2 ? ownKeys(Object(t), !0).forEach(function (r) { _defineProperty(e, r, t[r]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys(Object(t)).forEach(function (r) { Object.defineProperty(e, r, Object.getOwnPropertyDescriptor(t, r)); }); } return e; }
function _defineProperty(e, r, t) { return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, { value: t, enumerable: !0, configurable: !0, writable: !0 }) : e[r] = t, e; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == _typeof(i) ? i : i + ""; }
function _toPrimitive(t, r) { if ("object" != _typeof(t) || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r || "default"); if ("object" != _typeof(i)) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }
function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t.return && (u = t.return(), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }
(function (global, doc, ibexa, React, ReactDOMClient, Translator) {
  var btns = doc.querySelectorAll('.ibexa-btn--udw-select-location');
  var udwContainer = doc.getElementById('react-udw');
  var token = doc.querySelector('meta[name="CSRF-Token"]').content;
  var siteaccess = doc.querySelector('meta[name="SiteAccess"]').content;
  var udwRoot = null;
  var findLocationsByIdList = function findLocationsByIdList(idList, callback) {
    var body = JSON.stringify({
      ViewInput: {
        identifier: "udw-locations-by-path-string-".concat(idList.join('-')),
        public: false,
        LocationQuery: {
          FacetBuilders: {},
          SortClauses: {
            SectionIdentifier: 'ascending'
          },
          Filter: {
            LocationIdCriterion: idList.join(',')
          },
          limit: 50,
          offset: 0
        }
      }
    });
    var request = new Request('/api/ibexa/v2/views', {
      method: 'POST',
      headers: {
        Accept: 'application/vnd.ibexa.api.View+json; version=1.1',
        'Content-Type': 'application/vnd.ibexa.api.ViewInput+json; version=1.1',
        'X-Requested-With': 'XMLHttpRequest',
        'X-Siteaccess': siteaccess,
        'X-CSRF-Token': token
      },
      body: body,
      mode: 'same-origin',
      credentials: 'same-origin'
    });
    var errorMessage = Translator.trans(/* @Desc("Cannot find children Locations with ID %idList%") */'select_location.error', {
      idList: idList.join(',')
    }, 'ibexa_universal_discovery_widget');
    fetch(request).then(ibexa.helpers.request.getJsonFromResponse).then(callback).catch(function () {
      return ibexa.helpers.notification.showErrorNotification(errorMessage);
    });
  };
  var removeRootFromPathString = function removeRootFromPathString(pathString) {
    var pathArray = pathString.split('/').filter(function (val) {
      return val;
    });
    return pathArray.splice(1, pathArray.length - 1);
  };
  var buildBreadcrumbsString = function buildBreadcrumbsString(viewData) {
    var searchHitList = viewData.View.Result.searchHits.searchHit;
    return searchHitList.map(function (searchHit) {
      return searchHit.value.Location.ContentInfo.Content.TranslatedName;
    }).join(' / ');
  };
  var toggleVisibility = function toggleVisibility(btn, isLocationSelected) {
    var contentBreadcrumbsWrapper = doc.querySelector(btn.dataset.contentBreadcrumbsSelector);
    btn.hidden = isLocationSelected;
    if (contentBreadcrumbsWrapper) {
      contentBreadcrumbsWrapper.hidden = !isLocationSelected;
    }
  };
  var updateBreadcrumbsState = function updateBreadcrumbsState(btn, pathString) {
    var pathStringInput = doc.querySelector(btn.dataset.locationPathInputSelector);
    var contentBreadcrumbsContainer = doc.querySelector(btn.dataset.contentBreadcrumbsSelector);
    var contentBreadcrumbs = contentBreadcrumbsContainer.querySelector('.ibexa-tag__content');
    var contentBreadcrumbsSpinner = contentBreadcrumbsContainer.querySelector('.ibexa-tag__spinner');
    pathStringInput.value = pathString;
    pathStringInput.dispatchEvent(new Event('change'));
    if (!contentBreadcrumbs || !contentBreadcrumbsSpinner) {
      return;
    }
    if (!pathString) {
      contentBreadcrumbs.innerHTML = '';
      contentBreadcrumbs.hidden = true;
    } else {
      contentBreadcrumbsSpinner.hidden = false;
      findLocationsByIdList(removeRootFromPathString(pathString), function (data) {
        contentBreadcrumbs.innerHTML = buildBreadcrumbsString(data);
        contentBreadcrumbsSpinner.hidden = true;
        contentBreadcrumbs.hidden = false;
      });
    }
  };
  var closeUDW = function closeUDW() {
    return udwRoot.unmount();
  };
  var onConfirm = function onConfirm(btn, items) {
    closeUDW();
    var _items = _slicedToArray(items, 1),
      pathString = _items[0].pathString;
    updateBreadcrumbsState(btn, pathString);
    toggleVisibility(btn, !!pathString);
  };
  var onCancel = function onCancel() {
    return closeUDW();
  };
  var openUDW = function openUDW(event) {
    event.preventDefault();
    var config = JSON.parse(event.currentTarget.dataset.udwConfig);
    udwRoot = ReactDOMClient.createRoot(udwContainer);
    udwRoot.render(React.createElement(ibexa.modules.UniversalDiscovery, _objectSpread({
      onConfirm: onConfirm.bind(null, event.currentTarget),
      onCancel: onCancel,
      title: event.currentTarget.dataset.universalDiscoveryTitle,
      multiple: false
    }, config)));
  };
  var clearSelection = function clearSelection(btn) {
    updateBreadcrumbsState(btn, '');
    toggleVisibility(btn, false);
  };
  btns.forEach(function (btn) {
    btn.addEventListener('click', openUDW, false);
    var tag = doc.querySelector(btn.dataset.contentBreadcrumbsSelector);
    var clearBtn = tag.querySelector('.ibexa-tag__remove-btn');
    if (clearBtn) {
      clearBtn.addEventListener('click', clearSelection.bind(null, btn), false);
    }
  });
})(window, window.document, window.ibexa, window.React, window.ReactDOMClient, window.Translator);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/ts/admin.search.ts":
/*!**********************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/ts/admin.search.ts ***!
  \**********************************************************************************/
/***/ (function() {

"use strict";


(function () {
  var searchForm = document.querySelector('.ibexa-search-form');
  var searchInput = document.querySelector('.ibexa-search-form__search-input');
  var headerSearchInput = document.querySelector('.ibexa-global-search__input');
  var languageSelector = document.querySelector('.ibexa-filters__item--language-selector .ibexa-filters__select');
  var headerSearchSubmitBtn = document.querySelector('.ibexa-main-header .ids-input-text__search-btn, .ibexa-main-header .ibexa-input-text-wrapper__action-btn--search');
  if (!headerSearchInput || !searchInput || !searchForm) {
    return;
  }
  var submitForm = function submitForm() {
    searchInput.value = headerSearchInput.value;
    searchForm.submit();
  };
  var handleHeaderSearchBtnClick = function handleHeaderSearchBtnClick(event) {
    event.preventDefault();
    submitForm();
  };
  headerSearchInput.value = searchInput.value;
  headerSearchInput.dispatchEvent(new Event('input', {
    bubbles: true
  }));
  headerSearchSubmitBtn === null || headerSearchSubmitBtn === void 0 || headerSearchSubmitBtn.addEventListener('click', handleHeaderSearchBtnClick, false);
  languageSelector === null || languageSelector === void 0 || languageSelector.addEventListener('change', submitForm, false);
})();

/***/ }),

/***/ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/component.ts":
/*!*****************************************************************************************!*\
  !*** ./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/component.ts ***!
  \*****************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {

"use strict";


/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function ownKeys(e, r) { var t = Object.keys(e); if (Object.getOwnPropertySymbols) { var o = Object.getOwnPropertySymbols(e); r && (o = o.filter(function (r) { return Object.getOwnPropertyDescriptor(e, r).enumerable; })), t.push.apply(t, o); } return t; }
function _objectSpread(e) { for (var r = 1; r < arguments.length; r++) { var t = null != arguments[r] ? arguments[r] : {}; r % 2 ? ownKeys(Object(t), !0).forEach(function (r) { _defineProperty(e, r, t[r]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys(Object(t)).forEach(function (r) { Object.defineProperty(e, r, Object.getOwnPropertyDescriptor(t, r)); }); } return e; }
function _classCallCheck(a, n) { if (!(a instanceof n)) throw new TypeError("Cannot call a class as a function"); }
function _defineProperties(e, r) { for (var t = 0; t < r.length; t++) { var o = r[t]; o.enumerable = o.enumerable || !1, o.configurable = !0, "value" in o && (o.writable = !0), Object.defineProperty(e, _toPropertyKey(o.key), o); } }
function _createClass(e, r, t) { return r && _defineProperties(e.prototype, r), t && _defineProperties(e, t), Object.defineProperty(e, "prototype", { writable: !1 }), e; }
function _defineProperty(e, r, t) { return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, { value: t, enumerable: !0, configurable: !0, writable: !0 }) : e[r] = t, e; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == _typeof(i) ? i : i + ""; }
function _toPrimitive(t, r) { if ("object" != _typeof(t) || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r || "default"); if ("object" != _typeof(i)) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }
Object.defineProperty(exports, "__esModule", ({
  value: true
}));
exports.startOptional = exports.ensureStarted = exports.Component = void 0;
var object_instances_1 = __webpack_require__(/*! ./helpers/object.instances */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/helpers/object.instances.ts");
/** Base of all components: it belongs to one element and works from init() on. */
var Component = /*#__PURE__*/function () {
  function Component(container) {
    _classCallCheck(this, Component);
    _defineProperty(this, "container", void 0);
    _defineProperty(this, "lifetime", new AbortController());
    this.container = container;
    (0, object_instances_1.setInstance)(container, this);
  }
  return _createClass(Component, [{
    key: "getContainer",
    value: function getContainer() {
      return this.container;
    }
  }, {
    key: "init",
    value: function init() {
      this.start();
      this.container.dataset['idsInitialized'] = 'true';
      this.send('ids:component:initialized');
    }
    /** Starts again, for example after the inner elements were changed from outside. */
  }, {
    key: "reinit",
    value: function reinit() {
      this.stop();
      this.init();
    }
  }, {
    key: "releaseContainer",
    value: function releaseContainer() {
      this.stop();
      delete this.container.dataset['idsInitialized'];
    }
  }, {
    key: "stop",
    value: function stop() {
      this.lifetime.abort();
      this.lifetime = new AbortController();
    }
  }, {
    key: "listen",
    value: function listen(target, type, listener) {
      var capture = arguments.length > 3 && arguments[3] !== undefined ? arguments[3] : false;
      target.addEventListener(type, listener, {
        capture: capture,
        signal: this.lifetime.signal
      });
    }
  }, {
    key: "observeSize",
    value: function observeSize(element, callback) {
      var observer = new ResizeObserver(callback);
      observer.observe(element);
      this.lifetime.signal.addEventListener('abort', function () {
        return observer.disconnect();
      });
    }
  }, {
    key: "observeAttribute",
    value: function observeAttribute(element, name, callback) {
      var observer = new MutationObserver(callback);
      observer.observe(element, {
        attributeFilter: [name]
      });
      this.lifetime.signal.addEventListener('abort', function () {
        return observer.disconnect();
      });
    }
    /** Sends an event that does not bubble. Returns false if a listener cancelled it. */
  }, {
    key: "send",
    value: function send(name) {
      var detail = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : {};
      var cancelable = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : false;
      return this.container.dispatchEvent(new CustomEvent(name, {
        cancelable: cancelable,
        detail: _objectSpread({
          component: this
        }, detail)
      }));
    }
  }]);
}();
exports.Component = Component;
/** Returns the instance of the element, or starts one if there is none. */
var ensureStarted = function ensureStarted(componentClass, element) {
  if ((0, object_instances_1.hasInstance)(element)) {
    return (0, object_instances_1.getInstance)(element);
  }
  try {
    var component = new componentClass(element);
    component.init();
    return component;
  } catch (error) {
    (0, object_instances_1.clearInstance)(element);
    throw error;
  }
};
exports.ensureStarted = ensureStarted;
/** Starts a part that not every element has. */
var startOptional = function startOptional(componentClass, parent, selector) {
  var element = parent === null || parent === void 0 ? void 0 : parent.querySelector(selector);
  return element ? (0, exports.ensureStarted)(componentClass, element) : null;
};
exports.startOptional = startOptional;

/***/ }),

/***/ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/chip.ts":
/*!***********************************************************************************************!*\
  !*** ./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/chip.ts ***!
  \***********************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {

"use strict";


/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function _classCallCheck(a, n) { if (!(a instanceof n)) throw new TypeError("Cannot call a class as a function"); }
function _defineProperties(e, r) { for (var t = 0; t < r.length; t++) { var o = r[t]; o.enumerable = o.enumerable || !1, o.configurable = !0, "value" in o && (o.writable = !0), Object.defineProperty(e, _toPropertyKey(o.key), o); } }
function _createClass(e, r, t) { return r && _defineProperties(e.prototype, r), t && _defineProperties(e, t), Object.defineProperty(e, "prototype", { writable: !1 }), e; }
function _callSuper(t, o, e) { return o = _getPrototypeOf(o), _possibleConstructorReturn(t, _isNativeReflectConstruct() ? Reflect.construct(o, e || [], _getPrototypeOf(t).constructor) : o.apply(t, e)); }
function _possibleConstructorReturn(t, e) { if (e && ("object" == _typeof(e) || "function" == typeof e)) return e; if (void 0 !== e) throw new TypeError("Derived constructors may only return object or undefined"); return _assertThisInitialized(t); }
function _assertThisInitialized(e) { if (void 0 === e) throw new ReferenceError("this hasn't been initialised - super() hasn't been called"); return e; }
function _isNativeReflectConstruct() { try { var t = !Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function () {})); } catch (t) {} return (_isNativeReflectConstruct = function _isNativeReflectConstruct() { return !!t; })(); }
function _getPrototypeOf(t) { return _getPrototypeOf = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function (t) { return t.__proto__ || Object.getPrototypeOf(t); }, _getPrototypeOf(t); }
function _inherits(t, e) { if ("function" != typeof e && null !== e) throw new TypeError("Super expression must either be null or a function"); t.prototype = Object.create(e && e.prototype, { constructor: { value: t, writable: !0, configurable: !0 } }), Object.defineProperty(t, "prototype", { writable: !1 }), e && _setPrototypeOf(t, e); }
function _setPrototypeOf(t, e) { return _setPrototypeOf = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function (t, e) { return t.__proto__ = e, t; }, _setPrototypeOf(t, e); }
function _defineProperty(e, r, t) { return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, { value: t, enumerable: !0, configurable: !0, writable: !0 }) : e[r] = t, e; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == _typeof(i) ? i : i + ""; }
function _toPrimitive(t, r) { if ("object" != _typeof(t) || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r || "default"); if ("object" != _typeof(i)) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }
Object.defineProperty(exports, "__esModule", ({
  value: true
}));
exports.Chip = void 0;
var component_1 = __webpack_require__(/*! ../component */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/component.ts");
var Chip = /*#__PURE__*/function (_component_1$Componen) {
  function Chip() {
    var _this;
    _classCallCheck(this, Chip);
    for (var _len = arguments.length, args = new Array(_len), _key = 0; _key < _len; _key++) {
      args[_key] = arguments[_key];
    }
    _this = _callSuper(this, Chip, [].concat(args));
    _defineProperty(_this, "deleteButton", _this.getContainer().querySelector('.ids-chip__delete'));
    return _this;
  }
  _inherits(Chip, _component_1$Componen);
  return _createClass(Chip, [{
    key: "delete",
    value: /** Removes the chip, unless a listener of "ids:chip:delete:before" cancels it. */
    function _delete() {
      if (this.send('ids:chip:delete:before', {}, true)) {
        this.getContainer().remove();
      }
    }
  }, {
    key: "start",
    value: function start() {
      var _this2 = this;
      var deleteButton = this.deleteButton;
      if (!deleteButton) {
        return;
      }
      this.listen(deleteButton, 'click', function (event) {
        event.stopPropagation();
        _this2.delete();
      });
      this.listen(this.getContainer(), 'keydown', function (event) {
        var isDeleteKey = event.key === 'Delete' || event.key === 'Backspace';
        if (isDeleteKey && event.target === _this2.getContainer() && !deleteButton.disabled) {
          event.preventDefault();
          _this2.delete();
        }
      });
    }
  }]);
}(component_1.Component);
exports["default"] = Chip;
exports.Chip = Chip;

/***/ }),

/***/ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/helpers/object.instances.ts":
/*!********************************************************************************************************!*\
  !*** ./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/helpers/object.instances.ts ***!
  \********************************************************************************************************/
/***/ (function(__unused_webpack_module, exports) {

"use strict";


/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
Object.defineProperty(exports, "__esModule", ({
  value: true
}));
exports.clearInstance = exports.setInstance = exports.getInstance = exports.hasInstance = void 0;
var findInstance = function findInstance(element) {
  var idsInstance = element.idsInstance,
    ibexaInstance = element.ibexaInstance;
  return idsInstance !== null && idsInstance !== void 0 ? idsInstance : ibexaInstance;
};
var hasInstance = function hasInstance(element) {
  return findInstance(element) !== undefined;
};
exports.hasInstance = hasInstance;
var getInstance = function getInstance(element) {
  var instance = findInstance(element);
  if (!instance) {
    throw new Error('The element has no instance.');
  }
  return instance;
};
exports.getInstance = getInstance;
var setInstance = function setInstance(element, instance) {
  if ((0, exports.hasInstance)(element)) {
    throw new Error('The element already has an instance.');
  }
  Object.assign(element, {
    idsInstance: instance,
    ibexaInstance: instance
  });
};
exports.setInstance = setInstance;
var clearInstance = function clearInstance(element) {
  var _findInstance, _findInstance$release;
  var holder = element;
  (_findInstance = findInstance(element)) === null || _findInstance === void 0 || (_findInstance$release = _findInstance.releaseContainer) === null || _findInstance$release === void 0 || _findInstance$release.call(_findInstance);
  delete holder.idsInstance;
  delete holder.ibexaInstance;
};
exports.clearInstance = clearInstance;

/***/ })

},
/******/ function(__webpack_require__) { // webpackRuntimeModules
/******/ var __webpack_exec__ = function(moduleId) { return __webpack_require__(moduleId); }
/******/ var __webpack_exports__ = (__webpack_exec__("./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/button.content.edit.js"), __webpack_exec__("./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/admin.search.filters.js"), __webpack_exec__("./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/admin.search.sorting.js"), __webpack_exec__("./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/ts/admin.search.ts"), __webpack_exec__("./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/udw/select.location.js"), __webpack_exec__("./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/button.translation.edit.js"));
/******/ }
]);