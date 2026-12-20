(self["webpackChunk"] = self["webpackChunk"] || []).push([["ibexa-admin-ui-trash-list-js"],{

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/admin.trash.list.js":
/*!**********************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/admin.trash.list.js ***!
  \**********************************************************************************************/
/***/ (function() {

function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function _toConsumableArray(r) { return _arrayWithoutHoles(r) || _iterableToArray(r) || _unsupportedIterableToArray(r) || _nonIterableSpread(); }
function _nonIterableSpread() { throw new TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _iterableToArray(r) { if ("undefined" != typeof Symbol && null != r[Symbol.iterator] || null != r["@@iterator"]) return Array.from(r); }
function _arrayWithoutHoles(r) { if (Array.isArray(r)) return _arrayLikeToArray(r); }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function ownKeys(e, r) { var t = Object.keys(e); if (Object.getOwnPropertySymbols) { var o = Object.getOwnPropertySymbols(e); r && (o = o.filter(function (r) { return Object.getOwnPropertyDescriptor(e, r).enumerable; })), t.push.apply(t, o); } return t; }
function _objectSpread(e) { for (var r = 1; r < arguments.length; r++) { var t = null != arguments[r] ? arguments[r] : {}; r % 2 ? ownKeys(Object(t), !0).forEach(function (r) { _defineProperty(e, r, t[r]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys(Object(t)).forEach(function (r) { Object.defineProperty(e, r, Object.getOwnPropertyDescriptor(t, r)); }); } return e; }
function _defineProperty(e, r, t) { return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, { value: t, enumerable: !0, configurable: !0, writable: !0 }) : e[r] = t, e; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == _typeof(i) ? i : i + ""; }
function _toPrimitive(t, r) { if ("object" != _typeof(t) || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r || "default"); if ("object" != _typeof(i)) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }
(function (global, doc, ibexa, React, ReactDOMClient, Translator) {
  var _this = this;
  var _ibexa$helpers$text = ibexa.helpers.text,
    escapeHTML = _ibexa$helpers$text.escapeHTML,
    escapeHTMLAttribute = _ibexa$helpers$text.escapeHTMLAttribute;
  var dangerouslySetInnerHTML = ibexa.helpers.dom.dangerouslySetInnerHTML;
  var getInstance = ibexa.helpers.objectInstances.getInstance;
  var getUsersTimeout;
  var CLASS_SORTED_ASC = 'ibexa-table__sort-column--asc';
  var CLASS_SORTED_DESC = 'ibexa-table__sort-column--desc';
  var sortedActiveField = doc.querySelector('#trash_search_sort_field').value;
  var sortedActiveDirection = doc.querySelector('#trash_search_sort_direction').value;
  var trashedDateTimeRangeNode = doc.querySelector('.ibexa-trash-search-form__trashed-date-time-range');
  var trashedDateTimeRange = getInstance(trashedDateTimeRangeNode);
  var trashedTypeInput = doc.querySelector('#trash_search_trashed');
  var token = doc.querySelector('meta[name="CSRF-Token"]').content;
  var siteaccess = doc.querySelector('meta[name="SiteAccess"]').content;
  var formSearch = doc.querySelector('form[name="trash_search"]');
  var sortField = doc.querySelector('#trash_search_sort_field');
  var sortDirection = doc.querySelector('#trash_search_sort_direction');
  var creatorInput = doc.querySelector('.ibexa-trash-search-form__item--creator .ibexa-trash-search-form__input');
  var usersList = doc.querySelector('.ibexa-trash-search-form__item--creator .ibexa-trash-search-form__user-list');
  var searchCreatorInput = doc.querySelector('#trash_search_creator');
  var sortableColumns = doc.querySelectorAll('.ibexa-table__sort-column');
  var btns = doc.querySelectorAll('.ids-btn--open-udw, .ids-btn--open-udw');
  var udwContainer = doc.getElementById('react-udw');
  var autoSendNodes = doc.querySelectorAll('.ibexa-trash-search-form__item--auto-send');
  var errorMessage = Translator.trans(/* @Desc("Cannot fetch user list") */'trash.user_list.error', {}, 'ibexa_trash_ui');
  var udwRoot = null;
  var closeUDW = function closeUDW() {
    return udwRoot.unmount();
  };
  var onConfirm = function onConfirm(form, content) {
    var field = form.querySelector('#trash_item_restore_location_location');
    field.value = content.map(function (item) {
      return item.id;
    }).join();
    closeUDW();
    form.submit();
  };
  var onCancel = function onCancel() {
    return closeUDW();
  };
  var openUDW = function openUDW(event) {
    event.preventDefault();
    var form = event.target.closest('form[name="trash_item_restore"]');
    var config = JSON.parse(event.currentTarget.dataset.udwConfig);
    var title = Translator.trans(/* @Desc("Select a new location to restore the content items") */'restore_under_new_location.title', {}, 'ibexa_universal_discovery_widget');
    udwRoot = ReactDOMClient.createRoot(udwContainer);
    udwRoot.render(React.createElement(ibexa.modules.UniversalDiscovery, _objectSpread({
      onConfirm: onConfirm.bind(_this, form),
      onCancel: onCancel,
      title: title,
      containersOnly: true,
      multiple: false
    }, config)));
  };
  btns.forEach(function (btn) {
    return btn.addEventListener('click', openUDW, false);
  });
  var trashRestoreCheckboxes = _toConsumableArray(doc.querySelectorAll('form[name="trash_item_restore"] input[type="checkbox"]'));
  var buttonRestore = doc.querySelector('#trash_item_restore_restore');
  var buttonRestoreUnderNewParent = doc.querySelector('#trash_item_restore_location_select_content');
  var buttonDelete = doc.querySelector('#delete-trash-items');
  var enableButtons = function enableButtons() {
    var isEmptySelection = trashRestoreCheckboxes.every(function (el) {
      return !el.checked;
    });
    var isMissingParent = trashRestoreCheckboxes.some(function (el) {
      return el.checked && parseInt(el.dataset.isParentInTrash, 10) === 1;
    });
    if (buttonRestore) {
      buttonRestore.disabled = isEmptySelection || isMissingParent;
    }
    if (buttonDelete) {
      buttonDelete.disabled = isEmptySelection;
    }
    if (buttonRestoreUnderNewParent) {
      buttonRestoreUnderNewParent.disabled = isEmptySelection;
    }
  };
  var updateTrashForm = function updateTrashForm(checkboxes) {
    checkboxes.forEach(function (checkbox) {
      var trashFormCheckbox = doc.querySelector("form[name=\"trash_item_delete\"] input[type=\"checkbox\"][value=\"".concat(checkbox.value, "\"]"));
      if (trashFormCheckbox) {
        trashFormCheckbox.checked = checkbox.checked;
      }
    });
  };
  var handleCheckboxChange = function handleCheckboxChange(event) {
    updateTrashForm([event.target]);
    enableButtons();
  };
  var _handleClickOutsideUserList = function handleClickOutsideUserList(event) {
    if (event.target.closest('.ibexa-trash-search-form__item--creator')) {
      return;
    }
    creatorInput.value = '';
    usersList.classList.add('ibexa-trash-search-form__item__user-list--hidden');
    doc.querySelector('body').removeEventListener('click', _handleClickOutsideUserList, false);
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
    fetch(request).then(ibexa.helpers.request.getJsonFromResponse).then(showUsersList).catch(function () {
      return ibexa.helpers.notification.showErrorNotification(errorMessage);
    });
  };
  var createUsersListItem = function createUsersListItem(user) {
    var userNameHtmlEscaped = escapeHTML(user.TranslatedName);
    var userNameHtmlAttributeEscaped = escapeHTMLAttribute(user.TranslatedName);
    return "<li data-id=\"".concat(user._id, "\" data-name=\"").concat(userNameHtmlAttributeEscaped, "\" class=\"ibexa-trash-search-form__user-item\">").concat(userNameHtmlEscaped, "</li>");
  };
  var showUsersList = function showUsersList(data) {
    var hits = data.View.Result.searchHits.searchHit;
    var users = hits.reduce(function (total, hit) {
      return total + createUsersListItem(hit.value.Content);
    }, '');
    var methodName = users ? 'addEventListener' : 'removeEventListener';
    dangerouslySetInnerHTML(usersList, users);
    usersList.classList.remove('ibexa-trash-search-form__user-list--hidden');
    doc.querySelector('body')[methodName]('click', _handleClickOutsideUserList, false);
  };
  var handleTyping = function handleTyping(event) {
    var value = event.target.value.trim();
    global.clearTimeout(getUsersTimeout);
    if (value.length > 2) {
      getUsersTimeout = global.setTimeout(getUsersList.bind(null, value), 200);
    } else {
      usersList.classList.add('ibexa-trash-search-form__user-list--hidden');
      doc.querySelector('body').removeEventListener('click', _handleClickOutsideUserList, false);
    }
  };
  var handleCreatorInputChange = function handleCreatorInputChange(event) {
    if (event.target.value !== '') {
      return;
    }
    searchCreatorInput.value = '';
    creatorInput.removeAttribute('readonly');
    usersList.classList.add('ibexa-trash-search-form__user-list--hidden');
    doc.querySelector('body').removeEventListener('click', _handleClickOutsideUserList, false);
  };
  var handleSelectUser = function handleSelectUser(event) {
    searchCreatorInput.value = event.target.dataset.id;
    usersList.classList.add('ibexa-trash-search-form__user-list--hidden');
    creatorInput.value = event.target.dataset.name;
    creatorInput.setAttribute('readonly', true);
    doc.querySelector('body').removeEventListener('click', _handleClickOutsideUserList, false);
    formSearch.submit();
  };
  var sortTrashItems = function sortTrashItems(event) {
    var target = event.target;
    var _target$dataset = target.dataset,
      field = _target$dataset.field,
      direction = _target$dataset.direction;
    sortField.value = field;
    target.dataset.direction = direction === 'ASC' ? 'DESC' : 'ASC';
    sortDirection.setAttribute('value', direction === 'DESC' ? 1 : 0);
    formSearch.submit();
  };
  var toggleDatesSelectVisibility = function toggleDatesSelectVisibility(event) {
    var datesRangeNode = doc.querySelector(event.target.dataset.targetSelector);
    if (event.target.value !== 'custom_range') {
      trashedDateTimeRange.toggleHidden(true);
      trashedDateTimeRange.clearDates();
      doc.querySelector(datesRangeNode.dataset.periodSelector).value = event.target.value;
      formSearch.submit();
      return;
    }
    trashedDateTimeRange.toggleHidden(false);
  };
  var handleAutoSubmitNodes = function handleAutoSubmitNodes(event) {
    event.preventDefault();
    if (event.target.value !== 'custom_range') {
      formSearch.submit();
    }
  };
  var setSortedClass = function setSortedClass() {
    doc.querySelectorAll('.ibexa-table__sort-column').forEach(function (node) {
      node.classList.remove(CLASS_SORTED_ASC, CLASS_SORTED_DESC);
    });
    if (sortedActiveField) {
      var sortedFieldNode = doc.querySelector(".ibexa-table__sort-column--".concat(sortedActiveField));
      if (!sortedFieldNode) {
        return;
      }
      if (parseInt(sortedActiveDirection, 10) === 1) {
        sortedFieldNode.classList.add(CLASS_SORTED_ASC);
      } else {
        sortedFieldNode.classList.add(CLASS_SORTED_DESC);
      }
    }
  };
  setSortedClass();
  trashedDateTimeRangeNode.addEventListener('ibexa:date-time-range-single:change', function (event) {
    var dates = event.detail.dates;
    if (dates.length === 2 || dates.length === 0) {
      formSearch.submit();
    }
  }, false);
  autoSendNodes.forEach(function (node) {
    return node.addEventListener('change', handleAutoSubmitNodes, false);
  });
  sortableColumns.forEach(function (column) {
    return column.addEventListener('click', sortTrashItems, false);
  });
  trashedTypeInput.addEventListener('change', toggleDatesSelectVisibility, false);
  creatorInput.addEventListener('input', handleTyping, false);
  creatorInput.addEventListener('input', handleCreatorInputChange, false);
  usersList.addEventListener('click', handleSelectUser, false);
  updateTrashForm(trashRestoreCheckboxes);
  enableButtons();
  trashRestoreCheckboxes.forEach(function (checkbox) {
    return checkbox.addEventListener('change', handleCheckboxChange, false);
  });
})(window, window.document, window.ibexa, window.React, window.ReactDOMClient, window.Translator, window.flatpickr);

/***/ })

},
/******/ function(__webpack_require__) { // webpackRuntimeModules
/******/ var __webpack_exec__ = function(moduleId) { return __webpack_require__(moduleId); }
/******/ var __webpack_exports__ = (__webpack_exec__("./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/admin.trash.list.js"));
/******/ }
]);