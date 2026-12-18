(self["webpackChunk"] = self["webpackChunk"] || []).push([["ibexa-admin-ui-role-assignment-create-js"],{

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/admin.role_assignment.add.js":
/*!*******************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/admin.role_assignment.add.js ***!
  \*******************************************************************************************************/
/***/ (function() {

function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function ownKeys(e, r) { var t = Object.keys(e); if (Object.getOwnPropertySymbols) { var o = Object.getOwnPropertySymbols(e); r && (o = o.filter(function (r) { return Object.getOwnPropertyDescriptor(e, r).enumerable; })), t.push.apply(t, o); } return t; }
function _objectSpread(e) { for (var r = 1; r < arguments.length; r++) { var t = null != arguments[r] ? arguments[r] : {}; r % 2 ? ownKeys(Object(t), !0).forEach(function (r) { _defineProperty(e, r, t[r]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys(Object(t)).forEach(function (r) { Object.defineProperty(e, r, Object.getOwnPropertyDescriptor(t, r)); }); } return e; }
function _defineProperty(e, r, t) { return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, { value: t, enumerable: !0, configurable: !0, writable: !0 }) : e[r] = t, e; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == _typeof(i) ? i : i + ""; }
function _toPrimitive(t, r) { if ("object" != _typeof(t) || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r || "default"); if ("object" != _typeof(i)) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }
(function (global, doc, ibexa, React, ReactDOMClient) {
  var _this = this;
  var udwContainer = doc.getElementById('react-udw');
  var limitationsRadio = doc.querySelectorAll('.ibexa-assign__limitations-item-radio');
  var selectSubtreeWidget = new ibexa.core.TagViewSelect({
    fieldContainer: doc.querySelector('.ibexa-assign__limitations-item-subtree')
  });
  var selectUsersWidget = new ibexa.core.TagViewSelect({
    fieldContainer: doc.querySelector('.ibexa-assign__users')
  });
  var selectGroupsWidget = new ibexa.core.TagViewSelect({
    fieldContainer: doc.querySelector('.ibexa-assign__groups')
  });
  var selectSubtreeBtn = doc.querySelector('.ibexa-assign__limitations-item-select-subtree');
  var selectUsersBtn = doc.querySelector('#role_assignment_create_users__btn');
  var selectGroupsBtn = doc.querySelector('#role_assignment_create_groups__btn');
  var udwRoot = null;
  var closeUDW = function closeUDW() {
    return udwRoot.unmount();
  };
  var confirmSubtreeUDW = function confirmSubtreeUDW(data) {
    ibexa.helpers.tagViewSelect.buildItemsFromUDWResponse(data, function (item) {
      return item.id;
    }, function (items) {
      selectSubtreeWidget.addItems(items, true);
      closeUDW();
    });
  };
  var openSubtreeUDW = function openSubtreeUDW(event) {
    event.preventDefault();
    var config = JSON.parse(event.currentTarget.dataset.udwConfig);
    var selectedLocations = selectSubtreeWidget.inputField.value;
    var selectedLocationsIds = selectedLocations ? selectedLocations.split(',') : [];
    udwRoot = ReactDOMClient.createRoot(udwContainer);
    udwRoot.render(React.createElement(ibexa.modules.UniversalDiscovery, _objectSpread({
      onConfirm: confirmSubtreeUDW.bind(_this),
      onCancel: closeUDW,
      multiple: true,
      selectedLocations: selectedLocationsIds
    }, config)));
  };
  var confirmUsersAndGroupsUDW = function confirmUsersAndGroupsUDW(widget, selectedItems) {
    ibexa.helpers.tagViewSelect.buildItemsFromUDWResponse(selectedItems, function (item) {
      return item.ContentInfo.Content._id;
    }, function (items) {
      var itemsMap = selectedItems.reduce(function (output, item) {
        return _objectSpread(_objectSpread({}, output), {}, _defineProperty({}, item.ContentInfo.Content._id, item.id));
      }, {});
      widget.addItems(items, true);
      widget.selectBtn.setAttribute('data-items-map', JSON.stringify(itemsMap));
      closeUDW();
    });
  };
  var openUsersAndGroupsUDW = function openUsersAndGroupsUDW(widget, event) {
    event.preventDefault();
    var selectBtn = event.currentTarget;
    var config = JSON.parse(selectBtn.dataset.udwConfig);
    var itemsMap = JSON.parse(selectBtn.dataset.itemsMap);
    var selectedContent = widget.inputField.value;
    var selectedContentIds = selectedContent ? selectedContent.split(',') : [];
    var selectedLocationsIds = selectedContentIds.map(function (contentId) {
      return itemsMap[contentId];
    });
    udwRoot = ReactDOMClient.createRoot(udwContainer);
    udwRoot.render(React.createElement(ibexa.modules.UniversalDiscovery, _objectSpread({
      onConfirm: confirmUsersAndGroupsUDW.bind(_this, widget),
      onCancel: function onCancel() {
        return udwRoot.unmount();
      },
      title: selectBtn.dataset.universaldiscoveryTitle,
      multiple: true,
      selectedLocations: selectedLocationsIds
    }, config)));
  };
  var toggleDisabledState = function toggleDisabledState() {
    limitationsRadio.forEach(function (radio) {
      var disableNode = radio.closest('.ibexa-assign__limitations-item').querySelector(radio.dataset.disableSelector);
      if (disableNode) {
        if (radio.dataset.disableClass) {
          disableNode.classList.toggle(radio.dataset.disableClass, !radio.checked);
        } else {
          disableNode.toggleAttribute('disabled', !radio.checked);
        }
      }
    });
  };
  selectSubtreeBtn.addEventListener('click', openSubtreeUDW, false);
  selectUsersBtn.addEventListener('click', openUsersAndGroupsUDW.bind(null, selectUsersWidget), false);
  selectGroupsBtn.addEventListener('click', openUsersAndGroupsUDW.bind(null, selectGroupsWidget), false);
  limitationsRadio.forEach(function (radio) {
    return radio.addEventListener('change', toggleDisabledState, false);
  });
})(window, window.document, window.ibexa, window.React, window.ReactDOMClient);

/***/ })

},
/******/ function(__webpack_require__) { // webpackRuntimeModules
/******/ var __webpack_exec__ = function(moduleId) { return __webpack_require__(__webpack_require__.s = moduleId); }
/******/ var __webpack_exports__ = (__webpack_exec__("./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/admin.role_assignment.add.js"));
/******/ }
]);