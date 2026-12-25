"use strict";
(self["webpackChunk"] = self["webpackChunk"] || []).push([["ibexa-admin-ui-subitems-js"],{

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/content.type.helper.js":
/*!*********************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/content.type.helper.js ***!
  \*********************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   checkIsContainer: function() { return /* binding */ checkIsContainer; },
/* harmony export */   createContentTypeDataMapByHref: function() { return /* binding */ createContentTypeDataMapByHref; },
/* harmony export */   getContentTypeData: function() { return /* binding */ getContentTypeData; },
/* harmony export */   getContentTypeDataByHref: function() { return /* binding */ getContentTypeDataByHref; },
/* harmony export */   getContentTypeDataMapByHref: function() { return /* binding */ getContentTypeDataMapByHref; },
/* harmony export */   getContentTypeIconUrl: function() { return /* binding */ getContentTypeIconUrl; },
/* harmony export */   getContentTypeIconUrlByHref: function() { return /* binding */ getContentTypeIconUrlByHref; },
/* harmony export */   getContentTypeIdentifierByHref: function() { return /* binding */ getContentTypeIdentifierByHref; },
/* harmony export */   getContentTypeName: function() { return /* binding */ getContentTypeName; },
/* harmony export */   getContentTypeNameByHref: function() { return /* binding */ getContentTypeNameByHref; }
/* harmony export */ });
/* harmony import */ var _context_helper__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./context.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper.js");
/* harmony import */ var _text_helper__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./text.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/text.helper.ts");
function _createForOfIteratorHelper(r, e) { var t = "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (!t) { if (Array.isArray(r) || (t = _unsupportedIterableToArray(r)) || e && r && "number" == typeof r.length) { t && (r = t); var _n = 0, F = function F() {}; return { s: F, n: function n() { return _n >= r.length ? { done: !0 } : { done: !1, value: r[_n++] }; }, e: function e(r) { throw r; }, f: F }; } throw new TypeError("Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); } var o, a = !0, u = !1; return { s: function s() { t = t.call(r); }, n: function n() { var r = t.next(); return a = r.done, r; }, e: function e(r) { u = !0, o = r; }, f: function f() { try { a || null == t.return || t.return(); } finally { if (u) throw o; } } }; }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }


var contentTypesDataMap = null;
var contentTypesDataMapByHref = null;

/**
 * Creates map with content types identifiers as keys for faster lookup
 *
 * @function createContentTypeDataMap
 * @returns {Object} contentTypesDataMap
 */
var createContentTypeDataMap = function createContentTypeDataMap() {
  return Object.values((0,_context_helper__WEBPACK_IMPORTED_MODULE_0__.getAdminUiConfig)().contentTypes).reduce(function (contentTypeDataMap, contentTypeGroup) {
    var _iterator = _createForOfIteratorHelper(contentTypeGroup),
      _step;
    try {
      for (_iterator.s(); !(_step = _iterator.n()).done;) {
        var contentTypeData = _step.value;
        contentTypeDataMap[contentTypeData.identifier] = contentTypeData;
      }
    } catch (err) {
      _iterator.e(err);
    } finally {
      _iterator.f();
    }
    return contentTypeDataMap;
  }, {});
};
var createContentTypeDataMapByHref = function createContentTypeDataMapByHref() {
  return Object.values((0,_context_helper__WEBPACK_IMPORTED_MODULE_0__.getAdminUiConfig)().contentTypes).reduce(function (contentTypeDataMapByHref, contentTypeGroup) {
    var _iterator2 = _createForOfIteratorHelper(contentTypeGroup),
      _step2;
    try {
      for (_iterator2.s(); !(_step2 = _iterator2.n()).done;) {
        var contentTypeData = _step2.value;
        contentTypeDataMapByHref[contentTypeData.href] = contentTypeData;
      }
    } catch (err) {
      _iterator2.e(err);
    } finally {
      _iterator2.f();
    }
    return contentTypeDataMapByHref;
  }, {});
};
var getContentTypeDataMapByHref = function getContentTypeDataMapByHref() {
  if (!contentTypesDataMapByHref) {
    contentTypesDataMapByHref = createContentTypeDataMapByHref();
  }
  return contentTypesDataMapByHref;
};

/**
 * Returns an URL to a content type icon
 *
 * @function getContentTypeIconUrl
 * @param {String} contentTypeIdentifier
 * @returns {String|null} url to icon
 */
var getContentTypeIconUrl = function getContentTypeIconUrl(contentTypeIdentifier) {
  if (!contentTypesDataMap) {
    contentTypesDataMap = createContentTypeDataMap();
  }
  if (!contentTypeIdentifier || !contentTypesDataMap[contentTypeIdentifier]) {
    return null;
  }
  var iconUrl = contentTypesDataMap[contentTypeIdentifier].thumbnail;
  return iconUrl;
};

/**
 * Returns contentType name from contentType identifier
 *
 * @function getContentTypeName
 * @param {String} contentTypeIdentifier
 * @param {boolean} shouldEscapeHTML
 * @returns {String|null} contentType name
 */
var getContentTypeName = function getContentTypeName(contentTypeIdentifier) {
  var shouldEscapeHTML = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : true;
  if (!contentTypesDataMap) {
    contentTypesDataMap = createContentTypeDataMap();
  }
  if (!contentTypeIdentifier || !contentTypesDataMap[contentTypeIdentifier]) {
    return null;
  }
  if (shouldEscapeHTML) {
    return (0,_text_helper__WEBPACK_IMPORTED_MODULE_1__.escapeHTML)(contentTypesDataMap[contentTypeIdentifier].name);
  }
  return contentTypesDataMap[contentTypeIdentifier].name;
};
var getContentTypeData = function getContentTypeData(contentTypeIdentifier) {
  var _contentTypesDataMap$;
  if (!contentTypesDataMap) {
    contentTypesDataMap = createContentTypeDataMap();
  }
  return (_contentTypesDataMap$ = contentTypesDataMap[contentTypeIdentifier]) !== null && _contentTypesDataMap$ !== void 0 ? _contentTypesDataMap$ : null;
};
var getContentTypeIconUrlByHref = function getContentTypeIconUrlByHref(contentTypeHref) {
  if (!contentTypesDataMapByHref) {
    contentTypesDataMapByHref = createContentTypeDataMapByHref();
  }
  if (!contentTypeHref || !contentTypesDataMapByHref[contentTypeHref]) {
    return null;
  }
  var iconUrl = contentTypesDataMapByHref[contentTypeHref].thumbnail;
  return iconUrl;
};
var getContentTypeNameByHref = function getContentTypeNameByHref(contentTypeHref) {
  var _getContentTypeDataBy, _getContentTypeDataBy2;
  return (_getContentTypeDataBy = (_getContentTypeDataBy2 = getContentTypeDataByHref(contentTypeHref)) === null || _getContentTypeDataBy2 === void 0 ? void 0 : _getContentTypeDataBy2.name) !== null && _getContentTypeDataBy !== void 0 ? _getContentTypeDataBy : null;
};
var getContentTypeIdentifierByHref = function getContentTypeIdentifierByHref(contentTypeHref) {
  var _getContentTypeDataBy3, _getContentTypeDataBy4;
  return (_getContentTypeDataBy3 = (_getContentTypeDataBy4 = getContentTypeDataByHref(contentTypeHref)) === null || _getContentTypeDataBy4 === void 0 ? void 0 : _getContentTypeDataBy4.identifier) !== null && _getContentTypeDataBy3 !== void 0 ? _getContentTypeDataBy3 : null;
};
var getContentTypeDataByHref = function getContentTypeDataByHref(contentTypeHref) {
  if (!contentTypesDataMapByHref) {
    contentTypesDataMapByHref = createContentTypeDataMapByHref();
  }
  if (!contentTypeHref || !contentTypesDataMapByHref[contentTypeHref]) {
    return null;
  }
  return contentTypesDataMapByHref[contentTypeHref];
};
var checkIsContainer = function checkIsContainer(contentTypeIdentifier) {
  var _contentTypesDataMap$2, _contentTypesDataMap$3;
  if (!contentTypesDataMap) {
    contentTypesDataMap = createContentTypeDataMap();
  }
  return (_contentTypesDataMap$2 = (_contentTypesDataMap$3 = contentTypesDataMap[contentTypeIdentifier]) === null || _contentTypesDataMap$3 === void 0 ? void 0 : _contentTypesDataMap$3.isContainer) !== null && _contentTypesDataMap$2 !== void 0 ? _contentTypesDataMap$2 : false;
};


/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper.js":
/*!****************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper.js ***!
  \****************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   SYSTEM_ROOT_LOCATION: function() { return /* binding */ SYSTEM_ROOT_LOCATION; },
/* harmony export */   SYSTEM_ROOT_LOCATION_ID: function() { return /* binding */ SYSTEM_ROOT_LOCATION_ID; },
/* harmony export */   SYSTEM_ROOT_LOCATION_PATH: function() { return /* binding */ SYSTEM_ROOT_LOCATION_PATH; },
/* harmony export */   getAdminUiConfig: function() { return /* binding */ getAdminUiConfig; },
/* harmony export */   getBootstrap: function() { return /* binding */ getBootstrap; },
/* harmony export */   getFlatpickr: function() { return /* binding */ getFlatpickr; },
/* harmony export */   getMoment: function() { return /* binding */ getMoment; },
/* harmony export */   getPopper: function() { return /* binding */ getPopper; },
/* harmony export */   getRestInfo: function() { return /* binding */ getRestInfo; },
/* harmony export */   getRootDOMElement: function() { return /* binding */ getRootDOMElement; },
/* harmony export */   getRouting: function() { return /* binding */ getRouting; },
/* harmony export */   getTranslator: function() { return /* binding */ getTranslator; },
/* harmony export */   isExternalInstance: function() { return /* binding */ isExternalInstance; },
/* harmony export */   setAdminUiConfig: function() { return /* binding */ setAdminUiConfig; },
/* harmony export */   setBootstrap: function() { return /* binding */ setBootstrap; },
/* harmony export */   setFlatpickr: function() { return /* binding */ setFlatpickr; },
/* harmony export */   setMoment: function() { return /* binding */ setMoment; },
/* harmony export */   setPopper: function() { return /* binding */ setPopper; },
/* harmony export */   setRestInfo: function() { return /* binding */ setRestInfo; },
/* harmony export */   setRootDOMElement: function() { return /* binding */ setRootDOMElement; },
/* harmony export */   setRouting: function() { return /* binding */ setRouting; },
/* harmony export */   setTranslator: function() { return /* binding */ setTranslator; }
/* harmony export */ });
var _window$ibexa, _document$querySelect, _document$querySelect2;
var _window = window,
  bootstrap = _window.bootstrap,
  flatpickr = _window.flatpickr,
  moment = _window.moment,
  Popper = _window.Popper,
  Routing = _window.Routing,
  Translator = _window.Translator;
var adminUiConfig = (_window$ibexa = window.ibexa) === null || _window$ibexa === void 0 ? void 0 : _window$ibexa.adminUiConfig;
var rootDOMElement = document.body;
var restInfo = {
  accessToken: null,
  instanceUrl: window.location.origin,
  token: (_document$querySelect = document.querySelector('meta[name="CSRF-Token"]')) === null || _document$querySelect === void 0 ? void 0 : _document$querySelect.content,
  siteaccess: (_document$querySelect2 = document.querySelector('meta[name="SiteAccess"]')) === null || _document$querySelect2 === void 0 ? void 0 : _document$querySelect2.content
};
var SYSTEM_ROOT_LOCATION_ID = 1;
var SYSTEM_ROOT_LOCATION_PATH = "/".concat(SYSTEM_ROOT_LOCATION_ID, "/");
var SYSTEM_ROOT_LOCATION = {
  pathString: SYSTEM_ROOT_LOCATION_PATH
};
var setRestInfo = function setRestInfo(_ref) {
  var instanceUrl = _ref.instanceUrl,
    accessToken = _ref.accessToken,
    token = _ref.token,
    siteaccess = _ref.siteaccess;
  restInfo.instanceUrl = instanceUrl !== null && instanceUrl !== void 0 ? instanceUrl : restInfo.instanceUrl;
  restInfo.accessToken = accessToken !== null && accessToken !== void 0 ? accessToken : restInfo.accessToken;
  restInfo.token = token !== null && token !== void 0 ? token : restInfo.token;
  restInfo.siteaccess = siteaccess !== null && siteaccess !== void 0 ? siteaccess : restInfo.siteaccess;
};
var setAdminUiConfig = function setAdminUiConfig(loadedAdminUiConfig) {
  return adminUiConfig = loadedAdminUiConfig;
};
var setBootstrap = function setBootstrap(bootstrapInstance) {
  var forceSet = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : false;
  if (!bootstrap || forceSet) {
    bootstrap = bootstrapInstance;
  }
};
var setFlatpickr = function setFlatpickr(flatpickrInstance) {
  var forceSet = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : false;
  if (!flatpickr || forceSet) {
    flatpickr = flatpickrInstance;
  }
};
var setMoment = function setMoment(momentInstance) {
  var forceSet = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : false;
  if (!moment || forceSet) {
    moment = momentInstance;
  }
};
var setPopper = function setPopper(PopperInstance) {
  var forceSet = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : false;
  if (!Popper || forceSet) {
    Popper = PopperInstance;
  }
};
var setRouting = function setRouting(RoutingInstance) {
  var forceSet = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : false;
  if (!Routing || forceSet) {
    Routing = RoutingInstance;
  }
};
var setTranslator = function setTranslator(TranslatorInstance) {
  var forceSet = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : false;
  if (!Translator || forceSet) {
    Translator = TranslatorInstance;
  }
};
var setRootDOMElement = function setRootDOMElement(rootDOMElementParam) {
  return rootDOMElement = rootDOMElementParam;
};
var getAdminUiConfig = function getAdminUiConfig() {
  return adminUiConfig;
};
var getBootstrap = function getBootstrap() {
  return bootstrap;
};
var getFlatpickr = function getFlatpickr() {
  return flatpickr;
};
var getMoment = function getMoment() {
  return moment;
};
var getPopper = function getPopper() {
  return Popper;
};
var getRouting = function getRouting() {
  return Routing;
};
var getTranslator = function getTranslator() {
  return Translator;
};
var getRestInfo = function getRestInfo() {
  return restInfo;
};
var getRootDOMElement = function getRootDOMElement() {
  return rootDOMElement;
};
var isExternalInstance = function isExternalInstance() {
  var instanceUrl = restInfo.instanceUrl;
  return window.origin !== instanceUrl;
};

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/icon.helper.js":
/*!*************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/icon.helper.js ***!
  \*************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   getIconPath: function() { return /* binding */ getIconPath; }
/* harmony export */ });
/* harmony import */ var _context_helper__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./context.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper.js");

var getIconPath = function getIconPath(aliasPath, iconSet) {
  var adminUiConfig = (0,_context_helper__WEBPACK_IMPORTED_MODULE_0__.getAdminUiConfig)();
  var _adminUiConfig$iconPa = adminUiConfig.iconPaths,
    defaultIconSet = _adminUiConfig$iconPa.defaultIconSet,
    iconSets = _adminUiConfig$iconPa.iconSets,
    iconAliases = _adminUiConfig$iconPa.iconAliases;
  var path = iconAliases[aliasPath] || aliasPath;
  if (!iconSet) {
    iconSet = defaultIconSet;
  }
  var iconSetPath = iconSets[iconSet];
  return "".concat(iconSetPath, "#").concat(path);
};


/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/notification.helper.js":
/*!*********************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/notification.helper.js ***!
  \*********************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   showErrorNotification: function() { return /* binding */ showErrorNotification; },
/* harmony export */   showInfoNotification: function() { return /* binding */ showInfoNotification; },
/* harmony export */   showNotification: function() { return /* binding */ showNotification; },
/* harmony export */   showSuccessNotification: function() { return /* binding */ showSuccessNotification; },
/* harmony export */   showWarningNotification: function() { return /* binding */ showWarningNotification; }
/* harmony export */ });
/* harmony import */ var _context_helper__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./context.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper.js");

var NOTIFICATION_INFO_LABEL = 'info';
var NOTIFICATION_SUCCESS_LABEL = 'success';
var NOTIFICATION_WARNING_LABEL = 'warning';
var NOTIFICATION_ERROR_LABEL = 'error';

/**
 * Dispatches notification event
 *
 * @function showNotification
 * @param {Object} detail
 * @param {String} detail.message
 * @param {String} detail.label
 * @param {Function} [detail.onShow] to be called after notification Node was added
 * @param {Object} detail.rawPlaceholdersMap
 */
var showNotification = function showNotification(detail) {
  var rootDOMElement = (0,_context_helper__WEBPACK_IMPORTED_MODULE_0__.getRootDOMElement)();
  var event = new CustomEvent('ibexa-notify', {
    detail: detail
  });
  rootDOMElement.dispatchEvent(event);
};

/**
 * Dispatches info notification event
 *
 * @function showInfoNotification
 * @param {String} message
 * @param {Function} [onShow] to be called after notification Node was added
 * @param {Object} rawPlaceholdersMap
 */
var showInfoNotification = function showInfoNotification(message, onShow) {
  var rawPlaceholdersMap = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : {};
  return showNotification({
    message: message,
    label: NOTIFICATION_INFO_LABEL,
    onShow: onShow,
    rawPlaceholdersMap: rawPlaceholdersMap
  });
};

/**
 * Dispatches success notification event
 *
 * @function showSuccessNotification
 * @param {String} message
 * @param {Function} [onShow] to be called after notification Node was added
 * @param {Object} rawPlaceholdersMap
 */
var showSuccessNotification = function showSuccessNotification(message, onShow) {
  var rawPlaceholdersMap = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : {};
  return showNotification({
    message: message,
    label: NOTIFICATION_SUCCESS_LABEL,
    onShow: onShow,
    rawPlaceholdersMap: rawPlaceholdersMap
  });
};

/**
 * Dispatches warning notification event
 *
 * @function showWarningNotification
 * @param {String} message
 * @param {Function} [onShow] to be called after notification Node was added
 * @param {Object} rawPlaceholdersMap
 */
var showWarningNotification = function showWarningNotification(message, onShow) {
  var rawPlaceholdersMap = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : {};
  return showNotification({
    message: message,
    label: NOTIFICATION_WARNING_LABEL,
    onShow: onShow,
    rawPlaceholdersMap: rawPlaceholdersMap
  });
};

/**
 * Dispatches error notification event
 *
 * @function showErrorNotification
 * @param {(string | Error)} error
 * @param {Function} [onShow] to be called after notification Node was added
 * @param {Object} rawPlaceholdersMap
 */
var showErrorNotification = function showErrorNotification(error, onShow) {
  var rawPlaceholdersMap = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : {};
  var isErrorObj = error instanceof Error;
  var message = isErrorObj ? error.message : error;
  showNotification({
    message: message,
    label: NOTIFICATION_ERROR_LABEL,
    onShow: onShow,
    rawPlaceholdersMap: rawPlaceholdersMap
  });
};


/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/pagination.helper.js":
/*!*******************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/pagination.helper.js ***!
  \*******************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   computePages: function() { return /* binding */ computePages; }
/* harmony export */ });
/**
 * Computes array with pagination pages.
 *
 * Example 1: [ 1, "...", 5, 6, 7, 8, 9, 10 ] (for: proximity = 2; pagesNumber = 10; activePageIndex = 7)
 * Example 2: [ 1, "...", 3, 4, 5, 6, 7, "...", 10 ] (for: proximity = 2; pagesNumber = 10; activePageIndex = 5)
 * Example 3: [ 1, "...", 8, 9, 10, 11, 12, "...", 20 ] (for: proximity = 2; pagesNumber = 20; activePageIndex = 10)
 *
 * @param {Object} params
 * @param {Number} params.proximity
 * @param {Number} params.activePageIndex
 * @param {Number} params.pagesCount
 * @param {String} params.separator
 *
 * @returns {Array}
 */
var computePages = function computePages(_ref) {
  var _ref$proximity = _ref.proximity,
    proximity = _ref$proximity === void 0 ? 2 : _ref$proximity,
    activePageIndex = _ref.activePageIndex,
    pagesCount = _ref.pagesCount,
    _ref$separator = _ref.separator,
    separator = _ref$separator === void 0 ? '...' : _ref$separator;
  var pages = [];
  var wasSeparator = false;
  for (var i = 1; i <= pagesCount; i++) {
    var isFirstPage = i === 1;
    var isLastPage = i === pagesCount;
    var isInRange = i >= activePageIndex + 1 - proximity && i <= activePageIndex + 1 + proximity;
    if (isFirstPage || isLastPage || isInRange) {
      pages.push(i);
      wasSeparator = false;
    } else if (!wasSeparator) {
      pages.push(separator);
      wasSeparator = true;
    }
  }
  return pages;
};


/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/request.helper.js":
/*!****************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/request.helper.js ***!
  \****************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   getJsonFromResponse: function() { return /* binding */ getJsonFromResponse; },
/* harmony export */   getRequestHeaders: function() { return /* binding */ getRequestHeaders; },
/* harmony export */   getRequestMode: function() { return /* binding */ getRequestMode; },
/* harmony export */   getStatusFromResponse: function() { return /* binding */ getStatusFromResponse; },
/* harmony export */   getTextFromResponse: function() { return /* binding */ getTextFromResponse; }
/* harmony export */ });
/* harmony import */ var _context_helper__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./context.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper.js");
function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function ownKeys(e, r) { var t = Object.keys(e); if (Object.getOwnPropertySymbols) { var o = Object.getOwnPropertySymbols(e); r && (o = o.filter(function (r) { return Object.getOwnPropertyDescriptor(e, r).enumerable; })), t.push.apply(t, o); } return t; }
function _objectSpread(e) { for (var r = 1; r < arguments.length; r++) { var t = null != arguments[r] ? arguments[r] : {}; r % 2 ? ownKeys(Object(t), !0).forEach(function (r) { _defineProperty(e, r, t[r]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys(Object(t)).forEach(function (r) { Object.defineProperty(e, r, Object.getOwnPropertyDescriptor(t, r)); }); } return e; }
function _defineProperty(e, r, t) { return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, { value: t, enumerable: !0, configurable: !0, writable: !0 }) : e[r] = t, e; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == _typeof(i) ? i : i + ""; }
function _toPrimitive(t, r) { if ("object" != _typeof(t) || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r || "default"); if ("object" != _typeof(i)) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }
function _regenerator() { /*! regenerator-runtime -- Copyright (c) 2014-present, Facebook, Inc. -- license (MIT): https://github.com/babel/babel/blob/main/packages/babel-helpers/LICENSE */ var e, t, r = "function" == typeof Symbol ? Symbol : {}, n = r.iterator || "@@iterator", o = r.toStringTag || "@@toStringTag"; function i(r, n, o, i) { var c = n && n.prototype instanceof Generator ? n : Generator, u = Object.create(c.prototype); return _regeneratorDefine2(u, "_invoke", function (r, n, o) { var i, c, u, f = 0, p = o || [], y = !1, G = { p: 0, n: 0, v: e, a: d, f: d.bind(e, 4), d: function d(t, r) { return i = t, c = 0, u = e, G.n = r, a; } }; function d(r, n) { for (c = r, u = n, t = 0; !y && f && !o && t < p.length; t++) { var o, i = p[t], d = G.p, l = i[2]; r > 3 ? (o = l === n) && (u = i[(c = i[4]) ? 5 : (c = 3, 3)], i[4] = i[5] = e) : i[0] <= d && ((o = r < 2 && d < i[1]) ? (c = 0, G.v = n, G.n = i[1]) : d < l && (o = r < 3 || i[0] > n || n > l) && (i[4] = r, i[5] = n, G.n = l, c = 0)); } if (o || r > 1) return a; throw y = !0, n; } return function (o, p, l) { if (f > 1) throw TypeError("Generator is already running"); for (y && 1 === p && d(p, l), c = p, u = l; (t = c < 2 ? e : u) || !y;) { i || (c ? c < 3 ? (c > 1 && (G.n = -1), d(c, u)) : G.n = u : G.v = u); try { if (f = 2, i) { if (c || (o = "next"), t = i[o]) { if (!(t = t.call(i, u))) throw TypeError("iterator result is not an object"); if (!t.done) return t; u = t.value, c < 2 && (c = 0); } else 1 === c && (t = i.return) && t.call(i), c < 2 && (u = TypeError("The iterator does not provide a '" + o + "' method"), c = 1); i = e; } else if ((t = (y = G.n < 0) ? u : r.call(n, G)) !== a) break; } catch (t) { i = e, c = 1, u = t; } finally { f = 1; } } return { value: t, done: y }; }; }(r, o, i), !0), u; } var a = {}; function Generator() {} function GeneratorFunction() {} function GeneratorFunctionPrototype() {} t = Object.getPrototypeOf; var c = [][n] ? t(t([][n]())) : (_regeneratorDefine2(t = {}, n, function () { return this; }), t), u = GeneratorFunctionPrototype.prototype = Generator.prototype = Object.create(c); function f(e) { return Object.setPrototypeOf ? Object.setPrototypeOf(e, GeneratorFunctionPrototype) : (e.__proto__ = GeneratorFunctionPrototype, _regeneratorDefine2(e, o, "GeneratorFunction")), e.prototype = Object.create(u), e; } return GeneratorFunction.prototype = GeneratorFunctionPrototype, _regeneratorDefine2(u, "constructor", GeneratorFunctionPrototype), _regeneratorDefine2(GeneratorFunctionPrototype, "constructor", GeneratorFunction), GeneratorFunction.displayName = "GeneratorFunction", _regeneratorDefine2(GeneratorFunctionPrototype, o, "GeneratorFunction"), _regeneratorDefine2(u), _regeneratorDefine2(u, o, "Generator"), _regeneratorDefine2(u, n, function () { return this; }), _regeneratorDefine2(u, "toString", function () { return "[object Generator]"; }), (_regenerator = function _regenerator() { return { w: i, m: f }; })(); }
function _regeneratorDefine2(e, r, n, t) { var i = Object.defineProperty; try { i({}, "", {}); } catch (e) { i = 0; } _regeneratorDefine2 = function _regeneratorDefine(e, r, n, t) { function o(r, n) { _regeneratorDefine2(e, r, function (e) { return this._invoke(r, n, e); }); } r ? i ? i(e, r, { value: n, enumerable: !t, configurable: !t, writable: !t }) : e[r] = n : (o("next", 0), o("throw", 1), o("return", 2)); }, _regeneratorDefine2(e, r, n, t); }
function asyncGeneratorStep(n, t, e, r, o, a, c) { try { var i = n[a](c), u = i.value; } catch (n) { return void e(n); } i.done ? t(u) : Promise.resolve(u).then(r, o); }
function _asyncToGenerator(n) { return function () { var t = this, e = arguments; return new Promise(function (r, o) { var a = n.apply(t, e); function _next(n) { asyncGeneratorStep(a, r, o, _next, _throw, "next", n); } function _throw(n) { asyncGeneratorStep(a, r, o, _next, _throw, "throw", n); } _next(void 0); }); }; }

var defaultGetErrorMessage = function defaultGetErrorMessage() {
  var error = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : {};
  return error.errorMessage;
};
var getErrorMessageObject = function getErrorMessageObject(response) {
  var responseErrorMessage = response.json().then(function (jsonResponse) {
    var _jsonResponse$ErrorMe;
    return (_jsonResponse$ErrorMe = jsonResponse.ErrorMessage) !== null && _jsonResponse$ErrorMe !== void 0 ? _jsonResponse$ErrorMe : jsonResponse;
  });
  return responseErrorMessage;
};
var handleRequest = /*#__PURE__*/function () {
  var _ref = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee(response) {
    var getErrorMessage,
      Translator,
      responseErrorMessageObject,
      errorMessage,
      defaultErrorMsg,
      _args = arguments;
    return _regenerator().w(function (_context) {
      while (1) switch (_context.n) {
        case 0:
          getErrorMessage = _args.length > 1 && _args[1] !== undefined ? _args[1] : defaultGetErrorMessage;
          if (response.ok) {
            _context.n = 2;
            break;
          }
          Translator = (0,_context_helper__WEBPACK_IMPORTED_MODULE_0__.getTranslator)();
          _context.n = 1;
          return getErrorMessageObject(response);
        case 1:
          responseErrorMessageObject = _context.v;
          errorMessage = getErrorMessage(responseErrorMessageObject) || response.statusText;
          defaultErrorMsg = Translator.trans(/* @Desc("Something went wrong. Try to refresh the page or contact your administrator.") */'error.request.default_msg');
          throw Error(errorMessage || defaultErrorMsg);
        case 2:
          return _context.a(2, response);
      }
    }, _callee);
  }));
  return function handleRequest(_x) {
    return _ref.apply(this, arguments);
  };
}();
var getJsonFromResponse = /*#__PURE__*/function () {
  var _ref2 = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee2(response, getErrorMessage) {
    var parsedRequest;
    return _regenerator().w(function (_context2) {
      while (1) switch (_context2.n) {
        case 0:
          _context2.n = 1;
          return handleRequest(response, getErrorMessage);
        case 1:
          parsedRequest = _context2.v;
          return _context2.a(2, parsedRequest.json());
      }
    }, _callee2);
  }));
  return function getJsonFromResponse(_x2, _x3) {
    return _ref2.apply(this, arguments);
  };
}();
var getTextFromResponse = /*#__PURE__*/function () {
  var _ref3 = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee3(response) {
    var parsedRequest;
    return _regenerator().w(function (_context3) {
      while (1) switch (_context3.n) {
        case 0:
          _context3.n = 1;
          return handleRequest(response);
        case 1:
          parsedRequest = _context3.v;
          return _context3.a(2, parsedRequest.text());
      }
    }, _callee3);
  }));
  return function getTextFromResponse(_x4) {
    return _ref3.apply(this, arguments);
  };
}();
var getStatusFromResponse = /*#__PURE__*/function () {
  var _ref4 = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee4(response) {
    var parsedRequest;
    return _regenerator().w(function (_context4) {
      while (1) switch (_context4.n) {
        case 0:
          _context4.n = 1;
          return handleRequest(response);
        case 1:
          parsedRequest = _context4.v;
          return _context4.a(2, parsedRequest.status);
      }
    }, _callee4);
  }));
  return function getStatusFromResponse(_x5) {
    return _ref4.apply(this, arguments);
  };
}();
var getRequestMode = function getRequestMode(_ref5) {
  var instanceUrl = _ref5.instanceUrl;
  return window.location.origin === instanceUrl ? 'same-origin' : 'cors';
};
var getRequestHeaders = function getRequestHeaders(_ref6) {
  var token = _ref6.token,
    siteaccess = _ref6.siteaccess,
    accessToken = _ref6.accessToken,
    extraHeaders = _ref6.extraHeaders;
  if (accessToken) {
    return _objectSpread(_objectSpread({
      Authorization: "Bearer ".concat(accessToken)
    }, siteaccess && {
      'X-Siteaccess': siteaccess
    }), extraHeaders);
  }
  return _objectSpread(_objectSpread(_objectSpread({}, token && {
    'X-CSRF-Token': token
  }), siteaccess && {
    'X-Siteaccess': siteaccess
  }), extraHeaders);
};


/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/table.helper.js":
/*!**************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/table.helper.js ***!
  \**************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   parseCheckbox: function() { return /* binding */ parseCheckbox; }
/* harmony export */ });
var _this = undefined;
var _window = window,
  doc = _window.document;
var onChangeHandler = function onChangeHandler(activeClass, event) {
  var checked = event.target.checked;
  var action = checked ? 'add' : 'remove';
  var parentRow = event.target.closest('tr');
  parentRow.classList[action](activeClass);
};
var parseCheckbox = function parseCheckbox(checkboxSelector, activeClass) {
  doc.querySelectorAll(checkboxSelector).forEach(function (checkboxNode) {
    checkboxNode.addEventListener('change', onChangeHandler.bind(_this, activeClass), false);
  });
};


/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/timezone.helper.js":
/*!*****************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/timezone.helper.js ***!
  \*****************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   convertDateToTimezone: function() { return /* binding */ convertDateToTimezone; },
/* harmony export */   formatFullDateTime: function() { return /* binding */ formatFullDateTime; },
/* harmony export */   formatShortDateTime: function() { return /* binding */ formatShortDateTime; },
/* harmony export */   getBrowserTimezone: function() { return /* binding */ getBrowserTimezone; },
/* harmony export */   is24hrFormat: function() { return /* binding */ is24hrFormat; }
/* harmony export */ });
/* harmony import */ var _context_helper__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./context.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper.js");

var convertDateToTimezone = function convertDateToTimezone(date) {
  var timezone = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : (0,_context_helper__WEBPACK_IMPORTED_MODULE_0__.getAdminUiConfig)().timezone;
  var forceSameTime = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : false;
  var moment = (0,_context_helper__WEBPACK_IMPORTED_MODULE_0__.getMoment)();
  return moment(date).tz(timezone, forceSameTime);
};
var formatDate = function formatDate(date) {
  var timezone = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : null;
  var format = arguments.length > 2 ? arguments[2] : undefined;
  if (timezone) {
    date = convertDateToTimezone(date, timezone);
  }
  var moment = (0,_context_helper__WEBPACK_IMPORTED_MODULE_0__.getMoment)();
  return moment(date).formatICU(format);
};
var formatFullDateTime = function formatFullDateTime(date) {
  var timezone = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : (0,_context_helper__WEBPACK_IMPORTED_MODULE_0__.getAdminUiConfig)().timezone;
  var format = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : (0,_context_helper__WEBPACK_IMPORTED_MODULE_0__.getAdminUiConfig)().dateFormat.fullDateTime;
  return formatDate(date, timezone, format);
};
var formatShortDateTime = function formatShortDateTime(date) {
  var timezone = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : (0,_context_helper__WEBPACK_IMPORTED_MODULE_0__.getAdminUiConfig)().timezone;
  var format = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : (0,_context_helper__WEBPACK_IMPORTED_MODULE_0__.getAdminUiConfig)().dateFormat.shortDateTime;
  return formatDate(date, timezone, format);
};
var getBrowserTimezone = function getBrowserTimezone() {
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
};
var is24hrFormat = function is24hrFormat() {
  var format = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : (0,_context_helper__WEBPACK_IMPORTED_MODULE_0__.getAdminUiConfig)().dateFormat.shortTime;
  var formatWithoutLiterals = format.replace(/\[[^\]]*]|'[^']*'/g, '');
  return !formatWithoutLiterals.includes('a') && !formatWithoutLiterals.includes('A');
};


/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/helpers/css.class.names.js":
/*!***************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/helpers/css.class.names.js ***!
  \***************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   createCssClassNames: function() { return /* binding */ createCssClassNames; }
/* harmony export */ });
function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t.return && (u = t.return(), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }
var createCssClassNames = function createCssClassNames(classes) {
  if (Object.prototype.toString.call(classes) !== '[object Object]') {
    return '';
  }
  return Object.entries(classes).reduce(function (total, _ref) {
    var _ref2 = _slicedToArray(_ref, 2),
      name = _ref2[0],
      condition = _ref2[1];
    if (condition) {
      return "".concat(total, " ").concat(name);
    }
    return total;
  }, '').trim();
};

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/helpers/deep.clone.helper.js":
/*!*****************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/helpers/deep.clone.helper.js ***!
  \*****************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
/**
 * Clones any object. Faster alternative to `JSON.parse(JSON.stringify)`
 *
 * @function deepClone
 * @param {Any} data
 * @returns {Any} cloned data
 */
var _deepClone = function deepClone(data) {
  var clonedData;
  if (_typeof(data) !== 'object') {
    return data;
  }
  if (!data) {
    return data;
  }
  if (Object.prototype.toString.apply(data) === '[object Array]') {
    clonedData = [];
    for (var i = 0; i < data.length; i++) {
      clonedData[i] = _deepClone(data[i]);
    }
    return clonedData;
  }
  clonedData = {};
  for (var _i in data) {
    if (Object.prototype.hasOwnProperty.call(data, _i)) {
      clonedData[_i] = _deepClone(data[_i]);
    }
  }
  return clonedData;
};
/* harmony default export */ __webpack_exports__["default"] = (_deepClone);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/icon/icon.js":
/*!*************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/icon/icon.js ***!
  \*************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! prop-types */ "prop-types");
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(prop_types__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @ibexa-admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper.js");
/* harmony import */ var _helpers_css_class_names__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../helpers/css.class.names */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/helpers/css.class.names.js");
/* harmony import */ var _urlIcon__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ./urlIcon */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/icon/urlIcon.js");
/* harmony import */ var _includedIcon__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ./includedIcon */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/icon/includedIcon.js");
function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function _defineProperty(e, r, t) { return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, { value: t, enumerable: !0, configurable: !0, writable: !0 }) : e[r] = t, e; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == _typeof(i) ? i : i + ""; }
function _toPrimitive(t, r) { if ("object" != _typeof(t) || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r || "default"); if ("object" != _typeof(i)) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }






var Icon = function Icon(_ref) {
  var _ref$extraClasses = _ref.extraClasses,
    extraClasses = _ref$extraClasses === void 0 ? '' : _ref$extraClasses,
    _ref$name = _ref.name,
    name = _ref$name === void 0 ? null : _ref$name,
    _ref$customPath = _ref.customPath,
    customPath = _ref$customPath === void 0 ? '' : _ref$customPath,
    _ref$useIncludedIcon = _ref.useIncludedIcon,
    useIncludedIcon = _ref$useIncludedIcon === void 0 ? false : _ref$useIncludedIcon,
    _ref$defaultIconName = _ref.defaultIconName,
    defaultIconName = _ref$defaultIconName === void 0 ? 'about-info' : _ref$defaultIconName;
  var cssClass = (0,_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_3__.createCssClassNames)(_defineProperty({
    'ibexa-icon': true
  }, extraClasses, true));
  var isIconIncluded = useIncludedIcon || (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_2__.isExternalInstance)();
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement((react__WEBPACK_IMPORTED_MODULE_0___default().Fragment), null, isIconIncluded ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_includedIcon__WEBPACK_IMPORTED_MODULE_5__["default"], {
    cssClass: cssClass,
    name: name,
    defaultIconName: defaultIconName
  }) : /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_urlIcon__WEBPACK_IMPORTED_MODULE_4__["default"], {
    cssClass: cssClass,
    name: name,
    customPath: customPath
  }));
};
Icon.propTypes = {
  extraClasses: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string),
  name: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string),
  customPath: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string),
  useIncludedIcon: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().bool),
  defaultIconName: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string)
};
/* harmony default export */ __webpack_exports__["default"] = (Icon);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/icon/includedIcon.js":
/*!*********************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/icon/includedIcon.js ***!
  \*********************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! prop-types */ "prop-types");
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(prop_types__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _ids_assets_img_icons_add_svg__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @ids-assets/img/icons/add.svg */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/add.svg");
/* harmony import */ var _ids_assets_img_icons_alert_error_svg__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! @ids-assets/img/icons/alert-error.svg */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/alert-error.svg");
/* harmony import */ var _ids_assets_img_icons_alert_warning_svg__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! @ids-assets/img/icons/alert-warning.svg */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/alert-warning.svg");
/* harmony import */ var _ids_assets_img_icons_app_blog_svg__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! @ids-assets/img/icons/app-blog.svg */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/app-blog.svg");
/* harmony import */ var _ids_assets_img_icons_arrow_chevron_down_svg__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! @ids-assets/img/icons/arrow-chevron-down.svg */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/arrow-chevron-down.svg");
/* harmony import */ var _ids_assets_img_icons_arrow_chevron_up_svg__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! @ids-assets/img/icons/arrow-chevron-up.svg */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/arrow-chevron-up.svg");
/* harmony import */ var _ids_assets_img_icons_arrow_expand_left_svg__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! @ids-assets/img/icons/arrow-expand-left.svg */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/arrow-expand-left.svg");
/* harmony import */ var _ids_assets_img_icons_arrow_left_svg__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(/*! @ids-assets/img/icons/arrow-left.svg */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/arrow-left.svg");
/* harmony import */ var _ids_assets_img_icons_arrow_rotate_svg__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(/*! @ids-assets/img/icons/arrow-rotate.svg */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/arrow-rotate.svg");
/* harmony import */ var _ids_assets_img_icons_calendar_svg__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__(/*! @ids-assets/img/icons/calendar.svg */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/calendar.svg");
/* harmony import */ var _ids_assets_img_icons_check_circle_svg__WEBPACK_IMPORTED_MODULE_12__ = __webpack_require__(/*! @ids-assets/img/icons/check-circle.svg */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/check-circle.svg");
/* harmony import */ var _ids_assets_img_icons_content_tree_svg__WEBPACK_IMPORTED_MODULE_13__ = __webpack_require__(/*! @ids-assets/img/icons/content-tree.svg */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/content-tree.svg");
/* harmony import */ var _ids_assets_img_icons_discard_svg__WEBPACK_IMPORTED_MODULE_14__ = __webpack_require__(/*! @ids-assets/img/icons/discard.svg */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/discard.svg");
/* harmony import */ var _ids_assets_img_icons_discard_circle_svg__WEBPACK_IMPORTED_MODULE_15__ = __webpack_require__(/*! @ids-assets/img/icons/discard-circle.svg */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/discard-circle.svg");
/* harmony import */ var _ids_assets_img_icons_download_svg__WEBPACK_IMPORTED_MODULE_16__ = __webpack_require__(/*! @ids-assets/img/icons/download.svg */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/download.svg");
/* harmony import */ var _ids_assets_img_icons_drag_svg__WEBPACK_IMPORTED_MODULE_17__ = __webpack_require__(/*! @ids-assets/img/icons/drag.svg */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/drag.svg");
/* harmony import */ var _ids_assets_img_icons_duplicate_svg__WEBPACK_IMPORTED_MODULE_18__ = __webpack_require__(/*! @ids-assets/img/icons/duplicate.svg */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/duplicate.svg");
/* harmony import */ var _ids_assets_img_icons_edit_svg__WEBPACK_IMPORTED_MODULE_19__ = __webpack_require__(/*! @ids-assets/img/icons/edit.svg */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/edit.svg");
/* harmony import */ var _ids_assets_img_icons_file_svg__WEBPACK_IMPORTED_MODULE_20__ = __webpack_require__(/*! @ids-assets/img/icons/file.svg */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/file.svg");
/* harmony import */ var _ids_assets_img_icons_file_text_svg__WEBPACK_IMPORTED_MODULE_21__ = __webpack_require__(/*! @ids-assets/img/icons/file-text.svg */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/file-text.svg");
/* harmony import */ var _ids_assets_img_icons_filters_svg__WEBPACK_IMPORTED_MODULE_22__ = __webpack_require__(/*! @ids-assets/img/icons/filters.svg */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/filters.svg");
/* harmony import */ var _ids_assets_img_icons_folder_svg__WEBPACK_IMPORTED_MODULE_23__ = __webpack_require__(/*! @ids-assets/img/icons/folder.svg */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/folder.svg");
/* harmony import */ var _ids_assets_img_icons_form_check_svg__WEBPACK_IMPORTED_MODULE_24__ = __webpack_require__(/*! @ids-assets/img/icons/form-check.svg */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/form-check.svg");
/* harmony import */ var _ids_assets_img_icons_form_check_square_svg__WEBPACK_IMPORTED_MODULE_25__ = __webpack_require__(/*! @ids-assets/img/icons/form-check-square.svg */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/form-check-square.svg");
/* harmony import */ var _ids_assets_img_icons_form_input_svg__WEBPACK_IMPORTED_MODULE_26__ = __webpack_require__(/*! @ids-assets/img/icons/form-input.svg */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/form-input.svg");
/* harmony import */ var _ids_assets_img_icons_help_svg__WEBPACK_IMPORTED_MODULE_27__ = __webpack_require__(/*! @ids-assets/img/icons/help.svg */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/help.svg");
/* harmony import */ var _ids_assets_img_icons_image_svg__WEBPACK_IMPORTED_MODULE_28__ = __webpack_require__(/*! @ids-assets/img/icons/image.svg */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/image.svg");
/* harmony import */ var _ids_assets_img_icons_image_gallery_svg__WEBPACK_IMPORTED_MODULE_29__ = __webpack_require__(/*! @ids-assets/img/icons/image-gallery.svg */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/image-gallery.svg");
/* harmony import */ var _ids_assets_img_icons_image_upload_svg__WEBPACK_IMPORTED_MODULE_30__ = __webpack_require__(/*! @ids-assets/img/icons/image-upload.svg */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/image-upload.svg");
/* harmony import */ var _ids_assets_img_icons_info_circle_svg__WEBPACK_IMPORTED_MODULE_31__ = __webpack_require__(/*! @ids-assets/img/icons/info-circle.svg */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/info-circle.svg");
/* harmony import */ var _ids_assets_img_icons_info_square_svg__WEBPACK_IMPORTED_MODULE_32__ = __webpack_require__(/*! @ids-assets/img/icons/info-square.svg */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/info-square.svg");
/* harmony import */ var _ids_assets_img_icons_layout_navbar_svg__WEBPACK_IMPORTED_MODULE_33__ = __webpack_require__(/*! @ids-assets/img/icons/layout-navbar.svg */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/layout-navbar.svg");
/* harmony import */ var _ids_assets_img_icons_more_svg__WEBPACK_IMPORTED_MODULE_34__ = __webpack_require__(/*! @ids-assets/img/icons/more.svg */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/more.svg");
/* harmony import */ var _ids_assets_img_icons_note_blog_svg__WEBPACK_IMPORTED_MODULE_35__ = __webpack_require__(/*! @ids-assets/img/icons/note-blog.svg */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/note-blog.svg");
/* harmony import */ var _ids_assets_img_icons_pin_location_svg__WEBPACK_IMPORTED_MODULE_36__ = __webpack_require__(/*! @ids-assets/img/icons/pin-location.svg */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/pin-location.svg");
/* harmony import */ var _ids_assets_img_icons_product_svg__WEBPACK_IMPORTED_MODULE_37__ = __webpack_require__(/*! @ids-assets/img/icons/product.svg */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/product.svg");
/* harmony import */ var _ids_assets_img_icons_qa_form_check_svg__WEBPACK_IMPORTED_MODULE_38__ = __webpack_require__(/*! @ids-assets/img/icons/qa-form-check.svg */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/qa-form-check.svg");
/* harmony import */ var _ids_assets_img_icons_search_svg__WEBPACK_IMPORTED_MODULE_39__ = __webpack_require__(/*! @ids-assets/img/icons/search.svg */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/search.svg");
/* harmony import */ var _ids_assets_img_icons_trash_svg__WEBPACK_IMPORTED_MODULE_40__ = __webpack_require__(/*! @ids-assets/img/icons/trash.svg */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/trash.svg");
/* harmony import */ var _ids_assets_img_icons_upload_svg__WEBPACK_IMPORTED_MODULE_41__ = __webpack_require__(/*! @ids-assets/img/icons/upload.svg */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/upload.svg");
/* harmony import */ var _ids_assets_img_icons_user_svg__WEBPACK_IMPORTED_MODULE_42__ = __webpack_require__(/*! @ids-assets/img/icons/user.svg */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/user.svg");
/* harmony import */ var _ids_assets_img_icons_user_group_svg__WEBPACK_IMPORTED_MODULE_43__ = __webpack_require__(/*! @ids-assets/img/icons/user-group.svg */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/user-group.svg");
/* harmony import */ var _ids_assets_img_icons_video_play_svg__WEBPACK_IMPORTED_MODULE_44__ = __webpack_require__(/*! @ids-assets/img/icons/video-play.svg */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/video-play.svg");
/* harmony import */ var _ids_assets_img_icons_view_grid_svg__WEBPACK_IMPORTED_MODULE_45__ = __webpack_require__(/*! @ids-assets/img/icons/view-grid.svg */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/view-grid.svg");
/* harmony import */ var _ids_assets_img_icons_view_list_svg__WEBPACK_IMPORTED_MODULE_46__ = __webpack_require__(/*! @ids-assets/img/icons/view-list.svg */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/view-list.svg");
/* harmony import */ var _ids_assets_img_icons_visibility_svg__WEBPACK_IMPORTED_MODULE_47__ = __webpack_require__(/*! @ids-assets/img/icons/visibility.svg */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/visibility.svg");
function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function ownKeys(e, r) { var t = Object.keys(e); if (Object.getOwnPropertySymbols) { var o = Object.getOwnPropertySymbols(e); r && (o = o.filter(function (r) { return Object.getOwnPropertyDescriptor(e, r).enumerable; })), t.push.apply(t, o); } return t; }
function _objectSpread(e) { for (var r = 1; r < arguments.length; r++) { var t = null != arguments[r] ? arguments[r] : {}; r % 2 ? ownKeys(Object(t), !0).forEach(function (r) { _defineProperty(e, r, t[r]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys(Object(t)).forEach(function (r) { Object.defineProperty(e, r, Object.getOwnPropertyDescriptor(t, r)); }); } return e; }
function _defineProperty(e, r, t) { return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, { value: t, enumerable: !0, configurable: !0, writable: !0 }) : e[r] = t, e; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == _typeof(i) ? i : i + ""; }
function _toPrimitive(t, r) { if ("object" != _typeof(t) || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r || "default"); if ("object" != _typeof(i)) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }
















































var bcIconsMap = {
  about: _ids_assets_img_icons_info_square_svg__WEBPACK_IMPORTED_MODULE_32__,
  'about-info': _ids_assets_img_icons_help_svg__WEBPACK_IMPORTED_MODULE_27__,
  approved: _ids_assets_img_icons_check_circle_svg__WEBPACK_IMPORTED_MODULE_12__,
  article: _ids_assets_img_icons_file_text_svg__WEBPACK_IMPORTED_MODULE_21__,
  back: _ids_assets_img_icons_arrow_left_svg__WEBPACK_IMPORTED_MODULE_9__,
  blog_post: _ids_assets_img_icons_note_blog_svg__WEBPACK_IMPORTED_MODULE_35__,
  blog: _ids_assets_img_icons_app_blog_svg__WEBPACK_IMPORTED_MODULE_5__,
  'caret-down': _ids_assets_img_icons_arrow_chevron_down_svg__WEBPACK_IMPORTED_MODULE_6__,
  'caret-up': _ids_assets_img_icons_arrow_chevron_up_svg__WEBPACK_IMPORTED_MODULE_7__,
  checkmark: _ids_assets_img_icons_form_check_svg__WEBPACK_IMPORTED_MODULE_24__,
  'circle-close': _ids_assets_img_icons_discard_circle_svg__WEBPACK_IMPORTED_MODULE_15__,
  create: _ids_assets_img_icons_add_svg__WEBPACK_IMPORTED_MODULE_2__,
  date: _ids_assets_img_icons_calendar_svg__WEBPACK_IMPORTED_MODULE_11__,
  'expand-left': _ids_assets_img_icons_arrow_expand_left_svg__WEBPACK_IMPORTED_MODULE_8__,
  fields: _ids_assets_img_icons_form_input_svg__WEBPACK_IMPORTED_MODULE_26__,
  form: _ids_assets_img_icons_form_check_square_svg__WEBPACK_IMPORTED_MODULE_25__,
  gallery: _ids_assets_img_icons_image_gallery_svg__WEBPACK_IMPORTED_MODULE_29__,
  landing_page: _ids_assets_img_icons_layout_navbar_svg__WEBPACK_IMPORTED_MODULE_33__,
  notice: _ids_assets_img_icons_alert_error_svg__WEBPACK_IMPORTED_MODULE_3__,
  options: _ids_assets_img_icons_more_svg__WEBPACK_IMPORTED_MODULE_34__,
  place: _ids_assets_img_icons_pin_location_svg__WEBPACK_IMPORTED_MODULE_36__,
  'qa-form': _ids_assets_img_icons_qa_form_check_svg__WEBPACK_IMPORTED_MODULE_38__,
  spinner: _ids_assets_img_icons_arrow_rotate_svg__WEBPACK_IMPORTED_MODULE_10__,
  'system-information': _ids_assets_img_icons_info_circle_svg__WEBPACK_IMPORTED_MODULE_31__,
  'upload-image': _ids_assets_img_icons_image_upload_svg__WEBPACK_IMPORTED_MODULE_30__,
  video: _ids_assets_img_icons_video_play_svg__WEBPACK_IMPORTED_MODULE_44__,
  view: _ids_assets_img_icons_visibility_svg__WEBPACK_IMPORTED_MODULE_47__,
  warning: _ids_assets_img_icons_alert_warning_svg__WEBPACK_IMPORTED_MODULE_4__
};
var iconsMap = _objectSpread(_objectSpread({}, bcIconsMap), {}, {
  add: _ids_assets_img_icons_add_svg__WEBPACK_IMPORTED_MODULE_2__,
  'alert-error': _ids_assets_img_icons_alert_error_svg__WEBPACK_IMPORTED_MODULE_3__,
  'alert-warning': _ids_assets_img_icons_alert_warning_svg__WEBPACK_IMPORTED_MODULE_4__,
  'app-blog': _ids_assets_img_icons_app_blog_svg__WEBPACK_IMPORTED_MODULE_5__,
  'arrow-chevron-down': _ids_assets_img_icons_arrow_chevron_down_svg__WEBPACK_IMPORTED_MODULE_6__,
  'arrow-chevron-up': _ids_assets_img_icons_arrow_chevron_up_svg__WEBPACK_IMPORTED_MODULE_7__,
  'arrow-expand-left': _ids_assets_img_icons_arrow_expand_left_svg__WEBPACK_IMPORTED_MODULE_8__,
  'arrow-left': _ids_assets_img_icons_arrow_left_svg__WEBPACK_IMPORTED_MODULE_9__,
  'arrow-rotate': _ids_assets_img_icons_arrow_rotate_svg__WEBPACK_IMPORTED_MODULE_10__,
  calendar: _ids_assets_img_icons_calendar_svg__WEBPACK_IMPORTED_MODULE_11__,
  'check-circle': _ids_assets_img_icons_check_circle_svg__WEBPACK_IMPORTED_MODULE_12__,
  'content-tree': _ids_assets_img_icons_content_tree_svg__WEBPACK_IMPORTED_MODULE_13__,
  discard: _ids_assets_img_icons_discard_svg__WEBPACK_IMPORTED_MODULE_14__,
  'discard-circle': _ids_assets_img_icons_discard_circle_svg__WEBPACK_IMPORTED_MODULE_15__,
  download: _ids_assets_img_icons_download_svg__WEBPACK_IMPORTED_MODULE_16__,
  drag: _ids_assets_img_icons_drag_svg__WEBPACK_IMPORTED_MODULE_17__,
  duplicate: _ids_assets_img_icons_duplicate_svg__WEBPACK_IMPORTED_MODULE_18__,
  edit: _ids_assets_img_icons_edit_svg__WEBPACK_IMPORTED_MODULE_19__,
  file: _ids_assets_img_icons_file_svg__WEBPACK_IMPORTED_MODULE_20__,
  'file-text': _ids_assets_img_icons_file_text_svg__WEBPACK_IMPORTED_MODULE_21__,
  filters: _ids_assets_img_icons_filters_svg__WEBPACK_IMPORTED_MODULE_22__,
  folder: _ids_assets_img_icons_folder_svg__WEBPACK_IMPORTED_MODULE_23__,
  'form-check-square': _ids_assets_img_icons_form_check_square_svg__WEBPACK_IMPORTED_MODULE_25__,
  'form-check': _ids_assets_img_icons_form_check_svg__WEBPACK_IMPORTED_MODULE_24__,
  'form-input': _ids_assets_img_icons_form_input_svg__WEBPACK_IMPORTED_MODULE_26__,
  help: _ids_assets_img_icons_help_svg__WEBPACK_IMPORTED_MODULE_27__,
  image: _ids_assets_img_icons_image_svg__WEBPACK_IMPORTED_MODULE_28__,
  'image-gallery': _ids_assets_img_icons_image_gallery_svg__WEBPACK_IMPORTED_MODULE_29__,
  'image-upload': _ids_assets_img_icons_image_upload_svg__WEBPACK_IMPORTED_MODULE_30__,
  'info-circle': _ids_assets_img_icons_info_circle_svg__WEBPACK_IMPORTED_MODULE_31__,
  'info-square': _ids_assets_img_icons_info_square_svg__WEBPACK_IMPORTED_MODULE_32__,
  'layout-navbar': _ids_assets_img_icons_layout_navbar_svg__WEBPACK_IMPORTED_MODULE_33__,
  more: _ids_assets_img_icons_more_svg__WEBPACK_IMPORTED_MODULE_34__,
  'note-blog': _ids_assets_img_icons_note_blog_svg__WEBPACK_IMPORTED_MODULE_35__,
  'pin-location': _ids_assets_img_icons_pin_location_svg__WEBPACK_IMPORTED_MODULE_36__,
  product: _ids_assets_img_icons_product_svg__WEBPACK_IMPORTED_MODULE_37__,
  'qa-form-check': _ids_assets_img_icons_qa_form_check_svg__WEBPACK_IMPORTED_MODULE_38__,
  search: _ids_assets_img_icons_search_svg__WEBPACK_IMPORTED_MODULE_39__,
  trash: _ids_assets_img_icons_trash_svg__WEBPACK_IMPORTED_MODULE_40__,
  upload: _ids_assets_img_icons_upload_svg__WEBPACK_IMPORTED_MODULE_41__,
  user_group: _ids_assets_img_icons_user_group_svg__WEBPACK_IMPORTED_MODULE_43__,
  user: _ids_assets_img_icons_user_svg__WEBPACK_IMPORTED_MODULE_42__,
  'video-play': _ids_assets_img_icons_video_play_svg__WEBPACK_IMPORTED_MODULE_44__,
  'view-grid': _ids_assets_img_icons_view_grid_svg__WEBPACK_IMPORTED_MODULE_45__,
  'view-list': _ids_assets_img_icons_view_list_svg__WEBPACK_IMPORTED_MODULE_46__,
  visibility: _ids_assets_img_icons_visibility_svg__WEBPACK_IMPORTED_MODULE_47__
});
var IncludedIcon = function IncludedIcon(_ref) {
  var _iconsMap$name;
  var _ref$name = _ref.name,
    name = _ref$name === void 0 ? 'help' : _ref$name,
    _ref$cssClass = _ref.cssClass,
    cssClass = _ref$cssClass === void 0 ? '' : _ref$cssClass,
    _ref$defaultIconName = _ref.defaultIconName,
    defaultIconName = _ref$defaultIconName === void 0 ? 'help' : _ref$defaultIconName;
  var IconComponent = (_iconsMap$name = iconsMap[name]) !== null && _iconsMap$name !== void 0 ? _iconsMap$name : iconsMap[defaultIconName];
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(IconComponent, {
    className: cssClass
  });
};
IncludedIcon.propTypes = {
  cssClass: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string),
  name: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string),
  defaultIconName: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string)
};
/* harmony default export */ __webpack_exports__["default"] = (IncludedIcon);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/icon/urlIcon.js":
/*!****************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/icon/urlIcon.js ***!
  \****************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! prop-types */ "prop-types");
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(prop_types__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_icon_helper__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @ibexa-admin-ui/src/bundle/Resources/public/js/scripts/helpers/icon.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/icon.helper.js");



var UrlIcon = function UrlIcon(_ref) {
  var _ref$cssClass = _ref.cssClass,
    cssClass = _ref$cssClass === void 0 ? '' : _ref$cssClass,
    _ref$name = _ref.name,
    name = _ref$name === void 0 ? null : _ref$name,
    _ref$customPath = _ref.customPath,
    customPath = _ref$customPath === void 0 ? null : _ref$customPath;
  var linkHref = customPath && customPath !== '' ? customPath : (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_icon_helper__WEBPACK_IMPORTED_MODULE_2__.getIconPath)(name);
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("svg", {
    className: cssClass
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("use", {
    xlinkHref: linkHref
  }));
};
UrlIcon.propTypes = {
  cssClass: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string),
  name: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string),
  customPath: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string)
};
/* harmony default export */ __webpack_exports__["default"] = (UrlIcon);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/pagination/pagination.button.js":
/*!********************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/pagination/pagination.button.js ***!
  \********************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! prop-types */ "prop-types");
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(prop_types__WEBPACK_IMPORTED_MODULE_1__);


var PaginationButton = function PaginationButton(_ref) {
  var _ref$label = _ref.label,
    label = _ref$label === void 0 ? '' : _ref$label,
    _ref$disabled = _ref.disabled,
    disabled = _ref$disabled === void 0 ? false : _ref$disabled,
    _ref$additionalClasse = _ref.additionalClasses,
    additionalClasses = _ref$additionalClasse === void 0 ? '' : _ref$additionalClasse,
    _ref$buttonAdditional = _ref.buttonAdditionalClasses,
    buttonAdditionalClasses = _ref$buttonAdditional === void 0 ? '' : _ref$buttonAdditional,
    _ref$onPageChange = _ref.onPageChange,
    onPageChange = _ref$onPageChange === void 0 ? function () {} : _ref$onPageChange,
    _ref$pageIndex = _ref.pageIndex,
    pageIndex = _ref$pageIndex === void 0 ? null : _ref$pageIndex;
  var handleClick = function handleClick() {
    if (!disabled && Number.isInteger(pageIndex)) {
      onPageChange(pageIndex);
    }
  };
  var className = "c-pagination-button page-item ".concat(additionalClasses);
  className = disabled ? "".concat(className, " disabled") : className;
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("li", {
    className: className
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("button", {
    className: "page-link ".concat(buttonAdditionalClasses),
    onClick: handleClick,
    type: "button"
  }, label));
};
PaginationButton.propTypes = {
  label: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string),
  disabled: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().bool),
  onPageChange: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().func),
  pageIndex: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().number),
  additionalClasses: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string),
  buttonAdditionalClasses: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string)
};
/* harmony default export */ __webpack_exports__["default"] = (PaginationButton);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/pagination/pagination.info.js":
/*!******************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/pagination/pagination.info.js ***!
  \******************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! prop-types */ "prop-types");
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(prop_types__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _helpers_css_class_names__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../helpers/css.class.names */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/helpers/css.class.names.js");
/* harmony import */ var _Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../../../../../Resources/public/js/scripts/helpers/context.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper.js");
function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function _defineProperty(e, r, t) { return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, { value: t, enumerable: !0, configurable: !0, writable: !0 }) : e[r] = t, e; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == _typeof(i) ? i : i + ""; }
function _toPrimitive(t, r) { if ("object" != _typeof(t) || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r || "default"); if ("object" != _typeof(i)) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }




var PaginationInfo = function PaginationInfo(_ref) {
  var totalCount = _ref.totalCount,
    viewingCount = _ref.viewingCount,
    _ref$extraClasses = _ref.extraClasses,
    extraClasses = _ref$extraClasses === void 0 ? '' : _ref$extraClasses;
  if (totalCount === 0) {
    return null;
  }
  var Translator = (0,_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_3__.getTranslator)();
  var className = (0,_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_2__.createCssClassNames)(_defineProperty({
    'ibexa-pagination__info': true
  }, extraClasses, true));
  var message = Translator.trans(/* @Desc("Viewing %viewingCount% out of %totalCount% items") */'pagination.info.viewing_message', {
    viewingCount: viewingCount,
    totalCount: totalCount
  }, 'ibexa_universal_discovery_widget');
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: className,
    dangerouslySetInnerHTML: {
      __html: message
    }
  });
};
PaginationInfo.propTypes = {
  totalCount: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().number).isRequired,
  viewingCount: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().number).isRequired,
  extraClasses: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string)
};
/* harmony default export */ __webpack_exports__["default"] = (PaginationInfo);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/pagination/pagination.js":
/*!*************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/pagination/pagination.js ***!
  \*************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! prop-types */ "prop-types");
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(prop_types__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_pagination_helper__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @ibexa-admin-ui/src/bundle/Resources/public/js/scripts/helpers/pagination.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/pagination.helper.js");
/* harmony import */ var _pagination_button__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./pagination.button */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/pagination/pagination.button.js");




var DOTS = '...';
var Pagination = function Pagination(_ref) {
  var totalCount = _ref.totalCount,
    itemsPerPage = _ref.itemsPerPage,
    proximity = _ref.proximity,
    activePageIndex = _ref.activePageIndex,
    onPageChange = _ref.onPageChange,
    paginationDisabled = _ref.disabled;
  var pagesCount = Math.ceil(totalCount / itemsPerPage);
  if (pagesCount <= 1) {
    return null;
  }
  var previousPage = activePageIndex - 1;
  var nextPage = activePageIndex + 1;
  var isFirstPage = activePageIndex === 0;
  var isLastPage = activePageIndex + 1 === pagesCount;
  var pages = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_pagination_helper__WEBPACK_IMPORTED_MODULE_2__.computePages)({
    proximity: proximity,
    activePageIndex: activePageIndex,
    pagesCount: pagesCount,
    separator: DOTS
  });
  var paginationButtons = pages.map(function (page, index) {
    if (page === DOTS) {
      var key = "dots-".concat(index);
      return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_pagination_button__WEBPACK_IMPORTED_MODULE_3__["default"], {
        key: key,
        label: DOTS,
        disabled: true
      });
    }
    var isCurrentPage = page === activePageIndex + 1;
    var additionalClasses = isCurrentPage ? 'active' : '';
    var label = "".concat(page);
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_pagination_button__WEBPACK_IMPORTED_MODULE_3__["default"], {
      key: page,
      pageIndex: page - 1,
      label: label,
      additionalClasses: additionalClasses,
      onPageChange: onPageChange,
      disabled: isCurrentPage || paginationDisabled
    });
  });
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("ul", {
    className: "c-pagination pagination ibexa-pagination__navigation"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_pagination_button__WEBPACK_IMPORTED_MODULE_3__["default"], {
    pageIndex: previousPage,
    additionalClasses: "prev",
    disabled: isFirstPage || paginationDisabled,
    onPageChange: onPageChange
  }), paginationButtons, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_pagination_button__WEBPACK_IMPORTED_MODULE_3__["default"], {
    pageIndex: nextPage,
    additionalClasses: "next",
    disabled: isLastPage || paginationDisabled,
    onPageChange: onPageChange
  }));
};
Pagination.propTypes = {
  proximity: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().number).isRequired,
  itemsPerPage: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().number).isRequired,
  activePageIndex: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().number).isRequired,
  totalCount: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().number).isRequired,
  onPageChange: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().func).isRequired,
  disabled: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().bool).isRequired
};
/* harmony default export */ __webpack_exports__["default"] = (Pagination);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/popup/popup.component.js":
/*!*************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/popup/popup.component.js ***!
  \*************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! prop-types */ "prop-types");
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(prop_types__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _icon_icon__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../icon/icon */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/icon/icon.js");
/* harmony import */ var _ibexa_admin_ui_src_bundle_ui_dev_src_modules_common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! @ibexa-admin-ui/src/bundle/ui-dev/src/modules/common/helpers/css.class.names */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/helpers/css.class.names.js");
/* harmony import */ var _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! @ibexa-admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper.js");
var _excluded = ["className", "onClick", "disabled", "preventClose", "label"];
function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function _objectWithoutProperties(e, t) { if (null == e) return {}; var o, r, i = _objectWithoutPropertiesLoose(e, t); if (Object.getOwnPropertySymbols) { var n = Object.getOwnPropertySymbols(e); for (r = 0; r < n.length; r++) o = n[r], -1 === t.indexOf(o) && {}.propertyIsEnumerable.call(e, o) && (i[o] = e[o]); } return i; }
function _objectWithoutPropertiesLoose(r, e) { if (null == r) return {}; var t = {}; for (var n in r) if ({}.hasOwnProperty.call(r, n)) { if (-1 !== e.indexOf(n)) continue; t[n] = r[n]; } return t; }
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
function ownKeys(e, r) { var t = Object.keys(e); if (Object.getOwnPropertySymbols) { var o = Object.getOwnPropertySymbols(e); r && (o = o.filter(function (r) { return Object.getOwnPropertyDescriptor(e, r).enumerable; })), t.push.apply(t, o); } return t; }
function _objectSpread(e) { for (var r = 1; r < arguments.length; r++) { var t = null != arguments[r] ? arguments[r] : {}; r % 2 ? ownKeys(Object(t), !0).forEach(function (r) { _defineProperty(e, r, t[r]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys(Object(t)).forEach(function (r) { Object.defineProperty(e, r, Object.getOwnPropertyDescriptor(t, r)); }); } return e; }
function _defineProperty(e, r, t) { return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, { value: t, enumerable: !0, configurable: !0, writable: !0 }) : e[r] = t, e; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == _typeof(i) ? i : i + ""; }
function _toPrimitive(t, r) { if ("object" != _typeof(t) || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r || "default"); if ("object" != _typeof(i)) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }





var MODAL_Z_INDEX = 10260;
var MODAL_BACKDROP_Z_INDEX = 10250;
var CLASS_NON_SCROLLABLE = 'ibexa-non-scrollable';
var CLASS_MODAL_OPEN = 'modal-open';
var MODAL_CONFIG = {
  backdrop: 'static',
  keyboard: true
};
var MODAL_SIZE_CLASS = {
  small: 'modal-sm',
  medium: '',
  large: 'modal-lg'
};
var Popup = function Popup(_ref) {
  var isVisible = _ref.isVisible,
    _ref$onClose = _ref.onClose,
    onClose = _ref$onClose === void 0 ? null : _ref$onClose,
    children = _ref.children,
    _ref$title = _ref.title,
    title = _ref$title === void 0 ? null : _ref$title,
    _ref$subtitle = _ref.subtitle,
    subtitle = _ref$subtitle === void 0 ? null : _ref$subtitle,
    _ref$hasFocus = _ref.hasFocus,
    hasFocus = _ref$hasFocus === void 0 ? true : _ref$hasFocus,
    _ref$noKeyboard = _ref.noKeyboard,
    noKeyboard = _ref$noKeyboard === void 0 ? false : _ref$noKeyboard,
    actionBtnsConfig = _ref.actionBtnsConfig,
    _ref$size = _ref.size,
    size = _ref$size === void 0 ? 'large' : _ref$size,
    _ref$noHeader = _ref.noHeader,
    noHeader = _ref$noHeader === void 0 ? false : _ref$noHeader,
    _ref$noFooter = _ref.noFooter,
    noFooter = _ref$noFooter === void 0 ? false : _ref$noFooter,
    _ref$noCloseBtn = _ref.noCloseBtn,
    noCloseBtn = _ref$noCloseBtn === void 0 ? false : _ref$noCloseBtn,
    _ref$extraClasses = _ref.extraClasses,
    extraClasses = _ref$extraClasses === void 0 ? '' : _ref$extraClasses,
    _ref$showTooltip = _ref.showTooltip,
    showTooltip = _ref$showTooltip === void 0 ? true : _ref$showTooltip,
    _ref$subheader = _ref.subheader,
    subheader = _ref$subheader === void 0 ? null : _ref$subheader,
    _ref$controlZIndex = _ref.controlZIndex,
    controlZIndex = _ref$controlZIndex === void 0 ? false : _ref$controlZIndex;
  var rootDOMElement = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_4__.getRootDOMElement)();
  var modalRef = (0,react__WEBPACK_IMPORTED_MODULE_0__.useRef)(null);
  var latestBootstrapModal = (0,react__WEBPACK_IMPORTED_MODULE_0__.useRef)(null);
  var Translator = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_4__.getTranslator)();
  var bootstrap = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_4__.getBootstrap)();
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(function () {
    rootDOMElement.classList.toggle(CLASS_MODAL_OPEN, isVisible);
    rootDOMElement.classList.toggle(CLASS_NON_SCROLLABLE, isVisible);
    if (isVisible) {
      showPopup();
      modalRef.current.addEventListener('hidden.bs.modal', onClose);
    } else {
      if (latestBootstrapModal.current) {
        latestBootstrapModal.current.hide();
      }
    }
    var modalNode = modalRef.current;
    var modalBackdrop = document.querySelector('.modal-backdrop');
    if (!modalBackdrop || !modalNode || !controlZIndex) {
      return;
    }
    var backdropInitialZIndex = window.getComputedStyle(modalBackdrop)['z-index'];
    var modalInitialZIndex = window.getComputedStyle(modalNode)['z-index'];
    modalBackdrop.style.zIndex = MODAL_BACKDROP_Z_INDEX;
    modalNode.style.zIndex = MODAL_Z_INDEX;
    return function () {
      if (backdropInitialZIndex) {
        modalBackdrop.style.zIndex = backdropInitialZIndex;
      } else {
        modalBackdrop.style.removeProperty('z-index');
      }
      if (modalInitialZIndex) {
        modalNode.style.zIndex = modalInitialZIndex;
      } else {
        modalNode.style.removeProperty('z-index');
      }
    };
  }, [isVisible, controlZIndex]);
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(function () {
    return function () {
      if (latestBootstrapModal.current) {
        latestBootstrapModal.current.hide();
      }
    };
  }, []);
  if (!isVisible) {
    return null;
  }
  var modalClasses = (0,_ibexa_admin_ui_src_bundle_ui_dev_src_modules_common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_3__.createCssClassNames)(_defineProperty({
    'c-popup modal fade': true,
    'c-popup--no-header': noHeader,
    'c-popup--has-subheader': !noHeader && subheader
  }, extraClasses, extraClasses));
  var closeBtnLabel = Translator.trans(/* @Desc("Close") */'popup.close.label', {}, 'ibexa_universal_discovery_widget');
  var hidePopup = function hidePopup() {
    latestBootstrapModal.current.hide();
    rootDOMElement.classList.remove(CLASS_MODAL_OPEN, CLASS_NON_SCROLLABLE);
  };
  var showPopup = function showPopup() {
    var initializedBackdropRootElement = latestBootstrapModal.current._backdrop._config.rootElement;
    if (initializedBackdropRootElement !== rootDOMElement) {
      latestBootstrapModal.current._backdrop._config.rootElement = rootDOMElement;
    }
    latestBootstrapModal.current.show();
  };
  var handleOnClick = function handleOnClick(event, onClick, preventClose) {
    if (!preventClose) {
      hidePopup();
    }
    onClick(event, hidePopup);
  };
  var renderCloseBtn = function renderCloseBtn() {
    if (noCloseBtn) {
      return null;
    }
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("button", {
      type: "button",
      className: "close c-popup__btn--close",
      "data-bs-dismiss": "modal",
      "aria-label": closeBtnLabel,
      onClick: hidePopup,
      title: closeBtnLabel,
      "data-tooltip-container-selector": ".c-popup"
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_icon_icon__WEBPACK_IMPORTED_MODULE_2__["default"], {
      name: "discard",
      extraClasses: "ibexa-icon--small-medium"
    }));
  };
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    ref: function ref(_ref3) {
      modalRef.current = _ref3;
      if (_ref3) {
        latestBootstrapModal.current = bootstrap.Modal.getOrCreateInstance(modalRef.current, _objectSpread(_objectSpread({}, MODAL_CONFIG), {}, {
          keyboard: !noKeyboard,
          focus: hasFocus
        }));
      }
    },
    className: modalClasses,
    tabIndex: hasFocus ? -1 : undefined
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "modal-dialog c-popup__dialog ".concat(MODAL_SIZE_CLASS[size]),
    role: "dialog"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "modal-content c-popup__content"
  }, noHeader ? renderCloseBtn() : title && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement((react__WEBPACK_IMPORTED_MODULE_0___default().Fragment), null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "modal-header c-popup__header"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("h3", _extends({
    className: "modal-title c-popup__headline"
  }, showTooltip ? {
    title: title,
    'data-tooltip-container-selector': '.c-popup'
  } : {}), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("span", {
    className: "c-popup__title"
  }, title), subtitle && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("span", {
    className: "c-popup__subtitle"
  }, subtitle)), renderCloseBtn()), subheader && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "c-popup__subheader"
  }, subheader)), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "modal-body c-popup__body"
  }, children), !noFooter && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "modal-footer c-popup__footer"
  }, actionBtnsConfig.map(function (_ref2) {
    var className = _ref2.className,
      onClick = _ref2.onClick,
      _ref2$disabled = _ref2.disabled,
      disabled = _ref2$disabled === void 0 ? false : _ref2$disabled,
      _ref2$preventClose = _ref2.preventClose,
      preventClose = _ref2$preventClose === void 0 ? false : _ref2$preventClose,
      label = _ref2.label,
      extraProps = _objectWithoutProperties(_ref2, _excluded);
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("button", _extends({
      key: label,
      type: "button",
      className: "btn ibexa-btn ".concat(className),
      onClick: onClick ? function (event) {
        return handleOnClick(event, onClick, preventClose);
      } : hidePopup,
      disabled: disabled
    }, extraProps), label);
  })))));
};
Popup.propTypes = {
  actionBtnsConfig: prop_types__WEBPACK_IMPORTED_MODULE_1___default().arrayOf(prop_types__WEBPACK_IMPORTED_MODULE_1___default().shape({
    label: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string).isRequired,
    onClick: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().func),
    disabled: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().bool),
    className: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string),
    preventClose: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().bool)
  })).isRequired,
  children: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().node).isRequired,
  isVisible: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().bool).isRequired,
  onClose: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().func),
  title: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string),
  subtitle: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string),
  hasFocus: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().bool),
  size: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string),
  noHeader: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().bool),
  noFooter: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().bool),
  noCloseBtn: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().bool),
  noKeyboard: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().bool),
  extraClasses: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string),
  showTooltip: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().bool),
  subheader: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().node),
  controlZIndex: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().bool)
};
/* harmony default export */ __webpack_exports__["default"] = (Popup);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/simple-dropdown/simple.dropdown.js":
/*!***********************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/simple-dropdown/simple.dropdown.js ***!
  \***********************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! prop-types */ "prop-types");
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(prop_types__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _helpers_css_class_names__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../helpers/css.class.names */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/helpers/css.class.names.js");
/* harmony import */ var _icon_icon__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../icon/icon */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/icon/icon.js");
function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function _defineProperty(e, r, t) { return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, { value: t, enumerable: !0, configurable: !0, writable: !0 }) : e[r] = t, e; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == _typeof(i) ? i : i + ""; }
function _toPrimitive(t, r) { if ("object" != _typeof(t) || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r || "default"); if ("object" != _typeof(i)) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }
function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t.return && (u = t.return(), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }




var SimpleDropdown = function SimpleDropdown(_ref) {
  var options = _ref.options,
    selectedOption = _ref.selectedOption,
    _ref$extraClasses = _ref.extraClasses,
    extraClasses = _ref$extraClasses === void 0 ? '' : _ref$extraClasses,
    onOptionClick = _ref.onOptionClick,
    _ref$isDisabled = _ref.isDisabled,
    isDisabled = _ref$isDisabled === void 0 ? false : _ref$isDisabled,
    _ref$selectedItemLabe = _ref.selectedItemLabel,
    selectedItemLabel = _ref$selectedItemLabe === void 0 ? '' : _ref$selectedItemLabe,
    _ref$isSwitcher = _ref.isSwitcher,
    isSwitcher = _ref$isSwitcher === void 0 ? false : _ref$isSwitcher;
  var containerRef = (0,react__WEBPACK_IMPORTED_MODULE_0__.useRef)();
  var _useState = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(false),
    _useState2 = _slicedToArray(_useState, 2),
    isExpanded = _useState2[0],
    setIsExpanded = _useState2[1];
  var dropdownClass = (0,_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_2__.createCssClassNames)(_defineProperty({
    'c-simple-dropdown': true,
    'c-simple-dropdown--expanded': isExpanded,
    'c-simple-dropdown--disabled': isDisabled,
    'c-simple-dropdown--switcher': isSwitcher
  }, extraClasses, true));
  var dropdownItemsClass = (0,_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_2__.createCssClassNames)({
    'c-simple-dropdown__items': true,
    'c-simple-dropdown__items--hidden': !isExpanded
  });
  var toggleExpanded = function toggleExpanded() {
    if (isDisabled) {
      return;
    }
    setIsExpanded(function (prevState) {
      return !prevState;
    });
  };
  var onOptionClickWrapper = function onOptionClickWrapper(option) {
    onOptionClick(option);
    setIsExpanded(false);
  };
  var renderItem = function renderItem(item) {
    var _item$label;
    var isItemSelected = item.value === (selectedOption === null || selectedOption === void 0 ? void 0 : selectedOption.value);
    var itemClass = (0,_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_2__.createCssClassNames)({
      'c-simple-dropdown__list-item': true,
      'c-simple-dropdown__list-item--selected': isItemSelected
    });
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("li", {
      key: item.value,
      className: itemClass,
      onClick: function onClick() {
        return onOptionClickWrapper(item);
      }
    }, item.iconName && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_icon_icon__WEBPACK_IMPORTED_MODULE_3__["default"], {
      name: item.iconName,
      extraClasses: "c-simple-dropdown__list-item-type-icon ibexa-icon--small-medium"
    }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("span", null, (_item$label = item.label) !== null && _item$label !== void 0 ? _item$label : item.getLabel()), isItemSelected && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
      className: "c-simple-dropdown__list-item-checkmark"
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_icon_icon__WEBPACK_IMPORTED_MODULE_3__["default"], {
      name: "checkmark",
      extraClasses: "c-simple-dropdown__list-item-checkmark-icon ibexa-icon--tiny-small"
    })));
  };
  var renderCaretIcon = function renderCaretIcon() {
    var iconName = isExpanded ? 'caret-up' : 'caret-down';
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_icon_icon__WEBPACK_IMPORTED_MODULE_3__["default"], {
      name: iconName,
      extraClasses: "ibexa-icon--small c-simple-dropdown__expand-icon"
    });
  };
  var renderSelectedLabel = function renderSelectedLabel() {
    var _selectedOption$label;
    if (!selectedOption && !!selectedItemLabel) {
      return null;
    }
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("span", {
      className: "c-simple-dropdown__selected-item-label"
    }, selectedItemLabel.length ? selectedItemLabel : (_selectedOption$label = selectedOption.label) !== null && _selectedOption$label !== void 0 ? _selectedOption$label : selectedOption.getLabel());
  };
  var renderSelectedIcon = function renderSelectedIcon() {
    if (!selectedOption || !selectedOption.iconName) {
      return null;
    }
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_icon_icon__WEBPACK_IMPORTED_MODULE_3__["default"], {
      name: selectedOption.iconName,
      extraClasses: "ibexa-icon--small-medium c-simple-dropdown__selected-item-type-icon"
    });
  };
  var renderSelectedItem = function renderSelectedItem() {
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("button", {
      className: "c-simple-dropdown__selected",
      type: "button",
      onClick: toggleExpanded
    }, renderSelectedIcon(), renderSelectedLabel(), renderCaretIcon());
  };
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(function () {
    if (!isExpanded) {
      return;
    }
    var onInteractionOutside = function onInteractionOutside(event) {
      if (containerRef.current.contains(event.target)) {
        return;
      }
      setIsExpanded(false);
    };
    document.body.addEventListener('click', onInteractionOutside, false);
    return function () {
      document.body.removeEventListener('click', onInteractionOutside, false);
    };
  }, [isExpanded]);
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: dropdownClass,
    ref: containerRef
  }, renderSelectedItem(), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: dropdownItemsClass
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("ul", {
    className: "c-simple-dropdown__list-items"
  }, options.map(renderItem))));
};
SimpleDropdown.propTypes = {
  options: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().array).isRequired,
  selectedOption: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().object).isRequired,
  extraClasses: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string),
  onOptionClick: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().func).isRequired,
  isDisabled: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().bool),
  selectedItemLabel: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string),
  isSwitcher: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().bool)
};
/* harmony default export */ __webpack_exports__["default"] = (SimpleDropdown);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/user-name/user.name.js":
/*!***********************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/user-name/user.name.js ***!
  \***********************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! prop-types */ "prop-types");
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(prop_types__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _thumbnail_thumbnail__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../thumbnail/thumbnail */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/thumbnail/thumbnail.tsx");
/* harmony import */ var _thumbnail_thumbnail__WEBPACK_IMPORTED_MODULE_2___default = /*#__PURE__*/__webpack_require__.n(_thumbnail_thumbnail__WEBPACK_IMPORTED_MODULE_2__);



var _window = window,
  Routing = _window.Routing,
  ibexa = _window.ibexa;
var isUserProfileEnabled = function isUserProfileEnabled(contentTypeIdentifier) {
  var config = ibexa.adminUiConfig.userProfile;
  if (config.enabled) {
    return config.contentTypes.includes(contentTypeIdentifier);
  }
  return false;
};
var UserName = function UserName(_ref) {
  var userId = _ref.userId,
    name = _ref.name,
    thumbnail = _ref.thumbnail,
    contentTypeIdentifier = _ref.contentTypeIdentifier;
  if (isUserProfileEnabled(contentTypeIdentifier)) {
    var profileUrl = Routing.generate('ibexa.user.profile.view', {
      userId: userId
    });
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("a", {
      href: profileUrl,
      className: "c-user-name ibexa-user-name"
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("span", {
      className: "c-user-name__thumbnail ibexa-user-name__thumbnail"
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement((_thumbnail_thumbnail__WEBPACK_IMPORTED_MODULE_2___default()), {
      thumbnailData: {
        mimeType: thumbnail.mimeType,
        resource: thumbnail.uri
      },
      iconExtraClasses: "ibexa-icon--small-medium"
    })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("span", {
      className: "c-user-name__text ibexa-user-name__text"
    }, name));
  }
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "c-user-name ibexa-user-name"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("span", {
    className: "c-user-name__thumbnail ibexa-user-name__thumbnail"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement((_thumbnail_thumbnail__WEBPACK_IMPORTED_MODULE_2___default()), {
    thumbnailData: {
      mimeType: thumbnail.mimeType,
      resource: thumbnail.uri
    },
    iconExtraClasses: "ibexa-icon--small-medium"
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("span", {
    className: "c-user-name__text ibexa-user-name__text"
  }, name));
};
UserName.propTypes = {
  userId: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().number).isRequired,
  name: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string).isRequired,
  thumbnail: prop_types__WEBPACK_IMPORTED_MODULE_1___default().shape({
    mimeType: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string).isRequired,
    uri: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string).isRequired
  }).isRequired,
  contentTypeIdentifier: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string).isRequired
};
/* harmony default export */ __webpack_exports__["default"] = (UserName);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/sub-items/components/action-btn/action.btn.js":
/*!***************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/sub-items/components/action-btn/action.btn.js ***!
  \***************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! prop-types */ "prop-types");
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(prop_types__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _common_icon_icon__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../../../common/icon/icon */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/icon/icon.js");
/* harmony import */ var _common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../../../common/helpers/css.class.names */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/helpers/css.class.names.js");
function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function _defineProperty(e, r, t) { return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, { value: t, enumerable: !0, configurable: !0, writable: !0 }) : e[r] = t, e; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == _typeof(i) ? i : i + ""; }
function _toPrimitive(t, r) { if ("object" != _typeof(t) || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r || "default"); if ("object" != _typeof(i)) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }




var ActionButton = function ActionButton(_ref) {
  var disabled = _ref.disabled,
    onClick = _ref.onClick,
    _ref$label = _ref.label,
    label = _ref$label === void 0 ? null : _ref$label,
    _ref$title = _ref.title,
    title = _ref$title === void 0 ? null : _ref$title,
    type = _ref.type;
  var handleClick = function handleClick() {
    if (!disabled) {
      onClick();
    }
  };
  var className = (0,_common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_3__.createCssClassNames)(_defineProperty({
    'c-action-btn': true,
    'btn ibexa-btn': true,
    'ibexa-btn--ghost': true,
    'ibexa-btn--no-text': !label
  }, "c-action-btn--".concat(type), !!type));
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("button", {
    type: "button",
    className: className,
    title: title,
    onClick: handleClick,
    disabled: disabled
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_common_icon_icon__WEBPACK_IMPORTED_MODULE_2__["default"], {
    name: type,
    extraClasses: "ibexa-icon--small-medium"
  }), " ", label);
};
ActionButton.propTypes = {
  label: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string),
  title: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string),
  disabled: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().bool).isRequired,
  type: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string).isRequired,
  onClick: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().func).isRequired
};
/* harmony default export */ __webpack_exports__["default"] = (ActionButton);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/sub-items/components/grid-view/grid.view.component.js":
/*!***********************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/sub-items/components/grid-view/grid.view.component.js ***!
  \***********************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! prop-types */ "prop-types");
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(prop_types__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _grid_view_item_component__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./grid.view.item.component */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/sub-items/components/grid-view/grid.view.item.component.js");



var GridViewComponent = function GridViewComponent(_ref) {
  var _ref$items = _ref.items,
    items = _ref$items === void 0 ? [] : _ref$items,
    generateLink = _ref.generateLink;
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "ibexa-grid-view"
  }, items.map(function (item) {
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_grid_view_item_component__WEBPACK_IMPORTED_MODULE_2__["default"], {
      key: item.id,
      item: item,
      generateLink: generateLink
    });
  }));
};
GridViewComponent.propTypes = {
  items: prop_types__WEBPACK_IMPORTED_MODULE_1___default().arrayOf((prop_types__WEBPACK_IMPORTED_MODULE_1___default().object)),
  generateLink: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().func).isRequired
};
/* harmony default export */ __webpack_exports__["default"] = (GridViewComponent);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/sub-items/components/grid-view/grid.view.item.component.js":
/*!****************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/sub-items/components/grid-view/grid.view.item.component.js ***!
  \****************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! prop-types */ "prop-types");
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(prop_types__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _common_icon_icon__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../../../common/icon/icon */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/icon/icon.js");
/* harmony import */ var _common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../../../common/helpers/css.class.names */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/helpers/css.class.names.js");
/* harmony import */ var _ibexa_admin_ui_helpers_content_type_helper__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! @ibexa-admin-ui-helpers/content.type.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/content.type.helper.js");





var GridViewItemComponent = function GridViewItemComponent(_ref) {
  var item = _ref.item,
    generateLink = _ref.generateLink;
  var locationId = item.id,
    contentInfo = item.contentInfo,
    contentThumbnail = item.contentThumbnail,
    contentType = item.contentType;
  var contentTypeIdentifier = contentType.ContentType.identifier;
  var contentTypeIconUrl = (0,_ibexa_admin_ui_helpers_content_type_helper__WEBPACK_IMPORTED_MODULE_4__.getContentTypeIconUrl)(contentTypeIdentifier);
  var contentTypeName = (0,_ibexa_admin_ui_helpers_content_type_helper__WEBPACK_IMPORTED_MODULE_4__.getContentTypeName)(contentTypeIdentifier);
  var isSVGThumbnail = !contentThumbnail.Thumbnail || contentThumbnail.Thumbnail.mimeType === 'image/svg+xml';
  var thumbnailClassName = (0,_common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_3__.createCssClassNames)({
    'ibexa-grid-view-item__image': true,
    'ibexa-grid-view-item__image--none': isSVGThumbnail
  });
  var renderThumbnail = function renderThumbnail() {
    if (isSVGThumbnail) {
      return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
        className: thumbnailClassName
      }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_common_icon_icon__WEBPACK_IMPORTED_MODULE_2__["default"], {
        customPath: contentTypeIconUrl,
        extraClasses: "ibexa-icon--extra-large"
      }));
    }
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("img", {
      className: thumbnailClassName,
      src: contentThumbnail.Thumbnail.uri,
      alt: contentInfo.ContentInfo.name
    });
  };
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("a", {
    className: "ibexa-grid-view-item",
    href: generateLink(locationId, contentInfo.ContentInfo.id)
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "ibexa-grid-view-item__image-wrapper"
  }, renderThumbnail()), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "ibexa-grid-view-item__footer"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "ibexa-grid-view-item__title",
    title: contentInfo.ContentInfo.name
  }, contentInfo.ContentInfo.name), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "ibexa-grid-view-item__detail-a"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_common_icon_icon__WEBPACK_IMPORTED_MODULE_2__["default"], {
    customPath: contentTypeIconUrl,
    extraClasses: "ibexa-icon--small-medium"
  }), contentTypeName)));
};
GridViewItemComponent.propTypes = {
  item: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().object).isRequired,
  generateLink: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().func).isRequired
};
/* harmony default export */ __webpack_exports__["default"] = (GridViewItemComponent);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/sub-items/components/no-items/no.items.component.js":
/*!*********************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/sub-items/components/no-items/no.items.component.js ***!
  \*********************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @ibexa-admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper.js");


var NoItemsComponent = function NoItemsComponent() {
  var Translator = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_1__.getTranslator)();
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("table", {
    className: "ibexa-table table"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("tbody", {
    className: "ibexa-table__body"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("tr", {
    className: "ibexa-table__row"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("td", {
    className: "ibexa-table__empty-table-cell"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("img", {
    className: "ibexa-table__empty-table-image",
    src: "/bundles/ibexaadminui/img/ibexa-empty-table.svg"
  }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "ibexa-table__empty-table-text"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "ibexa-table__empty-table-info-text"
  }, Translator.trans(/* @Desc("Add first sub-item") */'no_items.info', {}, 'ibexa_sub_items')), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "ibexa-table__empty-table-action-text"
  }, Translator.trans(/* @Desc("Add sub-items by uploading or use the ‘Create’ button in the top right corner to populate this section.") */'no_items.action', {}, 'ibexa_sub_items')))))));
};
/* harmony default export */ __webpack_exports__["default"] = (NoItemsComponent);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/sub-items/components/sub-items-list/instant.filter.component.js":
/*!*********************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/sub-items/components/sub-items-list/instant.filter.component.js ***!
  \*********************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! prop-types */ "prop-types");
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(prop_types__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @ibexa-admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper.js");
/* harmony import */ var _ibexa_admin_ui_modules_common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! @ibexa-admin-ui-modules/common/helpers/css.class.names */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/helpers/css.class.names.js");
function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t.return && (u = t.return(), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }




var InstantFilter = function InstantFilter(_ref) {
  var _ref$items = _ref.items,
    items = _ref$items === void 0 ? [] : _ref$items,
    _ref$handleItemChange = _ref.handleItemChange,
    handleItemChange = _ref$handleItemChange === void 0 ? function () {} : _ref$handleItemChange,
    _ref$isSearchEnabled = _ref.isSearchEnabled,
    isSearchEnabled = _ref$isSearchEnabled === void 0 ? true : _ref$isSearchEnabled,
    _ref$activeLanguage = _ref.activeLanguage,
    activeLanguage = _ref$activeLanguage === void 0 ? '' : _ref$activeLanguage;
  var Translator = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_2__.getTranslator)();
  var _useState = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(''),
    _useState2 = _slicedToArray(_useState, 2),
    filterQuery = _useState2[0],
    setFilterQuery = _useState2[1];
  var searchInputWrapperClassName = (0,_ibexa_admin_ui_modules_common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_3__.createCssClassNames)({
    'ibexa-instant-filter__input-wrapper': true,
    'ibexa-instant-filter__input-wrapper--hidden': !isSearchEnabled
  });
  var filteredItems = (0,react__WEBPACK_IMPORTED_MODULE_0__.useMemo)(function () {
    if (!filterQuery) {
      return items;
    }
    var filterQueryLowerCase = filterQuery.toLowerCase();
    return items.filter(function (item) {
      var itemLabelLowerCase = item.label.toLowerCase();
      return itemLabelLowerCase.includes(filterQueryLowerCase);
    });
  }, [items, filterQuery]);
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "ibexa-instant-filter"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: searchInputWrapperClassName
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("input", {
    type: "text",
    className: "ibexa-instant-filter__input ibexa-input ibexa-input--text form-control",
    placeholder: Translator.trans(/*@Desc("Search...")*/'instant.filter.placeholder', {}, 'ibexa_sub_items'),
    value: filterQuery,
    onChange: function onChange(event) {
      return setFilterQuery(event.target.value);
    }
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "ibexa-instant-filter__desc"
  }, Translator.trans(/*@Desc("Languages")*/'instant.filter.languages.select_language.desc', {}, 'ibexa_sub_items')), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "ibexa-instant-filter__items"
  }, filteredItems.map(function (item) {
    var radioId = "item_".concat(item.value);
    var labelClassName = (0,_ibexa_admin_ui_modules_common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_3__.createCssClassNames)({
      'form-check-label': true,
      'ibexa-label': true,
      'ibexa-label--active': activeLanguage === item.value
    });
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
      key: radioId,
      className: "ibexa-instant-filter__item"
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
      className: "form-check"
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("input", {
      type: "radio",
      id: radioId,
      name: "items",
      className: "form-check-input ibexa-input",
      value: item.value,
      checked: activeLanguage === item.value,
      onChange: function onChange() {
        return handleItemChange(item.value);
      }
    }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("label", {
      className: labelClassName,
      htmlFor: radioId
    }, item.label)));
  })));
};
InstantFilter.propTypes = {
  isSearchEnabled: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().bool),
  activeLanguage: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string),
  items: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().array),
  handleItemChange: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().func)
};
/* harmony default export */ __webpack_exports__["default"] = (InstantFilter);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/sub-items/components/sub-items-list/language.selector.compoment.js":
/*!************************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/sub-items/components/sub-items-list/language.selector.compoment.js ***!
  \************************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! prop-types */ "prop-types");
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(prop_types__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @ibexa-admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper.js");
/* harmony import */ var _common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../../../common/helpers/css.class.names */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/helpers/css.class.names.js");
/* harmony import */ var _sub_items_list_instant_filter_component__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ../sub-items-list/instant.filter.component */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/sub-items/components/sub-items-list/instant.filter.component.js");
function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t.return && (u = t.return(), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }





var MIN_ITEMS_WITH_SEARCH = 10;
var LanguageSelector = function LanguageSelector(_ref) {
  var _ref$isOpen = _ref.isOpen,
    isOpen = _ref$isOpen === void 0 ? false : _ref$isOpen,
    _ref$label = _ref.label,
    label = _ref$label === void 0 ? '' : _ref$label,
    _ref$languageItems = _ref.languageItems,
    languageItems = _ref$languageItems === void 0 ? [] : _ref$languageItems,
    _ref$handleItemChange = _ref.handleItemChange,
    _handleItemChange = _ref$handleItemChange === void 0 ? function () {} : _ref$handleItemChange,
    _ref$close = _ref.close,
    close = _ref$close === void 0 ? function () {} : _ref$close;
  var Translator = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_2__.getTranslator)();
  var discardBtnRef = (0,react__WEBPACK_IMPORTED_MODULE_0__.useRef)(null);
  var submitBtnRef = (0,react__WEBPACK_IMPORTED_MODULE_0__.useRef)(null);
  var _useState = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(''),
    _useState2 = _slicedToArray(_useState, 2),
    activeLanguage = _useState2[0],
    setActiveLanguage = _useState2[1];
  var isSearchEnabled = languageItems.length >= MIN_ITEMS_WITH_SEARCH;
  var className = (0,_common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_3__.createCssClassNames)({
    'c-language-selector': true,
    'ibexa-extra-actions': true,
    'ibexa-extra-actions--edit': true,
    'ibexa-extra-actions--hidden': !isOpen,
    'ibexa-extra-actions--has-search': isSearchEnabled
  });
  var closeSelector = function closeSelector(event) {
    if (!event.target.closest('.c-table-view-item__btn') && !event.target.classList.contains('ibexa-instant-filter__input')) {
      close();
      resetLanguageSelector();
    }
  };
  var dispatchSubmitFormEvent = function dispatchSubmitFormEvent() {
    document.body.dispatchEvent(new CustomEvent('ibexa-sub-items:submit-version-edit-form'));
  };
  var resetLanguageSelector = function resetLanguageSelector() {
    setActiveLanguage('');
  };
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(function () {
    var _discardBtnRef$curren, _submitBtnRef$current;
    (_discardBtnRef$curren = discardBtnRef.current) === null || _discardBtnRef$curren === void 0 || _discardBtnRef$curren.addEventListener('click', closeSelector, false);
    (_submitBtnRef$current = submitBtnRef.current) === null || _submitBtnRef$current === void 0 || _submitBtnRef$current.addEventListener('click', dispatchSubmitFormEvent, false);
    document.body.addEventListener('ibexa:edit-content-reset-language-selector', resetLanguageSelector, false);
    return function () {
      var _discardBtnRef$curren2, _submitBtnRef$current2;
      (_discardBtnRef$curren2 = discardBtnRef.current) === null || _discardBtnRef$curren2 === void 0 || _discardBtnRef$curren2.removeEventListener('click', closeSelector);
      (_submitBtnRef$current2 = submitBtnRef.current) === null || _submitBtnRef$current2 === void 0 || _submitBtnRef$current2.removeEventListener('click', dispatchSubmitFormEvent);
      document.body.removeEventListener('ibexa:edit-content-reset-language-selector', resetLanguageSelector);
    };
  }, []);
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: className
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "ibexa-extra-actions__header"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("h2", {
    className: "ibexa-extra-actions__header-content"
  }, label)), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "ibexa-extra-actions__content"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_sub_items_list_instant_filter_component__WEBPACK_IMPORTED_MODULE_4__["default"], {
    items: languageItems,
    activeLanguage: activeLanguage,
    handleItemChange: function handleItemChange(value) {
      _handleItemChange(value);
      setActiveLanguage(value);
    },
    isSearchEnabled: isSearchEnabled
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "ibexa-extra-actions__confirm-wrapper"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("button", {
    type: "submit",
    className: "btn ibexa-extra-actions__confirm-btn ibexa-btn ibexa-btn--primary",
    ref: submitBtnRef,
    disabled: !activeLanguage
  }, Translator.trans(/*@Desc("Edit")*/'edit.languages.edit', {}, 'ibexa_sub_items')), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("button", {
    type: "button",
    className: "btn ibexa-btn--close ibexa-btn ibexa-btn--secondary",
    ref: discardBtnRef
  }, Translator.trans(/*@Desc("Discard")*/'edit.languages.discard', {}, 'ibexa_sub_items'))));
};
LanguageSelector.propTypes = {
  isOpen: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().bool),
  label: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string),
  languageItems: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().array),
  handleItemChange: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().func),
  close: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().func)
};
/* harmony default export */ __webpack_exports__["default"] = (LanguageSelector);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/sub-items/components/sub-items-list/sub.items.list.component.js":
/*!*********************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/sub-items/components/sub-items-list/sub.items.list.component.js ***!
  \*********************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! prop-types */ "prop-types");
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(prop_types__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _services_view_registry__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../../services/view.registry */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/sub-items/services/view.registry.js");



var SubItemsListComponent = function SubItemsListComponent(_ref) {
  var activeView = _ref.activeView,
    _ref$items = _ref.items,
    items = _ref$items === void 0 ? [] : _ref$items,
    handleItemPriorityUpdate = _ref.handleItemPriorityUpdate,
    handleEditItem = _ref.handleEditItem,
    generateLink = _ref.generateLink,
    languages = _ref.languages,
    onItemSelect = _ref.onItemSelect,
    toggleAllItemsSelect = _ref.toggleAllItemsSelect,
    selectedLocationsIds = _ref.selectedLocationsIds,
    onSortChange = _ref.onSortChange,
    sortClause = _ref.sortClause,
    sortOrder = _ref.sortOrder,
    languageContainerSelector = _ref.languageContainerSelector,
    columnsVisibility = _ref.columnsVisibility;
  var Component = (0,_services_view_registry__WEBPACK_IMPORTED_MODULE_2__.getViewComponent)(activeView);
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(Component, {
    activeView: activeView,
    items: items,
    handleItemPriorityUpdate: handleItemPriorityUpdate,
    handleEditItem: handleEditItem,
    generateLink: generateLink,
    languages: languages,
    onItemSelect: onItemSelect,
    toggleAllItemsSelect: toggleAllItemsSelect,
    selectedLocationsIds: selectedLocationsIds,
    onSortChange: onSortChange,
    sortClause: sortClause,
    sortOrder: sortOrder,
    languageContainerSelector: languageContainerSelector,
    columnsVisibility: columnsVisibility
  });
};
SubItemsListComponent.propTypes = {
  activeView: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string).isRequired,
  items: prop_types__WEBPACK_IMPORTED_MODULE_1___default().arrayOf((prop_types__WEBPACK_IMPORTED_MODULE_1___default().object)),
  handleItemPriorityUpdate: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().func).isRequired,
  handleEditItem: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().func).isRequired,
  generateLink: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().func).isRequired,
  languages: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().object).isRequired,
  onItemSelect: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().func).isRequired,
  toggleAllItemsSelect: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().func).isRequired,
  selectedLocationsIds: prop_types__WEBPACK_IMPORTED_MODULE_1___default().instanceOf(Set).isRequired,
  onSortChange: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().func).isRequired,
  sortClause: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string).isRequired,
  sortOrder: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string).isRequired,
  languageContainerSelector: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string).isRequired,
  columnsVisibility: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().object).isRequired
};
/* harmony default export */ __webpack_exports__["default"] = (SubItemsListComponent);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/sub-items/components/table-view/table.view.component.js":
/*!*************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/sub-items/components/table-view/table.view.component.js ***!
  \*************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": function() { return /* binding */ TableViewComponent; }
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var react_dom__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! react-dom */ "react-dom");
/* harmony import */ var react_dom__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(react_dom__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! prop-types */ "prop-types");
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_2___default = /*#__PURE__*/__webpack_require__.n(prop_types__WEBPACK_IMPORTED_MODULE_2__);
/* harmony import */ var _table_view_item_component__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./table.view.item.component */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/sub-items/components/table-view/table.view.item.component.js");
/* harmony import */ var _three_state_checkbox_three_state_checkbox_component__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ../three-state-checkbox/three.state.checkbox.component */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/sub-items/components/three-state-checkbox/three.state.checkbox.component.js");
/* harmony import */ var _sub_items_list_language_selector_compoment__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ../sub-items-list/language.selector.compoment */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/sub-items/components/sub-items-list/language.selector.compoment.js");
/* harmony import */ var _common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! ../../../common/helpers/css.class.names */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/helpers/css.class.names.js");
/* harmony import */ var _sub_items_module__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! ../../sub.items.module */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/sub-items/sub.items.module.js");
function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t.return && (u = t.return(), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }
function ownKeys(e, r) { var t = Object.keys(e); if (Object.getOwnPropertySymbols) { var o = Object.getOwnPropertySymbols(e); r && (o = o.filter(function (r) { return Object.getOwnPropertyDescriptor(e, r).enumerable; })), t.push.apply(t, o); } return t; }
function _objectSpread(e) { for (var r = 1; r < arguments.length; r++) { var t = null != arguments[r] ? arguments[r] : {}; r % 2 ? ownKeys(Object(t), !0).forEach(function (r) { _defineProperty(e, r, t[r]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys(Object(t)).forEach(function (r) { Object.defineProperty(e, r, Object.getOwnPropertyDescriptor(t, r)); }); } return e; }
function _defineProperty(e, r, t) { return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, { value: t, enumerable: !0, configurable: !0, writable: !0 }) : e[r] = t, e; }
function _classCallCheck(a, n) { if (!(a instanceof n)) throw new TypeError("Cannot call a class as a function"); }
function _defineProperties(e, r) { for (var t = 0; t < r.length; t++) { var o = r[t]; o.enumerable = o.enumerable || !1, o.configurable = !0, "value" in o && (o.writable = !0), Object.defineProperty(e, _toPropertyKey(o.key), o); } }
function _createClass(e, r, t) { return r && _defineProperties(e.prototype, r), t && _defineProperties(e, t), Object.defineProperty(e, "prototype", { writable: !1 }), e; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == _typeof(i) ? i : i + ""; }
function _toPrimitive(t, r) { if ("object" != _typeof(t) || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r || "default"); if ("object" != _typeof(i)) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }
function _callSuper(t, o, e) { return o = _getPrototypeOf(o), _possibleConstructorReturn(t, _isNativeReflectConstruct() ? Reflect.construct(o, e || [], _getPrototypeOf(t).constructor) : o.apply(t, e)); }
function _possibleConstructorReturn(t, e) { if (e && ("object" == _typeof(e) || "function" == typeof e)) return e; if (void 0 !== e) throw new TypeError("Derived constructors may only return object or undefined"); return _assertThisInitialized(t); }
function _assertThisInitialized(e) { if (void 0 === e) throw new ReferenceError("this hasn't been initialised - super() hasn't been called"); return e; }
function _isNativeReflectConstruct() { try { var t = !Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function () {})); } catch (t) {} return (_isNativeReflectConstruct = function _isNativeReflectConstruct() { return !!t; })(); }
function _getPrototypeOf(t) { return _getPrototypeOf = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function (t) { return t.__proto__ || Object.getPrototypeOf(t); }, _getPrototypeOf(t); }
function _inherits(t, e) { if ("function" != typeof e && null !== e) throw new TypeError("Super expression must either be null or a function"); t.prototype = Object.create(e && e.prototype, { constructor: { value: t, writable: !0, configurable: !0 } }), Object.defineProperty(t, "prototype", { writable: !1 }), e && _setPrototypeOf(t, e); }
function _setPrototypeOf(t, e) { return _setPrototypeOf = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function (t, e) { return t.__proto__ = e, t; }, _setPrototypeOf(t, e); }








var SORTKEY_MAP = {
  name: 'ContentName',
  modified: 'DateModified',
  priority: 'LocationPriority'
};
var TABLE_HEAD_CLASS = 'ibexa-table__header-cell c-table-view__cell c-table-view__cell--head';
var TableViewComponent = /*#__PURE__*/function (_Component) {
  function TableViewComponent(props) {
    var _this;
    _classCallCheck(this, TableViewComponent);
    _this = _callSuper(this, TableViewComponent, [props]);
    _this.renderItem = _this.renderItem.bind(_this);
    _this.selectAll = _this.selectAll.bind(_this);
    _this.setLanguageSelectorData = _this.setLanguageSelectorData.bind(_this);
    _this.openLanguageSelector = _this.openLanguageSelector.bind(_this);
    _this.closeLanguageSelector = _this.closeLanguageSelector.bind(_this);
    _this.handleScrollerScroll = _this.handleScrollerScroll.bind(_this);
    _this._refColumnsTogglerButton = /*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.createRef)();
    _this._refScroller = /*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.createRef)();
    _this.state = {
      languageSelectorData: {},
      languageSelectorOpen: false,
      scrollShadowLeft: false,
      scrollShadowRight: false
    };
    return _this;
  }
  _inherits(TableViewComponent, _Component);
  return _createClass(TableViewComponent, [{
    key: "componentDidMount",
    value: function componentDidMount() {
      this._refScroller.current.addEventListener('scroll', this.handleScrollerScroll, false);
      window.addEventListener('resize', this.handleScrollerScroll, false);
      this.handleScrollerScroll();
    }
  }, {
    key: "componentDidUpdate",
    value: function componentDidUpdate(prevProps) {
      if (this.props.columnsVisibility !== prevProps.columnsVisibility) {
        this.handleScrollerScroll();
      }
    }
  }, {
    key: "componentWillUnmount",
    value: function componentWillUnmount() {
      this._refScroller.current.removeEventListener('scroll', this.handleScrollerScroll, false);
      window.removeEventListener('resize', this.handleScrollerScroll, false);
    }
  }, {
    key: "handleScrollerScroll",
    value: function handleScrollerScroll() {
      var _this2 = this;
      this.setState(function () {
        if (!_this2._refScroller.current) {
          return {};
        }
        var scroller = _this2._refScroller.current;
        var offsetRoudingCompensator = 0.5;
        return {
          scrollShadowLeft: scroller.scrollLeft > 0,
          scrollShadowRight: scroller.scrollLeft < scroller.scrollWidth - scroller.offsetWidth - 2 * offsetRoudingCompensator
        };
      });
    }

    /**
     * Selects all visible items
     */
  }, {
    key: "selectAll",
    value: function selectAll() {
      var _this$props = this.props,
        toggleAllItemsSelect = _this$props.toggleAllItemsSelect,
        selectedLocationsIds = _this$props.selectedLocationsIds;
      var anyLocationSelected = !!selectedLocationsIds.size;
      var isSelectAction = !anyLocationSelected;
      toggleAllItemsSelect(isSelectAction);
    }

    /**
     * Sets language selector data
     *
     * @param {Object} data
     */
  }, {
    key: "setLanguageSelectorData",
    value: function setLanguageSelectorData(data) {
      this.setState({
        languageSelectorData: data
      });
    }

    /**
     * @method openLanguageSelector
     * @memberof TableViewComponent
     */
  }, {
    key: "openLanguageSelector",
    value: function openLanguageSelector() {
      this.setState({
        languageSelectorOpen: true
      });
    }

    /**
     * @method closeLanguageSelector
     * @memberof TableViewComponent
     */
  }, {
    key: "closeLanguageSelector",
    value: function closeLanguageSelector() {
      this.setState({
        languageSelectorOpen: false
      });
    }

    /**
     * Renders single list item
     *
     * @method renderItem
     * @param {Object} item
     * @returns {JSX.Element}
     * @memberof TableViewComponent
     */
  }, {
    key: "renderItem",
    value: function renderItem(item) {
      var _this$state = this.state,
        scrollShadowLeft = _this$state.scrollShadowLeft,
        scrollShadowRight = _this$state.scrollShadowRight;
      var columnsVisibility = this.props.columnsVisibility;
      var _this$props2 = this.props,
        handleItemPriorityUpdate = _this$props2.handleItemPriorityUpdate,
        handleEditItem = _this$props2.handleEditItem,
        generateLink = _this$props2.generateLink,
        languages = _this$props2.languages,
        onItemSelect = _this$props2.onItemSelect,
        selectedLocationsIds = _this$props2.selectedLocationsIds;
      var isSelected = selectedLocationsIds.has(item.id);
      return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_table_view_item_component__WEBPACK_IMPORTED_MODULE_3__["default"], {
        key: item.id,
        item: item,
        onItemPriorityUpdate: handleItemPriorityUpdate,
        languages: languages,
        handleEditItem: handleEditItem,
        generateLink: generateLink,
        onItemSelect: onItemSelect,
        isSelected: isSelected,
        columnsVisibility: columnsVisibility,
        setLanguageSelectorData: this.setLanguageSelectorData,
        openLanguageSelector: this.openLanguageSelector,
        showScrollShadowLeft: scrollShadowLeft,
        showScrollShadowRight: scrollShadowRight
      });
    }
  }, {
    key: "renderBasicColumnsHeader",
    value: function renderBasicColumnsHeader() {
      var _this$props3 = this.props,
        sortClause = _this$props3.sortClause,
        sortOrder = _this$props3.sortOrder,
        onSortChange = _this$props3.onSortChange,
        columnsVisibility = _this$props3.columnsVisibility;
      var scrollShadowLeft = this.state.scrollShadowLeft;
      var columnsToRender = _objectSpread({
        name: true
      }, columnsVisibility);
      return Object.entries(columnsToRender).map(function (_ref) {
        var _ref2 = _slicedToArray(_ref, 2),
          columnKey = _ref2[0],
          isVisible = _ref2[1];
        if (!isVisible) {
          return null;
        }
        var onClick = null;
        var isNameColumn = columnKey === 'name';
        var className = (0,_common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_6__.createCssClassNames)(_defineProperty(_defineProperty(_defineProperty(_defineProperty({}, TABLE_HEAD_CLASS, true), 'c-table-view__cell--name', isNameColumn), 'ibexa-table__header-cell--close-left', isNameColumn), 'c-table-view__cell--shadow-right', scrollShadowLeft && isNameColumn));
        var wrapperClassName = (0,_common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_6__.createCssClassNames)({
          'c-table-view__label': true,
          'ibexa-table__sort-column': columnKey in SORTKEY_MAP,
          'ibexa-table__header-cell-text-wrapper': true,
          'ibexa-table__sort-column--asc': SORTKEY_MAP[columnKey] === sortClause && sortOrder === 'ascending',
          'ibexa-table__sort-column--desc': SORTKEY_MAP[columnKey] === sortClause && sortOrder === 'descending'
        });
        if (columnKey in SORTKEY_MAP) {
          onClick = function onClick() {
            onSortChange(SORTKEY_MAP[columnKey]);
          };
        }
        return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("th", {
          key: columnKey,
          className: className,
          onClick: onClick,
          tabIndex: -1
        }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("span", {
          className: wrapperClassName
        }, _sub_items_module__WEBPACK_IMPORTED_MODULE_7__.columnsLabels[columnKey]));
      });
    }

    /**
     * Renders table's head
     *
     * @method renderHead
     * @returns {JSX.Element|null}
     * @memberof GridViewComponent
     */
  }, {
    key: "renderHead",
    value: function renderHead() {
      if (!this.props.items.length) {
        return null;
      }
      var _this$props4 = this.props,
        selectedLocationsIds = _this$props4.selectedLocationsIds,
        items = _this$props4.items;
      var anyLocationSelected = !!selectedLocationsIds.size;
      var allLocationsSelected = selectedLocationsIds.size === items.length;
      var isCheckboxIndeterminate = anyLocationSelected && !allLocationsSelected;
      return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("thead", {
        className: "c-table-view__head"
      }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("tr", {
        className: "ibexa-table__head-row c-table-view__row"
      }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("th", {
        className: "".concat(TABLE_HEAD_CLASS, " c-table-view__cell--checkbox")
      }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_three_state_checkbox_three_state_checkbox_component__WEBPACK_IMPORTED_MODULE_4__["default"], {
        indeterminate: isCheckboxIndeterminate,
        checked: anyLocationSelected,
        onClick: this.selectAll // We need onClick, because MS Edge does not trigger onChange when checkbox has indeterminate state. (ref: https://stackoverflow.com/a/33529024/5766602)
        ,
        onChange: function onChange() {} // Dummy callback to not trigger React warning as we cannot use onChange on MS Edge
        ,
        className: "ibexa-input ibexa-input--checkbox ibexa-table__header-cell-checkbox ibexa-table__header-cell-checkbox--custom-init"
      })), this.renderBasicColumnsHeader(), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("th", null)));
    }
  }, {
    key: "render",
    value: function render() {
      var items = this.props.items;
      var renderedItems = items.map(this.renderItem);
      return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
        className: "c-table-view__wrapper"
      }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
        className: "c-table-view__scroller",
        ref: this._refScroller
      }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("table", {
        className: "table ibexa-table c-table-view"
      }, this.renderHead(), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("tbody", {
        className: "ibexa-table__body c-table-view__body"
      }, renderedItems))), /*#__PURE__*/(0,react_dom__WEBPACK_IMPORTED_MODULE_1__.createPortal)(/*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_sub_items_list_language_selector_compoment__WEBPACK_IMPORTED_MODULE_5__["default"], _extends({
        isOpen: this.state.languageSelectorOpen,
        close: this.closeLanguageSelector
      }, this.state.languageSelectorData)), window.document.querySelector(this.props.languageContainerSelector)));
    }
  }]);
}(react__WEBPACK_IMPORTED_MODULE_0__.Component);

TableViewComponent.propTypes = {
  items: prop_types__WEBPACK_IMPORTED_MODULE_2___default().arrayOf((prop_types__WEBPACK_IMPORTED_MODULE_2___default().object)).isRequired,
  handleItemPriorityUpdate: (prop_types__WEBPACK_IMPORTED_MODULE_2___default().func).isRequired,
  generateLink: (prop_types__WEBPACK_IMPORTED_MODULE_2___default().func).isRequired,
  handleEditItem: (prop_types__WEBPACK_IMPORTED_MODULE_2___default().func).isRequired,
  languages: (prop_types__WEBPACK_IMPORTED_MODULE_2___default().object).isRequired,
  onItemSelect: (prop_types__WEBPACK_IMPORTED_MODULE_2___default().func).isRequired,
  toggleAllItemsSelect: (prop_types__WEBPACK_IMPORTED_MODULE_2___default().func).isRequired,
  selectedLocationsIds: prop_types__WEBPACK_IMPORTED_MODULE_2___default().instanceOf(Set),
  onSortChange: (prop_types__WEBPACK_IMPORTED_MODULE_2___default().func).isRequired,
  sortClause: (prop_types__WEBPACK_IMPORTED_MODULE_2___default().string).isRequired,
  sortOrder: (prop_types__WEBPACK_IMPORTED_MODULE_2___default().string).isRequired,
  languageContainerSelector: (prop_types__WEBPACK_IMPORTED_MODULE_2___default().string).isRequired,
  columnsVisibility: (prop_types__WEBPACK_IMPORTED_MODULE_2___default().object).isRequired
};
TableViewComponent.defaultProps = {
  selectedLocationsIds: new Set()
};

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/sub-items/components/table-view/table.view.item.component.js":
/*!******************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/sub-items/components/table-view/table.view.item.component.js ***!
  \******************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": function() { return /* binding */ TableViewItemComponent; }
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! prop-types */ "prop-types");
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(prop_types__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _ibexa_admin_ui_helpers_context_helper__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @ibexa-admin-ui-helpers/context.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper.js");
/* harmony import */ var _ibexa_admin_ui_helpers_content_type_helper__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! @ibexa-admin-ui-helpers/content.type.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/content.type.helper.js");
/* harmony import */ var _ibexa_admin_ui_helpers_timezone_helper__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! @ibexa-admin-ui-helpers/timezone.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/timezone.helper.js");
/* harmony import */ var _ibexa_admin_ui_helpers_table_helper__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! @ibexa-admin-ui-helpers/table.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/table.helper.js");
/* harmony import */ var _common_icon_icon__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! ../../../common/icon/icon */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/icon/icon.js");
/* harmony import */ var _common_user_name_user_name__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! ../../../common/user-name/user.name */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/user-name/user.name.js");
/* harmony import */ var _common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! ../../../common/helpers/css.class.names */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/helpers/css.class.names.js");
function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t.return && (u = t.return(), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }
function ownKeys(e, r) { var t = Object.keys(e); if (Object.getOwnPropertySymbols) { var o = Object.getOwnPropertySymbols(e); r && (o = o.filter(function (r) { return Object.getOwnPropertyDescriptor(e, r).enumerable; })), t.push.apply(t, o); } return t; }
function _objectSpread(e) { for (var r = 1; r < arguments.length; r++) { var t = null != arguments[r] ? arguments[r] : {}; r % 2 ? ownKeys(Object(t), !0).forEach(function (r) { _defineProperty(e, r, t[r]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys(Object(t)).forEach(function (r) { Object.defineProperty(e, r, Object.getOwnPropertyDescriptor(t, r)); }); } return e; }
function _defineProperty(e, r, t) { return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, { value: t, enumerable: !0, configurable: !0, writable: !0 }) : e[r] = t, e; }
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
function _classCallCheck(a, n) { if (!(a instanceof n)) throw new TypeError("Cannot call a class as a function"); }
function _defineProperties(e, r) { for (var t = 0; t < r.length; t++) { var o = r[t]; o.enumerable = o.enumerable || !1, o.configurable = !0, "value" in o && (o.writable = !0), Object.defineProperty(e, _toPropertyKey(o.key), o); } }
function _createClass(e, r, t) { return r && _defineProperties(e.prototype, r), t && _defineProperties(e, t), Object.defineProperty(e, "prototype", { writable: !1 }), e; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == _typeof(i) ? i : i + ""; }
function _toPrimitive(t, r) { if ("object" != _typeof(t) || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r || "default"); if ("object" != _typeof(i)) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }
function _callSuper(t, o, e) { return o = _getPrototypeOf(o), _possibleConstructorReturn(t, _isNativeReflectConstruct() ? Reflect.construct(o, e || [], _getPrototypeOf(t).constructor) : o.apply(t, e)); }
function _possibleConstructorReturn(t, e) { if (e && ("object" == _typeof(e) || "function" == typeof e)) return e; if (void 0 !== e) throw new TypeError("Derived constructors may only return object or undefined"); return _assertThisInitialized(t); }
function _assertThisInitialized(e) { if (void 0 === e) throw new ReferenceError("this hasn't been initialised - super() hasn't been called"); return e; }
function _isNativeReflectConstruct() { try { var t = !Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function () {})); } catch (t) {} return (_isNativeReflectConstruct = function _isNativeReflectConstruct() { return !!t; })(); }
function _getPrototypeOf(t) { return _getPrototypeOf = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function (t) { return t.__proto__ || Object.getPrototypeOf(t); }, _getPrototypeOf(t); }
function _inherits(t, e) { if ("function" != typeof e && null !== e) throw new TypeError("Super expression must either be null or a function"); t.prototype = Object.create(e && e.prototype, { constructor: { value: t, writable: !0, configurable: !0 } }), Object.defineProperty(t, "prototype", { writable: !1 }), e && _setPrototypeOf(t, e); }
function _setPrototypeOf(t, e) { return _setPrototypeOf = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function (t, e) { return t.__proto__ = e, t; }, _setPrototypeOf(t, e); }









var TableViewItemComponent = /*#__PURE__*/function (_PureComponent) {
  function TableViewItemComponent(props) {
    var _this;
    _classCallCheck(this, TableViewItemComponent);
    _this = _callSuper(this, TableViewItemComponent, [props]);
    _this.storePriorityValue = _this.storePriorityValue.bind(_this);
    _this.enablePriorityInput = _this.enablePriorityInput.bind(_this);
    _this.handleSubmit = _this.handleSubmit.bind(_this);
    _this.handleCancel = _this.handleCancel.bind(_this);
    _this.handlePriorityInputKeyDown = _this.handlePriorityInputKeyDown.bind(_this);
    _this.handleEdit = _this.handleEdit.bind(_this);
    _this.onSelectCheckboxChange = _this.onSelectCheckboxChange.bind(_this);
    _this.setPriorityInputRef = _this.setPriorityInputRef.bind(_this);
    _this.getLanguageSelectorData = _this.getLanguageSelectorData.bind(_this);
    _this.editItem = _this.editItem.bind(_this);
    _this.checkIfCanEdit = _this.checkIfCanEdit.bind(_this);
    _this._refPriorityInput = null;
    _this.state = {
      priorityValue: props.item.priority,
      priorityInputEnabled: false,
      startingPriorityValue: props.item.priority,
      isLanguageSelectorOpened: false
    };
    _this.columnsRenderers = {
      name: _this.renderNameCell.bind(_this),
      modified: _this.renderModifiedCell.bind(_this),
      'content-type': _this.renderContentTypeCell.bind(_this),
      priority: _this.renderPriorityCell.bind(_this),
      translations: _this.renderTranslationsCell.bind(_this),
      visibility: _this.renderVisibilityCell.bind(_this),
      creator: _this.renderCreatorCell.bind(_this),
      contributor: _this.renderContributorCell.bind(_this),
      published: _this.renderPublishedCell.bind(_this),
      section: _this.renderSectionCell.bind(_this),
      'location-id': _this.renderLocationIdCell.bind(_this),
      'location-remote-id': _this.renderLocationRemoteIdCell.bind(_this),
      'object-id': _this.renderObjectIdCell.bind(_this),
      'object-remote-id': _this.renderObjectRemoteIdCell.bind(_this)
    };
    return _this;
  }

  /**
   * Enables priority input field
   *
   * @method enablePriorityInput
   * @memberof TableViewItemComponent
   */
  _inherits(TableViewItemComponent, _PureComponent);
  return _createClass(TableViewItemComponent, [{
    key: "enablePriorityInput",
    value: function enablePriorityInput() {
      this.setState(function () {
        return {
          priorityInputEnabled: true
        };
      });
    }

    /**
     * Handles priority update cancel action.
     * Restores previous value and blocks the priority input.
     *
     * @method handleCancel
     * @param {Event} event
     * @memberof TableViewItemComponent
     */
  }, {
    key: "handleCancel",
    value: function handleCancel(event) {
      event.preventDefault();
      this.setState(function (state) {
        return {
          priorityInputEnabled: false,
          priorityValue: state.startingPriorityValue
        };
      });
    }

    /**
     * Handles submit action.
     * Updates priority value.
     *
     * @method handleSubmit
     * @param {Event} event
     * @memberof TableViewItemComponent
     */
  }, {
    key: "handleSubmit",
    value: function handleSubmit(event) {
      var _this2 = this;
      event.preventDefault();
      this.props.onItemPriorityUpdate({
        pathString: this.props.item.pathString,
        priority: this._refPriorityInput.value
      });
      this.setState(function () {
        return {
          priorityValue: _this2._refPriorityInput.value,
          priorityInputEnabled: false,
          startingPriorityValue: _this2._refPriorityInput.value
        };
      });
    }

    /**
     * Handles priority input keyboard events.
     * Submits the new priority value on Enter and cancels the update on Escape.
     *
     * @method handlePriorityInputKeyDown
     * @param {Event} event
     * @memberof TableViewItemComponent
     */
  }, {
    key: "handlePriorityInputKeyDown",
    value: function handlePriorityInputKeyDown(event) {
      if (event.key === 'Enter') {
        this.handleSubmit(event);
        this._refPriorityInput.blur();
      } else if (event.key === 'Escape') {
        this.handleCancel(event);
        this._refPriorityInput.blur();
      }
    }

    /**
     * Stores priority value
     *
     * @method storePriorityValue
     * @param {Event} event
     * @memberof TableViewItemComponent
     */
  }, {
    key: "storePriorityValue",
    value: function storePriorityValue(event) {
      var _this3 = this;
      event.preventDefault();
      this.setState(function () {
        return {
          priorityValue: _this3._refPriorityInput.value
        };
      });
    }

    /**
     * Edit sub item
     *
     * @method editItem
     * @memberof TableViewItemComponent
     */
  }, {
    key: "editItem",
    value: function editItem(languageCode) {
      var currentVersionNo = this.props.item.currentVersionNo;
      var contentId = this.props.item.contentInfo.ContentInfo.id;
      var isLanguageSelectorOpened = this.state.isLanguageSelectorOpened;
      this.props.handleEditItem({
        _id: contentId,
        mainLanguageCode: languageCode,
        CurrentVersion: {
          Version: {
            VersionInfo: {
              versionNo: currentVersionNo
            }
          }
        }
      }, this.props.item.id, isLanguageSelectorOpened);
    }

    /**
     * Handles edit action.
     *
     * @method handleEdit
     * @memberof TableViewItemComponent
     */
  }, {
    key: "handleEdit",
    value: function handleEdit() {
      var mainLanguageCode = this.props.item.contentInfo.ContentInfo.mainLanguageCode;
      var languageCodes = this.props.item.languageCodes;
      this.setState(function () {
        return {
          isLanguageSelectorOpened: false
        };
      });
      if (languageCodes.length > 1) {
        this.props.setLanguageSelectorData(this.getLanguageSelectorData());
        this.props.openLanguageSelector();
        this.setState(function () {
          return {
            isLanguageSelectorOpened: true
          };
        });
      } else {
        this.editItem(mainLanguageCode, languageCodes);
      }
    }
  }, {
    key: "setPriorityInputRef",
    value: function setPriorityInputRef(ref) {
      this._refPriorityInput = ref;
    }
  }, {
    key: "renderNameCell",
    value: function renderNameCell() {
      var generateLink = this.props.generateLink;
      var _this$props$item$cont = this.props.item.contentInfo.ContentInfo,
        contentName = _this$props$item$cont.name,
        contentId = _this$props$item$cont.id;
      var locationId = this.props.item.id;
      var contentTypeIdentifier = this.props.item.contentType.ContentType.identifier;
      var contentTypeIconUrl = (0,_ibexa_admin_ui_helpers_content_type_helper__WEBPACK_IMPORTED_MODULE_3__.getContentTypeIconUrl)(contentTypeIdentifier);
      var linkAttrs = {
        className: 'c-table-view-item__link c-table-view-item__text-wrapper',
        href: generateLink(locationId, contentId)
      };
      return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("span", {
        className: "c-table-view-item__icon-with-name-wrapper"
      }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_common_icon_icon__WEBPACK_IMPORTED_MODULE_6__["default"], {
        customPath: contentTypeIconUrl,
        extraClasses: "ibexa-icon--small-medium"
      }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("a", linkAttrs, contentName));
    }

    /**
     * Renders a priority cell with input field
     *
     * @method renderPriorityCell
     * @returns {JSX.Element}
     * @memberof TableViewItemComponent
     */
  }, {
    key: "renderPriorityCell",
    value: function renderPriorityCell() {
      var inputAttrs = {
        type: 'number',
        defaultValue: this.state.priorityValue,
        onChange: this.storePriorityValue,
        key: 'editable-priority',
        onKeyDown: this.handlePriorityInputKeyDown
      };
      var priorityWrapperAttrs = {};
      var innerWrapperAttrs = {};
      if (!this.state.priorityInputEnabled) {
        delete inputAttrs.defaultValue;
        delete inputAttrs.onKeyDown;
        inputAttrs.value = this.state.priorityValue;
        inputAttrs.key = 'readonly-priority';
        priorityWrapperAttrs.onClick = this.enablePriorityInput;
        innerWrapperAttrs.hidden = true;
      }
      return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", _extends({
        className: "c-table-view-item__priority-wrapper"
      }, priorityWrapperAttrs), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
        className: "c-table-view-item__inner-wrapper c-table-view-item__inner-wrapper--input"
      }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("input", _extends({
        className: "ibexa-input ibexa-input--text ibexa-input--small c-table-view-item__priority-value ibexa-input",
        ref: this.setPriorityInputRef
      }, inputAttrs))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", _extends({
        className: "c-table-view-item__priority-actions"
      }, innerWrapperAttrs), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("button", {
        type: "button",
        className: "btn ibexa-btn ibexa-btn--primary ibexa-btn--no-text ibexa-btn--small c-table-view-item__btn c-table-view-item__btn--submit",
        onClick: this.handleSubmit
      }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_common_icon_icon__WEBPACK_IMPORTED_MODULE_6__["default"], {
        name: "checkmark",
        extraClasses: "ibexa-icon--small-medium"
      })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("button", {
        type: "button",
        className: "btn ibexa-btn ibexa-btn--secondary ibexa-btn--no-text ibexa-btn--small",
        onClick: this.handleCancel
      }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_common_icon_icon__WEBPACK_IMPORTED_MODULE_6__["default"], {
        name: "discard",
        extraClasses: "ibexa-icon--small-medium"
      }))));
    }
  }, {
    key: "renderModifiedCell",
    value: function renderModifiedCell() {
      var modificationDate = this.props.item.contentInfo.ContentInfo.modificationDate;
      var formattedModificationDate = (0,_ibexa_admin_ui_helpers_timezone_helper__WEBPACK_IMPORTED_MODULE_4__.formatShortDateTime)(new Date(modificationDate * 1000));
      return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
        className: "c-table-view-item__text-wrapper"
      }, formattedModificationDate);
    }
  }, {
    key: "renderPublishedCell",
    value: function renderPublishedCell() {
      var publishedDate = this.props.item.contentInfo.ContentInfo.publishedDate;
      var formattedPublishedDate = (0,_ibexa_admin_ui_helpers_timezone_helper__WEBPACK_IMPORTED_MODULE_4__.formatShortDateTime)(new Date(publishedDate * 1000));
      return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
        className: "c-table-view-item__text-wrapper"
      }, formattedPublishedDate);
    }
  }, {
    key: "renderContentTypeCell",
    value: function renderContentTypeCell() {
      var contentTypeName = this.props.item.contentType.ContentType.name;
      return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
        className: "c-table-view-item__text-wrapper"
      }, contentTypeName);
    }
  }, {
    key: "renderTranslationsCell",
    value: function renderTranslationsCell() {
      var languages = this.props.languages;
      return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement((react__WEBPACK_IMPORTED_MODULE_0___default().Fragment), null, this.props.item.languageCodes.map(function (languageCode) {
        return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("span", {
          key: languageCode,
          className: "c-table-view-item__translation"
        }, languages.mappings[languageCode].name);
      }));
    }
  }, {
    key: "renderVisibilityCell",
    value: function renderVisibilityCell() {
      var Translator = (0,_ibexa_admin_ui_helpers_context_helper__WEBPACK_IMPORTED_MODULE_2__.getTranslator)();
      var _this$props$item = this.props.item,
        invisible = _this$props$item.invisible,
        hidden = _this$props$item.hidden;
      var visibleLabel = Translator.trans(/* @Desc("Visible") */'items_table.row.visible.label', {}, 'ibexa_sub_items');
      var notVisibleLabel = Translator.trans(/* @Desc("Not Visible") */'items_table.row.not_visible.label', {}, 'ibexa_sub_items');
      var isVisible = !invisible && !hidden;
      var label = isVisible ? visibleLabel : notVisibleLabel;
      var badgeClasses = (0,_common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_8__.createCssClassNames)({
        'ibexa-badge': true,
        'ibexa-badge--status': true,
        'ibexa-badge--success': isVisible
      });
      return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
        className: "c-table-view-item__text-wrapper"
      }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("span", {
        className: badgeClasses
      }, label));
    }
  }, {
    key: "renderCreatorCell",
    value: function renderCreatorCell() {
      var creator = this.props.item.owner.Owner;
      if (!creator) {
        return null;
      }
      return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
        className: "c-table-view-item__text-wrapper"
      }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_common_user_name_user_name__WEBPACK_IMPORTED_MODULE_7__["default"], {
        userId: creator.id,
        name: this.getName(creator),
        thumbnail: creator.thumbnail.Thumbnail,
        contentTypeIdentifier: creator.contentType.identifier
      }));
    }
  }, {
    key: "renderContributorCell",
    value: function renderContributorCell() {
      var lastContributor = this.props.item.currentVersionOwner.Owner;
      if (!lastContributor) {
        return null;
      }
      return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
        className: "c-table-view-item__text-wrapper"
      }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_common_user_name_user_name__WEBPACK_IMPORTED_MODULE_7__["default"], {
        userId: lastContributor.id,
        name: this.getName(lastContributor),
        thumbnail: lastContributor.thumbnail.Thumbnail,
        contentTypeIdentifier: lastContributor.contentType.identifier
      }));
    }
  }, {
    key: "renderSectionCell",
    value: function renderSectionCell() {
      return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
        className: "c-table-view-item__text-wrapper"
      }, this.props.item.contentInfo.ContentInfo.sectionName);
    }
  }, {
    key: "renderLocationIdCell",
    value: function renderLocationIdCell() {
      return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
        className: "c-table-view-item__text-wrapper"
      }, this.props.item.id);
    }
  }, {
    key: "renderLocationRemoteIdCell",
    value: function renderLocationRemoteIdCell() {
      return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
        className: "c-table-view-item__text-wrapper"
      }, this.props.item.remoteId);
    }
  }, {
    key: "renderObjectIdCell",
    value: function renderObjectIdCell() {
      return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
        className: "c-table-view-item__text-wrapper"
      }, this.props.item.contentInfo.ContentInfo.id);
    }
  }, {
    key: "renderObjectRemoteIdCell",
    value: function renderObjectRemoteIdCell() {
      return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
        className: "c-table-view-item__text-wrapper"
      }, this.props.item.contentInfo.ContentInfo.remoteId);
    }
  }, {
    key: "renderBasicColumns",
    value: function renderBasicColumns() {
      var _this4 = this;
      var _this$props = this.props,
        columnsVisibility = _this$props.columnsVisibility,
        showScrollShadowLeft = _this$props.showScrollShadowLeft;
      var columnsToRender = _objectSpread({
        name: true
      }, columnsVisibility);
      return Object.entries(columnsToRender).map(function (_ref) {
        var _ref2 = _slicedToArray(_ref, 2),
          columnKey = _ref2[0],
          isVisible = _ref2[1];
        if (!isVisible) {
          return null;
        }
        var isNameColumn = columnKey === 'name';
        var className = (0,_common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_8__.createCssClassNames)(_defineProperty(_defineProperty(_defineProperty({
          'ibexa-table__cell': true,
          'c-table-view-item__cell': true
        }, "c-table-view-item__cell--".concat(columnKey), true), 'c-table-view__cell--shadow-right', isNameColumn & showScrollShadowLeft), 'ibexa-table__cell--close-left', isNameColumn));
        return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("td", {
          key: columnKey,
          className: className
        }, _this4.columnsRenderers[columnKey]());
      });
    }
  }, {
    key: "getName",
    value: function getName(item) {
      return item ? item.name : '';
    }

    /**
     * Calls onItemSelect callback for given item
     *
     * @param {Event} event
     */
  }, {
    key: "onSelectCheckboxChange",
    value: function onSelectCheckboxChange(event) {
      var _this$props2 = this.props,
        onItemSelect = _this$props2.onItemSelect,
        item = _this$props2.item;
      var isSelected = event.target.checked;
      onItemSelect(item, isSelected);
    }

    /**
     * Get data for language selector
     *
     * @method getLanguageSelectorData
     * @returns {Object}
     * @memberof TableViewItemComponent
     */
  }, {
    key: "getLanguageSelectorData",
    value: function getLanguageSelectorData() {
      var Translator = (0,_ibexa_admin_ui_helpers_context_helper__WEBPACK_IMPORTED_MODULE_2__.getTranslator)();
      var languages = this.props.languages.mappings;
      var languageCodes = this.props.item.languageCodes;
      var label = Translator.trans(/* @Desc("Select translation") */'languages.modal.label', {}, 'ibexa_sub_items');
      var languageItems = languageCodes.map(function (languageCode) {
        return {
          label: languages[languageCode].name,
          value: languageCode
        };
      });
      return {
        label: label,
        languageItems: languageItems,
        handleItemChange: this.editItem
      };
    }
  }, {
    key: "checkIfCanEdit",
    value: function checkIfCanEdit(item) {
      var _item$permissions;
      var editPermissions = (_item$permissions = item.permissions) === null || _item$permissions === void 0 ? void 0 : _item$permissions.edit;
      var contentTypeData = (0,_ibexa_admin_ui_helpers_content_type_helper__WEBPACK_IMPORTED_MODULE_3__.getContentTypeData)(item.contentType.ContentType.identifier);
      if (!editPermissions) {
        return false;
      }
      if (!editPermissions.hasAccess) {
        return false;
      }
      if (!editPermissions.restrictedContentTypeIds.length) {
        return editPermissions.hasAccess;
      }
      return editPermissions.restrictedContentTypeIds.includes(contentTypeData.id.toString());
    }
  }, {
    key: "componentDidMount",
    value: function componentDidMount() {
      (0,_ibexa_admin_ui_helpers_table_helper__WEBPACK_IMPORTED_MODULE_5__.parseCheckbox)('.c-table-view-item__cell .ibexa-input--checkbox', 'c-table-view-item--active');
    }
  }, {
    key: "render",
    value: function render() {
      var Translator = (0,_ibexa_admin_ui_helpers_context_helper__WEBPACK_IMPORTED_MODULE_2__.getTranslator)();
      var _this$props3 = this.props,
        isSelected = _this$props3.isSelected,
        showScrollShadowRight = _this$props3.showScrollShadowRight,
        item = _this$props3.item;
      var canEdit = this.checkIfCanEdit(item);
      var editLabel = Translator.trans(/*@Desc("Edit")*/'edit_item_btn.label', {}, 'ibexa_sub_items');
      var actionCellClassName = (0,_common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_8__.createCssClassNames)({
        'ibexa-table__cell': true,
        'c-table-view-item__cell': true,
        'c-table-view-item__cell--actions': true,
        'c-table-view-item__cell--shadow-left': showScrollShadowRight
      });
      var editBtnClassName = (0,_common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_8__.createCssClassNames)({
        'c-table-view-item__btn': true,
        'c-table-view-item__btn--edit': true,
        'c-table-view-item__btn--disabled': !canEdit
      });
      return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("tr", {
        className: "ibexa-table__row c-table-view-item"
      }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("td", {
        className: "ibexa-table__cell c-table-view-item__cell c-table-view-item__cell--checkbox"
      }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("input", {
        type: "checkbox",
        className: "ibexa-input ibexa-input--checkbox",
        checked: isSelected,
        onChange: this.onSelectCheckboxChange
      })), this.renderBasicColumns(), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("td", {
        className: actionCellClassName
      }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("span", {
        title: editLabel,
        "data-extra-classes": "c-table-view-item__tooltip",
        onClick: canEdit ? this.handleEdit : function () {},
        className: editBtnClassName,
        tabIndex: -1,
        role: "button"
      }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
        className: "c-table-view-item__btn-inner"
      }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_common_icon_icon__WEBPACK_IMPORTED_MODULE_6__["default"], {
        name: "edit",
        extraClasses: "ibexa-icon--small-medium"
      })))));
    }
  }]);
}(react__WEBPACK_IMPORTED_MODULE_0__.PureComponent);

TableViewItemComponent.propTypes = {
  item: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().object).isRequired,
  isSelected: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().bool).isRequired,
  onItemPriorityUpdate: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().func).isRequired,
  handleEditItem: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().func).isRequired,
  generateLink: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().func).isRequired,
  languages: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().object).isRequired,
  onItemSelect: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().func).isRequired,
  columnsVisibility: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().object).isRequired,
  showScrollShadowLeft: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().bool).isRequired,
  showScrollShadowRight: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().bool).isRequired,
  setLanguageSelectorData: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().func).isRequired,
  openLanguageSelector: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().func).isRequired
};

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/sub-items/components/three-state-checkbox/three.state.checkbox.component.js":
/*!*********************************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/sub-items/components/three-state-checkbox/three.state.checkbox.component.js ***!
  \*********************************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! prop-types */ "prop-types");
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(prop_types__WEBPACK_IMPORTED_MODULE_1__);
var _excluded = ["indeterminate"];
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
function _objectWithoutProperties(e, t) { if (null == e) return {}; var o, r, i = _objectWithoutPropertiesLoose(e, t); if (Object.getOwnPropertySymbols) { var n = Object.getOwnPropertySymbols(e); for (r = 0; r < n.length; r++) o = n[r], -1 === t.indexOf(o) && {}.propertyIsEnumerable.call(e, o) && (i[o] = e[o]); } return i; }
function _objectWithoutPropertiesLoose(r, e) { if (null == r) return {}; var t = {}; for (var n in r) if ({}.hasOwnProperty.call(r, n)) { if (-1 !== e.indexOf(n)) continue; t[n] = r[n]; } return t; }


var ThreeStateCheckboxComponent = function ThreeStateCheckboxComponent(_ref) {
  var _ref$indeterminate = _ref.indeterminate,
    indeterminate = _ref$indeterminate === void 0 ? false : _ref$indeterminate,
    restOfProps = _objectWithoutProperties(_ref, _excluded);
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("input", _extends({}, restOfProps, {
    type: "checkbox",
    ref: function ref(input) {
      if (input) {
        input.indeterminate = indeterminate;
      }
    }
  }));
};
ThreeStateCheckboxComponent.propTypes = {
  indeterminate: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().bool)
};
/* harmony default export */ __webpack_exports__["default"] = (ThreeStateCheckboxComponent);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/sub-items/components/view-columns-toggler/view.columns.toggler.js":
/*!***********************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/sub-items/components/view-columns-toggler/view.columns.toggler.js ***!
  \***********************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": function() { return /* binding */ ViewColumnsTogglerComponent; }
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var react_dom__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! react-dom */ "react-dom");
/* harmony import */ var react_dom__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(react_dom__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! prop-types */ "prop-types");
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_2___default = /*#__PURE__*/__webpack_require__.n(prop_types__WEBPACK_IMPORTED_MODULE_2__);
/* harmony import */ var _common_icon_icon__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../../../common/icon/icon */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/icon/icon.js");
/* harmony import */ var _view_columns_toggler_list_element__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ./view.columns.toggler.list.element */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/sub-items/components/view-columns-toggler/view.columns.toggler.list.element.js");
/* harmony import */ var _sub_items_module__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ../../sub.items.module */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/sub-items/sub.items.module.js");
/* harmony import */ var _common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! ../../../common/helpers/css.class.names */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/helpers/css.class.names.js");
function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t.return && (u = t.return(), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }
function _classCallCheck(a, n) { if (!(a instanceof n)) throw new TypeError("Cannot call a class as a function"); }
function _defineProperties(e, r) { for (var t = 0; t < r.length; t++) { var o = r[t]; o.enumerable = o.enumerable || !1, o.configurable = !0, "value" in o && (o.writable = !0), Object.defineProperty(e, _toPropertyKey(o.key), o); } }
function _createClass(e, r, t) { return r && _defineProperties(e.prototype, r), t && _defineProperties(e, t), Object.defineProperty(e, "prototype", { writable: !1 }), e; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == _typeof(i) ? i : i + ""; }
function _toPrimitive(t, r) { if ("object" != _typeof(t) || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r || "default"); if ("object" != _typeof(i)) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }
function _callSuper(t, o, e) { return o = _getPrototypeOf(o), _possibleConstructorReturn(t, _isNativeReflectConstruct() ? Reflect.construct(o, e || [], _getPrototypeOf(t).constructor) : o.apply(t, e)); }
function _possibleConstructorReturn(t, e) { if (e && ("object" == _typeof(e) || "function" == typeof e)) return e; if (void 0 !== e) throw new TypeError("Derived constructors may only return object or undefined"); return _assertThisInitialized(t); }
function _assertThisInitialized(e) { if (void 0 === e) throw new ReferenceError("this hasn't been initialised - super() hasn't been called"); return e; }
function _isNativeReflectConstruct() { try { var t = !Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function () {})); } catch (t) {} return (_isNativeReflectConstruct = function _isNativeReflectConstruct() { return !!t; })(); }
function _getPrototypeOf(t) { return _getPrototypeOf = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function (t) { return t.__proto__ || Object.getPrototypeOf(t); }, _getPrototypeOf(t); }
function _inherits(t, e) { if ("function" != typeof e && null !== e) throw new TypeError("Super expression must either be null or a function"); t.prototype = Object.create(e && e.prototype, { constructor: { value: t, writable: !0, configurable: !0 } }), Object.defineProperty(t, "prototype", { writable: !1 }), e && _setPrototypeOf(t, e); }
function _setPrototypeOf(t, e) { return _setPrototypeOf = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function (t, e) { return t.__proto__ = e, t; }, _setPrototypeOf(t, e); }







var _window = window,
  document = _window.document,
  Translator = _window.Translator,
  Popper = _window.Popper;
var ViewColumnsTogglerComponent = /*#__PURE__*/function (_Component) {
  function ViewColumnsTogglerComponent(props) {
    var _this;
    _classCallCheck(this, ViewColumnsTogglerComponent);
    _this = _callSuper(this, ViewColumnsTogglerComponent, [props]);
    _this.togglePanel = _this.togglePanel.bind(_this);
    _this.hidePanel = _this.hidePanel.bind(_this);
    _this._refTogglerButton = /*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.createRef)();
    _this._refPanel = /*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.createRef)();
    _this.state = {
      isOpen: false
    };
    return _this;
  }
  _inherits(ViewColumnsTogglerComponent, _Component);
  return _createClass(ViewColumnsTogglerComponent, [{
    key: "componentDidMount",
    value: function componentDidMount() {
      document.addEventListener('click', this.hidePanel, false);
      this.popperInstance = new Popper.createPopper(this._refTogglerButton.current, this._refPanel.current, {
        placement: 'bottom-end',
        modifiers: [{
          name: 'flip',
          enabled: true,
          options: {
            fallbackPlacements: ['top-end'],
            boundary: document.body
          }
        }, {
          name: 'offset',
          options: {
            offset: [0, 12]
          }
        }]
      });
    }
  }, {
    key: "componentWillUnmount",
    value: function componentWillUnmount() {
      document.removeEventListener('click', this.hidePanel);
      this.popperInstance.destroy();
    }
  }, {
    key: "hidePanel",
    value: function hidePanel(_ref) {
      var target = _ref.target;
      if (!this.state.isOpen) {
        return;
      }
      var isClickInsideToggler = this._refTogglerButton.current.contains(target);
      var isClickInsidePopup = this._refPanel.current.contains(target);
      if (!isClickInsideToggler && !isClickInsidePopup) {
        this.setState(function () {
          return {
            isOpen: false
          };
        });
      }
    }
  }, {
    key: "togglePanel",
    value: function togglePanel() {
      var _this2 = this;
      var isDisabled = this.props.isDisabled;
      if (isDisabled) {
        return;
      }
      this.setState(function (state) {
        return {
          isOpen: !state.isOpen
        };
      }, function () {
        _this2.popperInstance.update();
      });
    }
  }, {
    key: "renderPanel",
    value: function renderPanel() {
      var _this$props = this.props,
        columnsVisibility = _this$props.columnsVisibility,
        toggleColumnVisibility = _this$props.toggleColumnVisibility;
      var isOpen = this.state.isOpen;
      var className = (0,_common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_6__.createCssClassNames)({
        'ibexa-popup-menu': true,
        'c-view-columns-toggler__panel': true,
        'c-view-columns-toggler__panel--hidden': !isOpen
      });
      return /*#__PURE__*/(0,react_dom__WEBPACK_IMPORTED_MODULE_1__.createPortal)(/*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("ul", {
        className: className,
        ref: this._refPanel
      }, Object.entries(columnsVisibility).map(function (_ref2) {
        var _ref3 = _slicedToArray(_ref2, 2),
          columnKey = _ref3[0],
          isColumnVisible = _ref3[1];
        var label = _sub_items_module__WEBPACK_IMPORTED_MODULE_5__.columnsLabels[columnKey];
        return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_view_columns_toggler_list_element__WEBPACK_IMPORTED_MODULE_4__["default"], {
          key: columnKey,
          label: label,
          columnKey: columnKey,
          isColumnVisible: isColumnVisible,
          toggleColumnVisibility: toggleColumnVisibility
        });
      })), document.body);
    }
  }, {
    key: "renderCaretIcon",
    value: function renderCaretIcon() {
      var iconName = this.state.isOpen ? 'caret-up' : 'caret-down';
      return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_common_icon_icon__WEBPACK_IMPORTED_MODULE_3__["default"], {
        name: iconName,
        extraClasses: "ibexa-icon--small c-simple-dropdown__expand-icon"
      });
    }
  }, {
    key: "renderToggler",
    value: function renderToggler() {
      var label = Translator.trans(/* @Desc("Columns") */'view_columns_toggler.label', {}, 'ibexa_sub_items');
      return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("button", {
        ref: this._refTogglerButton,
        type: "button",
        className: "c-simple-dropdown__selected",
        onClick: this.togglePanel
      }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_common_icon_icon__WEBPACK_IMPORTED_MODULE_3__["default"], {
        name: "column-settings",
        extraClasses: "ibexa-icon--small-medium c-simple-dropdown__selected-item-type-icon"
      }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("span", {
        className: "c-simple-dropdown__selected-item-label"
      }, label), this.renderCaretIcon());
    }
  }, {
    key: "render",
    value: function render() {
      var isDisabled = this.props.isDisabled;
      var simpleDropdownClassName = (0,_common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_6__.createCssClassNames)({
        'c-simple-dropdown': true,
        'c-simple-dropdown--switcher': true,
        'c-simple-dropdown--disabled': isDisabled
      });
      return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
        className: "c-view-columns-toggler"
      }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
        className: simpleDropdownClassName
      }, this.renderToggler(), this.renderPanel()));
    }
  }]);
}(react__WEBPACK_IMPORTED_MODULE_0__.Component);

ViewColumnsTogglerComponent.propTypes = {
  columnsVisibility: (prop_types__WEBPACK_IMPORTED_MODULE_2___default().object).isRequired,
  toggleColumnVisibility: (prop_types__WEBPACK_IMPORTED_MODULE_2___default().func).isRequired,
  isDisabled: (prop_types__WEBPACK_IMPORTED_MODULE_2___default().bool).isRequired
};

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/sub-items/components/view-columns-toggler/view.columns.toggler.list.element.js":
/*!************************************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/sub-items/components/view-columns-toggler/view.columns.toggler.list.element.js ***!
  \************************************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! prop-types */ "prop-types");
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(prop_types__WEBPACK_IMPORTED_MODULE_1__);


var ViewColumnsTogglerListElement = function ViewColumnsTogglerListElement(_ref) {
  var label = _ref.label,
    isColumnVisible = _ref.isColumnVisible,
    toggleColumnVisibility = _ref.toggleColumnVisibility,
    columnKey = _ref.columnKey;
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("li", {
    className: "ibexa-popup-menu__item c-view-columns-toggler-list-element"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("button", {
    className: "ibexa-popup-menu__item-content",
    type: "button",
    onClick: function onClick() {
      return toggleColumnVisibility(columnKey);
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("input", {
    className: "form-check-input ibexa-input ibexa-input--checkbox",
    type: "checkbox",
    checked: isColumnVisible,
    readOnly: true
  }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("label", {
    className: "form-check-label c-view-columns-toggler-list-element__label"
  }, label)));
};
ViewColumnsTogglerListElement.propTypes = {
  label: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string).isRequired,
  columnKey: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string).isRequired,
  isColumnVisible: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().bool).isRequired,
  toggleColumnVisibility: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().func).isRequired
};
/* harmony default export */ __webpack_exports__["default"] = (ViewColumnsTogglerListElement);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/sub-items/components/view-switcher/view.switcher.component.js":
/*!*******************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/sub-items/components/view-switcher/view.switcher.component.js ***!
  \*******************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! prop-types */ "prop-types");
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(prop_types__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _common_simple_dropdown_simple_dropdown__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../../../common/simple-dropdown/simple.dropdown */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/simple-dropdown/simple.dropdown.js");
/* harmony import */ var _services_view_registry__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../../services/view.registry */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/sub-items/services/view.registry.js");




var _window = window,
  Translator = _window.Translator;
var ViewSwitcherComponent = function ViewSwitcherComponent(_ref) {
  var _viewOptions$find;
  var onViewChange = _ref.onViewChange,
    activeView = _ref.activeView,
    isDisabled = _ref.isDisabled;
  var componentClassName = 'c-view-switcher';
  if (isDisabled) {
    componentClassName = "".concat(componentClassName, " ").concat(componentClassName, "--disabled");
  }
  var switchView = function switchView(_ref2) {
    var value = _ref2.value;
    onViewChange(value);
  };
  var viewLabel = Translator.trans(/* @Desc("View") */'view_switcher.view', {}, 'ibexa_sub_items');
  var viewOptions = (0,_services_view_registry__WEBPACK_IMPORTED_MODULE_3__.getViewSwitcherOptions)();
  var selectedOption = (_viewOptions$find = viewOptions.find(function (option) {
    return option.value === activeView;
  })) !== null && _viewOptions$find !== void 0 ? _viewOptions$find : viewOptions[0];
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: componentClassName
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_common_simple_dropdown_simple_dropdown__WEBPACK_IMPORTED_MODULE_2__["default"], {
    options: viewOptions,
    selectedOption: selectedOption,
    onOptionClick: switchView,
    selectedItemLabel: viewLabel,
    isSwitcher: true
  }));
};
ViewSwitcherComponent.propTypes = {
  onViewChange: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().func).isRequired,
  activeView: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string).isRequired,
  isDisabled: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().bool).isRequired
};
/* harmony default export */ __webpack_exports__["default"] = (ViewSwitcherComponent);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/sub-items/constants.js":
/*!****************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/sub-items/constants.js ***!
  \****************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   VIEW_MODE_GRID: function() { return /* binding */ VIEW_MODE_GRID; },
/* harmony export */   VIEW_MODE_TABLE: function() { return /* binding */ VIEW_MODE_TABLE; }
/* harmony export */ });
var VIEW_MODE_GRID = 'grid';
var VIEW_MODE_TABLE = 'table';

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/sub-items/services/bulk.service.js":
/*!****************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/sub-items/services/bulk.service.js ***!
  \****************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   bulkAddLocations: function() { return /* binding */ bulkAddLocations; },
/* harmony export */   bulkDeleteItems: function() { return /* binding */ bulkDeleteItems; },
/* harmony export */   bulkHideLocations: function() { return /* binding */ bulkHideLocations; },
/* harmony export */   bulkMoveLocations: function() { return /* binding */ bulkMoveLocations; },
/* harmony export */   bulkUnhideLocations: function() { return /* binding */ bulkUnhideLocations; }
/* harmony export */ });
/* harmony import */ var _ibexa_admin_ui_helpers_context_helper_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @ibexa-admin-ui-helpers/context.helper.js */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper.js");
/* harmony import */ var _ibexa_admin_ui_helpers_request_helper__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @ibexa-admin-ui-helpers/request.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/request.helper.js");
/* harmony import */ var _ibexa_admin_ui_helpers_notification_helper__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @ibexa-admin-ui-helpers/notification.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/notification.helper.js");
/* harmony import */ var _endpoints_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./endpoints.js */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/sub-items/services/endpoints.js");
function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t.return && (u = t.return(), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }




var bulkMoveLocations = function bulkMoveLocations(items, newLocationHref, callback) {
  var requestBodyOperations = {};
  items.forEach(function (_ref) {
    var id = _ref.id,
      pathString = _ref.pathString;
    requestBodyOperations[id] = getBulkMoveRequestOperation(pathString, newLocationHref);
  });
  makeBulkRequest(requestBodyOperations, processBulkResponse.bind(null, items, callback));
};
var bulkAddLocations = function bulkAddLocations(items, newLocationHref, callback) {
  var requestBodyOperations = {};
  items.forEach(function (_ref2) {
    var id = _ref2.id,
      contentInfo = _ref2.contentInfo;
    requestBodyOperations[id] = getBulkAddLocationRequestOperation(contentInfo.ContentInfo.id, newLocationHref);
  });
  makeBulkRequest(requestBodyOperations, processBulkResponse.bind(null, items, callback));
};
var bulkHideLocations = function bulkHideLocations(items, callback) {
  var requestBodyOperations = {};
  items.forEach(function (_ref3) {
    var id = _ref3.id,
      pathString = _ref3.pathString;
    requestBodyOperations[id] = getBulkVisibilityRequestOperation(pathString, true);
  });
  makeBulkRequest(requestBodyOperations, processBulkResponse.bind(null, items, callback));
};
var bulkUnhideLocations = function bulkUnhideLocations(items, callback) {
  var requestBodyOperations = {};
  items.forEach(function (_ref4) {
    var id = _ref4.id,
      pathString = _ref4.pathString;
    requestBodyOperations[id] = getBulkVisibilityRequestOperation(pathString, false);
  });
  makeBulkRequest(requestBodyOperations, processBulkResponse.bind(null, items, callback));
};
var bulkDeleteItems = function bulkDeleteItems(items, callback) {
  var requestBodyOperations = {};
  var adminUiConfig = (0,_ibexa_admin_ui_helpers_context_helper_js__WEBPACK_IMPORTED_MODULE_0__.getAdminUiConfig)();
  items.forEach(function (item) {
    var locationId = item.id,
      pathString = item.pathString,
      contentType = item.contentType,
      contentInfo = item.contentInfo;
    var contentTypeIdentifier = contentType.ContentType.identifier;
    var isUserContentItem = adminUiConfig.userContentTypes.includes(contentTypeIdentifier);
    var contentId = contentInfo.ContentInfo.id;
    if (isUserContentItem) {
      requestBodyOperations[locationId] = getBulkDeleteUserRequestOperation(contentId);
    } else {
      requestBodyOperations[locationId] = getBulkMoveRequestOperation(pathString, _endpoints_js__WEBPACK_IMPORTED_MODULE_3__.TRASH_FAKE_LOCATION);
    }
  });
  makeBulkRequest(requestBodyOperations, processBulkResponse.bind(null, items, callback));
};
var getBulkDeleteUserRequestOperation = function getBulkDeleteUserRequestOperation(contentId) {
  return {
    uri: "".concat(_endpoints_js__WEBPACK_IMPORTED_MODULE_3__.USER_ENDPOINT, "/").concat(contentId),
    method: 'DELETE'
  };
};
var getBulkMoveRequestOperation = function getBulkMoveRequestOperation(pathString, destination) {
  return {
    uri: "".concat(_endpoints_js__WEBPACK_IMPORTED_MODULE_3__.LOCATION_ENDPOINT).concat(pathString.slice(0, -1)),
    method: 'MOVE',
    headers: {
      Destination: destination
    }
  };
};
var getBulkAddLocationRequestOperation = function getBulkAddLocationRequestOperation(contentId, destination) {
  return {
    uri: "".concat(_endpoints_js__WEBPACK_IMPORTED_MODULE_3__.CONTENT_OBJECTS_ENDPOINT, "/").concat(contentId, "/locations"),
    content: JSON.stringify({
      LocationCreate: {
        ParentLocation: {
          _href: destination
        },
        sortField: 'PATH',
        sortOrder: 'ASC'
      }
    }),
    headers: {
      'Content-Type': 'application/vnd.ibexa.api.LocationCreate+json'
    },
    method: 'POST'
  };
};
var getBulkVisibilityRequestOperation = function getBulkVisibilityRequestOperation(pathString, isHidden) {
  return {
    uri: "".concat(_endpoints_js__WEBPACK_IMPORTED_MODULE_3__.LOCATION_ENDPOINT).concat(pathString.slice(0, -1)),
    content: JSON.stringify({
      LocationUpdate: {
        hidden: isHidden,
        sortField: 'PATH',
        sortOrder: 'ASC'
      }
    }),
    headers: {
      'Content-Type': 'application/vnd.ibexa.api.LocationUpdate+json'
    },
    method: 'PATCH'
  };
};
var processBulkResponse = function processBulkResponse(items, callback, response) {
  var operations = response.BulkOperationResponse.operations;
  var itemsMatches = Object.entries(operations).reduce(function (output, _ref5) {
    var _ref6 = _slicedToArray(_ref5, 2),
      locationId = _ref6[0],
      statusCode = _ref6[1].statusCode;
    var respectiveItem = items.find(function (item) {
      return item.id === parseInt(locationId, 10);
    });
    var isSuccess = 200 <= statusCode && statusCode <= 299;
    if (isSuccess) {
      output.success.push(respectiveItem);
    } else {
      output.fail.push(respectiveItem);
    }
    return output;
  }, {
    success: [],
    fail: []
  });
  callback(itemsMatches.success, itemsMatches.fail);
};
var makeBulkRequest = function makeBulkRequest(requestBodyOperations, callback) {
  var Translator = (0,_ibexa_admin_ui_helpers_context_helper_js__WEBPACK_IMPORTED_MODULE_0__.getTranslator)();
  var _getRestInfo = (0,_ibexa_admin_ui_helpers_context_helper_js__WEBPACK_IMPORTED_MODULE_0__.getRestInfo)(),
    token = _getRestInfo.token,
    siteaccess = _getRestInfo.siteaccess,
    accessToken = _getRestInfo.accessToken,
    instanceUrl = _getRestInfo.instanceUrl;
  var request = new Request(_endpoints_js__WEBPACK_IMPORTED_MODULE_3__.ENDPOINT_BULK, {
    method: 'POST',
    headers: (0,_ibexa_admin_ui_helpers_request_helper__WEBPACK_IMPORTED_MODULE_1__.getRequestHeaders)({
      token: token,
      siteaccess: siteaccess,
      accessToken: accessToken,
      extraHeaders: _endpoints_js__WEBPACK_IMPORTED_MODULE_3__.HEADERS_BULK
    }),
    mode: (0,_ibexa_admin_ui_helpers_request_helper__WEBPACK_IMPORTED_MODULE_1__.getRequestMode)({
      instanceUrl: instanceUrl
    }),
    credentials: 'same-origin',
    body: JSON.stringify({
      bulkOperations: {
        operations: requestBodyOperations
      }
    })
  });
  fetch(request).then(_ibexa_admin_ui_helpers_request_helper__WEBPACK_IMPORTED_MODULE_1__.getJsonFromResponse).then(callback).catch(function () {
    var message = Translator.trans(/* @Desc("An unexpected error occurred while processing the Content item(s). Please try again later.") */
    'bulk_request.error.message', {}, 'ibexa_sub_items');
    (0,_ibexa_admin_ui_helpers_notification_helper__WEBPACK_IMPORTED_MODULE_2__.showErrorNotification)(message);
  });
};

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/sub-items/services/endpoints.js":
/*!*************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/sub-items/services/endpoints.js ***!
  \*************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   CONTENT_OBJECTS_ENDPOINT: function() { return /* binding */ CONTENT_OBJECTS_ENDPOINT; },
/* harmony export */   ENDPOINT_BULK: function() { return /* binding */ ENDPOINT_BULK; },
/* harmony export */   ENDPOINT_LOCATIONS_PERMISSIONS: function() { return /* binding */ ENDPOINT_LOCATIONS_PERMISSIONS; },
/* harmony export */   ENDPOINT_LOCATION_SUBITEMS: function() { return /* binding */ ENDPOINT_LOCATION_SUBITEMS; },
/* harmony export */   HEADERS_BULK: function() { return /* binding */ HEADERS_BULK; },
/* harmony export */   LOCATION_ENDPOINT: function() { return /* binding */ LOCATION_ENDPOINT; },
/* harmony export */   TRASH_FAKE_LOCATION: function() { return /* binding */ TRASH_FAKE_LOCATION; },
/* harmony export */   USER_ENDPOINT: function() { return /* binding */ USER_ENDPOINT; }
/* harmony export */ });
var HEADERS_BULK = {
  Accept: 'application/vnd.ibexa.api.BulkOperationResponse+json',
  'Content-Type': 'application/vnd.ibexa.api.BulkOperation+json'
};
var TRASH_FAKE_LOCATION = '/api/ibexa/v2/content/trash';
var USER_ENDPOINT = '/api/ibexa/v2/user/users';
var LOCATION_ENDPOINT = '/api/ibexa/v2/content/locations';
var CONTENT_OBJECTS_ENDPOINT = '/api/ibexa/v2/content/objects';
var ENDPOINT_BULK = '/api/ibexa/v2/bulk';
var ENDPOINT_LOCATION_SUBITEMS = '/api/ibexa/v2/location/subitems';
var ENDPOINT_LOCATIONS_PERMISSIONS = '/api/ibexa/v2/module/universal-discovery/locations';

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/sub-items/services/sub.items.service.js":
/*!*********************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/sub-items/services/sub.items.service.js ***!
  \*********************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   loadLocation: function() { return /* binding */ loadLocation; },
/* harmony export */   loadLocationsPermissions: function() { return /* binding */ loadLocationsPermissions; },
/* harmony export */   updateLocationPriority: function() { return /* binding */ updateLocationPriority; }
/* harmony export */ });
/* harmony import */ var _ibexa_admin_ui_helpers_context_helper_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @ibexa-admin-ui-helpers/context.helper.js */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper.js");
/* harmony import */ var _ibexa_admin_ui_helpers_request_helper__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @ibexa-admin-ui-helpers/request.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/request.helper.js");
/* harmony import */ var _ibexa_admin_ui_helpers_notification_helper__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @ibexa-admin-ui-helpers/notification.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/notification.helper.js");
/* harmony import */ var _endpoints_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./endpoints.js */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/sub-items/services/endpoints.js");





/**
 * Loads location's children
 *
 * @function loadLocation
 * @param {Object} queryConfig - contains:
 * @param {Number} queryConfig.locationId
 * @param {Number} queryConfig.offset
 * @param {Number} queryConfig.limit
 * @param {Object} queryConfig.sortClause
 * @param {Object} queryConfig.sortOrder
 * @param {Function} callback
 */
var loadLocation = function loadLocation(_ref, callback) {
  var _ref$locationId = _ref.locationId,
    locationId = _ref$locationId === void 0 ? 2 : _ref$locationId,
    _ref$offset = _ref.offset,
    offset = _ref$offset === void 0 ? 0 : _ref$offset,
    _ref$limit = _ref.limit,
    limit = _ref$limit === void 0 ? 10 : _ref$limit,
    sortClause = _ref.sortClause,
    sortOrder = _ref.sortOrder;
  var Translator = (0,_ibexa_admin_ui_helpers_context_helper_js__WEBPACK_IMPORTED_MODULE_0__.getTranslator)();
  var _getRestInfo = (0,_ibexa_admin_ui_helpers_context_helper_js__WEBPACK_IMPORTED_MODULE_0__.getRestInfo)(),
    token = _getRestInfo.token,
    siteaccess = _getRestInfo.siteaccess,
    accessToken = _getRestInfo.accessToken,
    instanceUrl = _getRestInfo.instanceUrl;
  var loadSubItemsUrl = "".concat(_endpoints_js__WEBPACK_IMPORTED_MODULE_3__.ENDPOINT_LOCATION_SUBITEMS, "/").concat(locationId, "/").concat(limit, "/").concat(offset, "?sortClause=").concat(sortClause, "&sortOrder=").concat(sortOrder);
  var request = new Request(loadSubItemsUrl, {
    method: 'GET',
    headers: (0,_ibexa_admin_ui_helpers_request_helper__WEBPACK_IMPORTED_MODULE_1__.getRequestHeaders)({
      token: token,
      siteaccess: siteaccess,
      accessToken: accessToken,
      extraHeaders: {
        Accept: 'application/json',
        'Content-Type': 'application/json'
      }
    }),
    mode: (0,_ibexa_admin_ui_helpers_request_helper__WEBPACK_IMPORTED_MODULE_1__.getRequestMode)({
      instanceUrl: instanceUrl
    }),
    credentials: 'same-origin'
  });
  fetch(request).then(_ibexa_admin_ui_helpers_request_helper__WEBPACK_IMPORTED_MODULE_1__.getJsonFromResponse).then(callback).catch(function () {
    return (0,_ibexa_admin_ui_helpers_notification_helper__WEBPACK_IMPORTED_MODULE_2__.showErrorNotification)(Translator.trans(/* @Desc("Cannot load location") */'load_location.request.error', {}, 'ibexa_sub_items'));
  });
};
var loadLocationsPermissions = function loadLocationsPermissions(locationIds, callback) {
  var _getRestInfo2 = (0,_ibexa_admin_ui_helpers_context_helper_js__WEBPACK_IMPORTED_MODULE_0__.getRestInfo)(),
    instanceUrl = _getRestInfo2.instanceUrl,
    token = _getRestInfo2.token,
    siteaccess = _getRestInfo2.siteaccess,
    accessToken = _getRestInfo2.accessToken;
  var request = new Request("".concat(_endpoints_js__WEBPACK_IMPORTED_MODULE_3__.ENDPOINT_LOCATIONS_PERMISSIONS, "?locationIds=").concat(locationIds), {
    method: 'GET',
    headers: (0,_ibexa_admin_ui_helpers_request_helper__WEBPACK_IMPORTED_MODULE_1__.getRequestHeaders)({
      token: token,
      siteaccess: siteaccess,
      accessToken: accessToken,
      extraHeaders: {
        Accept: 'application/json'
      }
    }),
    mode: (0,_ibexa_admin_ui_helpers_request_helper__WEBPACK_IMPORTED_MODULE_1__.getRequestMode)({
      instanceUrl: instanceUrl
    }),
    credentials: 'same-origin'
  });
  fetch(request).then(_ibexa_admin_ui_helpers_request_helper__WEBPACK_IMPORTED_MODULE_1__.getJsonFromResponse).then(callback).catch(function () {
    return (0,_ibexa_admin_ui_helpers_notification_helper__WEBPACK_IMPORTED_MODULE_2__.showErrorNotification)('Cannot load locations permissions');
  });
};

/**
 * Updates location priority
 *
 * @function updateLocationPriority
 * @param {Object} params params hash containing: priority, location properties
 * @param {Function} callback
 */
var updateLocationPriority = function updateLocationPriority(_ref2, callback) {
  var priority = _ref2.priority,
    pathString = _ref2.pathString;
  var Translator = (0,_ibexa_admin_ui_helpers_context_helper_js__WEBPACK_IMPORTED_MODULE_0__.getTranslator)();
  var _getRestInfo3 = (0,_ibexa_admin_ui_helpers_context_helper_js__WEBPACK_IMPORTED_MODULE_0__.getRestInfo)(),
    token = _getRestInfo3.token,
    siteaccess = _getRestInfo3.siteaccess,
    accessToken = _getRestInfo3.accessToken,
    instanceUrl = _getRestInfo3.instanceUrl;
  var locationHref = "".concat(_endpoints_js__WEBPACK_IMPORTED_MODULE_3__.LOCATION_ENDPOINT).concat(pathString.slice(0, -1));
  var request = new Request(locationHref, {
    method: 'POST',
    headers: (0,_ibexa_admin_ui_helpers_request_helper__WEBPACK_IMPORTED_MODULE_1__.getRequestHeaders)({
      token: token,
      siteaccess: siteaccess,
      accessToken: accessToken,
      extraHeaders: {
        Accept: 'application/vnd.ibexa.api.Location+json',
        'Content-Type': 'application/vnd.ibexa.api.LocationUpdate+json',
        'X-HTTP-Method-Override': 'PATCH'
      }
    }),
    mode: (0,_ibexa_admin_ui_helpers_request_helper__WEBPACK_IMPORTED_MODULE_1__.getRequestMode)({
      instanceUrl: instanceUrl
    }),
    credentials: 'same-origin',
    body: JSON.stringify({
      LocationUpdate: {
        priority: priority
      }
    })
  });
  fetch(request).then(_ibexa_admin_ui_helpers_request_helper__WEBPACK_IMPORTED_MODULE_1__.getJsonFromResponse).then(callback).catch(function () {
    return (0,_ibexa_admin_ui_helpers_notification_helper__WEBPACK_IMPORTED_MODULE_2__.showErrorNotification)(Translator.trans(/* @Desc("An error occurred while updating location priority") */'update_location_priority.request.error', {}, 'ibexa_sub_items'));
  });
};

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/sub-items/services/view.registry.js":
/*!*****************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/sub-items/services/view.registry.js ***!
  \*****************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   getViewComponent: function() { return /* binding */ getViewComponent; },
/* harmony export */   getViewSwitcherOptions: function() { return /* binding */ getViewSwitcherOptions; },
/* harmony export */   registerView: function() { return /* binding */ registerView; }
/* harmony export */ });
/* harmony import */ var _components_table_view_table_view_component_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ../components/table-view/table.view.component.js */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/sub-items/components/table-view/table.view.component.js");
/* harmony import */ var _components_grid_view_grid_view_component_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../components/grid-view/grid.view.component.js */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/sub-items/components/grid-view/grid.view.component.js");
/* harmony import */ var _constants_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../constants.js */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/sub-items/constants.js");



var _window = window,
  Translator = _window.Translator;
var viewRegistry = new Map();
var registerView = function registerView(viewName, _ref) {
  var component = _ref.component,
    iconName = _ref.iconName,
    label = _ref.label;
  viewRegistry.set(viewName, {
    component: component,
    switcherOption: {
      iconName: iconName,
      label: label,
      value: viewName
    }
  });
};
registerView(_constants_js__WEBPACK_IMPORTED_MODULE_2__.VIEW_MODE_TABLE, {
  component: _components_table_view_table_view_component_js__WEBPACK_IMPORTED_MODULE_0__["default"],
  iconName: 'view-list',
  label: Translator.trans(/* @Desc("List view") */'view_switcher.list_view', {}, 'ibexa_sub_items')
});
registerView(_constants_js__WEBPACK_IMPORTED_MODULE_2__.VIEW_MODE_GRID, {
  component: _components_grid_view_grid_view_component_js__WEBPACK_IMPORTED_MODULE_1__["default"],
  iconName: 'view-grid',
  label: Translator.trans(/* @Desc("Grid view") */'view_switcher.grid_view', {}, 'ibexa_sub_items')
});
var getViewComponent = function getViewComponent(viewName) {
  var _viewRegistry$get;
  return (_viewRegistry$get = viewRegistry.get(viewName)) === null || _viewRegistry$get === void 0 ? void 0 : _viewRegistry$get.component;
};
var getViewSwitcherOptions = function getViewSwitcherOptions() {
  return Array.from(viewRegistry.values(), function (_ref2) {
    var switcherOption = _ref2.switcherOption;
    return switcherOption;
  });
};

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/sub-items/sub.items.module.js":
/*!***********************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/sub-items/sub.items.module.js ***!
  \***********************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   ASCENDING_SORT_ORDER: function() { return /* binding */ ASCENDING_SORT_ORDER; },
/* harmony export */   VIEW_MODE_GRID: function() { return /* reexport safe */ _constants_js__WEBPACK_IMPORTED_MODULE_18__.VIEW_MODE_GRID; },
/* harmony export */   VIEW_MODE_TABLE: function() { return /* reexport safe */ _constants_js__WEBPACK_IMPORTED_MODULE_18__.VIEW_MODE_TABLE; },
/* harmony export */   columnsLabels: function() { return /* binding */ columnsLabels; },
/* harmony export */   "default": function() { return /* binding */ SubItemsModule; }
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var react_dom__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! react-dom */ "react-dom");
/* harmony import */ var react_dom__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(react_dom__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! prop-types */ "prop-types");
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_2___default = /*#__PURE__*/__webpack_require__.n(prop_types__WEBPACK_IMPORTED_MODULE_2__);
/* harmony import */ var _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! @ibexa-admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper.js");
/* harmony import */ var _ibexa_admin_ui_helpers_notification_helper__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! @ibexa-admin-ui-helpers/notification.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/notification.helper.js");
/* harmony import */ var _components_view_columns_toggler_view_columns_toggler__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ./components/view-columns-toggler/view.columns.toggler */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/sub-items/components/view-columns-toggler/view.columns.toggler.js");
/* harmony import */ var _components_view_switcher_view_switcher_component_js__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! ./components/view-switcher/view.switcher.component.js */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/sub-items/components/view-switcher/view.switcher.component.js");
/* harmony import */ var _components_sub_items_list_sub_items_list_component_js__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! ./components/sub-items-list/sub.items.list.component.js */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/sub-items/components/sub-items-list/sub.items.list.component.js");
/* harmony import */ var _common_popup_popup_component__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! ../common/popup/popup.component */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/popup/popup.component.js");
/* harmony import */ var _components_action_btn_action_btn_js__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(/*! ./components/action-btn/action.btn.js */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/sub-items/components/action-btn/action.btn.js");
/* harmony import */ var _common_pagination_pagination_js__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(/*! ../common/pagination/pagination.js */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/pagination/pagination.js");
/* harmony import */ var _components_no_items_no_items_component_js__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__(/*! ./components/no-items/no.items.component.js */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/sub-items/components/no-items/no.items.component.js");
/* harmony import */ var _common_icon_icon_js__WEBPACK_IMPORTED_MODULE_12__ = __webpack_require__(/*! ../common/icon/icon.js */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/icon/icon.js");
/* harmony import */ var _common_pagination_pagination_info_js__WEBPACK_IMPORTED_MODULE_13__ = __webpack_require__(/*! ../common/pagination/pagination.info.js */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/pagination/pagination.info.js");
/* harmony import */ var _common_helpers_deep_clone_helper_js__WEBPACK_IMPORTED_MODULE_14__ = __webpack_require__(/*! ../common/helpers/deep.clone.helper.js */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/helpers/deep.clone.helper.js");
/* harmony import */ var _common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_15__ = __webpack_require__(/*! ../common/helpers/css.class.names */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/helpers/css.class.names.js");
/* harmony import */ var _services_sub_items_service__WEBPACK_IMPORTED_MODULE_16__ = __webpack_require__(/*! ./services/sub.items.service */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/sub-items/services/sub.items.service.js");
/* harmony import */ var _services_bulk_service_js__WEBPACK_IMPORTED_MODULE_17__ = __webpack_require__(/*! ./services/bulk.service.js */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/sub-items/services/bulk.service.js");
/* harmony import */ var _constants_js__WEBPACK_IMPORTED_MODULE_18__ = __webpack_require__(/*! ./constants.js */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/sub-items/constants.js");
function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
function _createForOfIteratorHelper(r, e) { var t = "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (!t) { if (Array.isArray(r) || (t = _unsupportedIterableToArray(r)) || e && r && "number" == typeof r.length) { t && (r = t); var _n = 0, F = function F() {}; return { s: F, n: function n() { return _n >= r.length ? { done: !0 } : { done: !1, value: r[_n++] }; }, e: function e(r) { throw r; }, f: F }; } throw new TypeError("Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); } var o, a = !0, u = !1; return { s: function s() { t = t.call(r); }, n: function n() { var r = t.next(); return a = r.done, r; }, e: function e(r) { u = !0, o = r; }, f: function f() { try { a || null == t.return || t.return(); } finally { if (u) throw o; } } }; }
function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t.return && (u = t.return(), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }
function ownKeys(e, r) { var t = Object.keys(e); if (Object.getOwnPropertySymbols) { var o = Object.getOwnPropertySymbols(e); r && (o = o.filter(function (r) { return Object.getOwnPropertyDescriptor(e, r).enumerable; })), t.push.apply(t, o); } return t; }
function _objectSpread(e) { for (var r = 1; r < arguments.length; r++) { var t = null != arguments[r] ? arguments[r] : {}; r % 2 ? ownKeys(Object(t), !0).forEach(function (r) { _defineProperty(e, r, t[r]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys(Object(t)).forEach(function (r) { Object.defineProperty(e, r, Object.getOwnPropertyDescriptor(t, r)); }); } return e; }
function _defineProperty(e, r, t) { return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, { value: t, enumerable: !0, configurable: !0, writable: !0 }) : e[r] = t, e; }
function _toConsumableArray(r) { return _arrayWithoutHoles(r) || _iterableToArray(r) || _unsupportedIterableToArray(r) || _nonIterableSpread(); }
function _nonIterableSpread() { throw new TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _iterableToArray(r) { if ("undefined" != typeof Symbol && null != r[Symbol.iterator] || null != r["@@iterator"]) return Array.from(r); }
function _arrayWithoutHoles(r) { if (Array.isArray(r)) return _arrayLikeToArray(r); }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _classCallCheck(a, n) { if (!(a instanceof n)) throw new TypeError("Cannot call a class as a function"); }
function _defineProperties(e, r) { for (var t = 0; t < r.length; t++) { var o = r[t]; o.enumerable = o.enumerable || !1, o.configurable = !0, "value" in o && (o.writable = !0), Object.defineProperty(e, _toPropertyKey(o.key), o); } }
function _createClass(e, r, t) { return r && _defineProperties(e.prototype, r), t && _defineProperties(e, t), Object.defineProperty(e, "prototype", { writable: !1 }), e; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == _typeof(i) ? i : i + ""; }
function _toPrimitive(t, r) { if ("object" != _typeof(t) || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r || "default"); if ("object" != _typeof(i)) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }
function _callSuper(t, o, e) { return o = _getPrototypeOf(o), _possibleConstructorReturn(t, _isNativeReflectConstruct() ? Reflect.construct(o, e || [], _getPrototypeOf(t).constructor) : o.apply(t, e)); }
function _possibleConstructorReturn(t, e) { if (e && ("object" == _typeof(e) || "function" == typeof e)) return e; if (void 0 !== e) throw new TypeError("Derived constructors may only return object or undefined"); return _assertThisInitialized(t); }
function _assertThisInitialized(e) { if (void 0 === e) throw new ReferenceError("this hasn't been initialised - super() hasn't been called"); return e; }
function _isNativeReflectConstruct() { try { var t = !Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function () {})); } catch (t) {} return (_isNativeReflectConstruct = function _isNativeReflectConstruct() { return !!t; })(); }
function _getPrototypeOf(t) { return _getPrototypeOf = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function (t) { return t.__proto__ || Object.getPrototypeOf(t); }, _getPrototypeOf(t); }
function _inherits(t, e) { if ("function" != typeof e && null !== e) throw new TypeError("Super expression must either be null or a function"); t.prototype = Object.create(e && e.prototype, { constructor: { value: t, writable: !0, configurable: !0 } }), Object.defineProperty(t, "prototype", { writable: !1 }), e && _setPrototypeOf(t, e); }
function _setPrototypeOf(t, e) { return _setPrototypeOf = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function (t, e) { return t.__proto__ = e, t; }, _setPrototypeOf(t, e); }



















var _window = window,
  Translator = _window.Translator,
  ibexa = _window.ibexa,
  Popper = _window.Popper,
  document = _window.document;

var ASCENDING_SORT_ORDER = 'ascending';
var DESCENDING_SORT_ORDER = 'descending';
var DEFAULT_SORT_ORDER = ASCENDING_SORT_ORDER;
var ACTION_FLOW_ADD_LOCATIONS = 'add';
var ACTION_FLOW_MOVE = 'move';
var SUBITEMS_PADDING = 24;
var COLUMNS_VISIBILITY_LOCAL_STORAGE_DATA_KEY = 'sub-items_columns-visibility';
var DEFAULT_COLUMNS_VISIBILITY = {
  'content-type': true,
  priority: false,
  translations: true,
  visibility: true,
  contributor: true,
  modified: true,
  creator: false,
  published: false,
  section: false,
  'location-id': false,
  'location-remote-id': false,
  'object-id': false,
  'object-remote-id': false
};
var columnsLabels = {
  name: Translator.trans(/* @Desc("Name") */'items_table.columns.name', {}, 'ibexa_sub_items'),
  modified: Translator.trans(/* @Desc("Modified") */'items_table.columns.modified', {}, 'ibexa_sub_items'),
  'content-type': Translator.trans(/* @Desc("Content type") */'items_table.columns.content_type', {}, 'ibexa_sub_items'),
  priority: Translator.trans(/* @Desc("Priority") */'items_table.columns.priority', {}, 'ibexa_sub_items'),
  translations: Translator.trans(/* @Desc("Translations") */'items_table.columns.translations', {}, 'ibexa_sub_items'),
  visibility: Translator.trans(/* @Desc("Visibility") */'items_table.columns.visibility', {}, 'ibexa_sub_items'),
  creator: Translator.trans(/* @Desc("Creator") */'items_table.columns.creator', {}, 'ibexa_sub_items'),
  contributor: Translator.trans(/* @Desc("Contributor") */'items_table.columns.contributor', {}, 'ibexa_sub_items'),
  published: Translator.trans(/* @Desc("Published") */'items_table.columns.pubished', {}, 'ibexa_sub_items'),
  section: Translator.trans(/* @Desc("Section") */'items_table.columns.section', {}, 'ibexa_sub_items'),
  'location-id': Translator.trans(/* @Desc("Location ID") */'items_table.columns.location_id', {}, 'ibexa_sub_items'),
  'location-remote-id': Translator.trans(/* @Desc("Location remote ID") */'items_table.columns.location_remote_id', {}, 'ibexa_sub_items'),
  'object-id': Translator.trans(/* @Desc("Object ID") */'items_table.columns.object_id', {}, 'ibexa_sub_items'),
  'object-remote-id': Translator.trans(/* @Desc("Object remote ID") */'items_table.columns.object_remote_id', {}, 'ibexa_sub_items')
};
var SubItemsModule = /*#__PURE__*/function (_Component) {
  function SubItemsModule(props) {
    var _this;
    _classCallCheck(this, SubItemsModule);
    _this = _callSuper(this, SubItemsModule, [props]);
    _this.afterPriorityUpdated = _this.afterPriorityUpdated.bind(_this);
    _this.switchView = _this.switchView.bind(_this);
    _this.handleItemPriorityUpdate = _this.handleItemPriorityUpdate.bind(_this);
    _this.toggleItemSelection = _this.toggleItemSelection.bind(_this);
    _this.toggleAllPageItemsSelection = _this.toggleAllPageItemsSelection.bind(_this);
    _this.onMoveBtnClick = _this.onMoveBtnClick.bind(_this);
    _this.closeUdw = _this.closeUdw.bind(_this);
    _this.onUdwConfirm = _this.onUdwConfirm.bind(_this);
    _this.onDeleteBtnClick = _this.onDeleteBtnClick.bind(_this);
    _this.onAddLocationsBtnClick = _this.onAddLocationsBtnClick.bind(_this);
    _this.onHideBtnClick = _this.onHideBtnClick.bind(_this);
    _this.onUnhideBtnClick = _this.onUnhideBtnClick.bind(_this);
    _this.closeBulkDeletePopup = _this.closeBulkDeletePopup.bind(_this);
    _this.closeBulkHidePopup = _this.closeBulkHidePopup.bind(_this);
    _this.closeBulkUnhidePopup = _this.closeBulkUnhidePopup.bind(_this);
    _this.onBulkDeletePopupConfirm = _this.onBulkDeletePopupConfirm.bind(_this);
    _this.onBulkHidePopupConfirm = _this.onBulkHidePopupConfirm.bind(_this);
    _this.onBulkUnhidePopupConfirm = _this.onBulkUnhidePopupConfirm.bind(_this);
    _this.afterBulkDelete = _this.afterBulkDelete.bind(_this);
    _this.afterBulkHide = _this.afterBulkHide.bind(_this);
    _this.afterBulkUnhide = _this.afterBulkUnhide.bind(_this);
    _this.changePage = _this.changePage.bind(_this);
    _this.changeSorting = _this.changeSorting.bind(_this);
    _this.calculateSubItemsWidth = _this.calculateSubItemsWidth.bind(_this);
    _this.resizeSubItems = _this.resizeSubItems.bind(_this);
    _this.setColumnsVisibilityInLocalStorage = _this.setColumnsVisibilityInLocalStorage.bind(_this);
    _this.toggleColumnVisibility = _this.toggleColumnVisibility.bind(_this);
    _this.adaptHeaderActions = _this.adaptHeaderActions.bind(_this);
    _this.showMorePanel = _this.showMorePanel.bind(_this);
    _this.hideMorePanel = _this.hideMorePanel.bind(_this);
    _this.renderExtraActions = _this.renderExtraActions.bind(_this);
    _this.renderActionBtnWrapper = _this.renderActionBtnWrapper.bind(_this);
    _this.requestParamsHaveChanged = _this.requestParamsHaveChanged.bind(_this);
    _this._refListViewWrapper = /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createRef();
    _this._refMainContainerWrapper = /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createRef();
    _this._refAdaptiveItemsWrapper = /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createRef();
    _this._refAdaptiveItemMoreBtn = /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createRef();
    _this._refAdaptiveItemMorePanel = /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createRef();
    _this.bulkActionModalContainer = null;
    _this.udwContainer = null;
    _this.adminUiConfig = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_3__.getAdminUiConfig)();
    var sortClauseData = _this.getDefaultSortClause(props.sortClauses);
    _this.state = {
      activeView: props.activeView,
      activePageItems: null,
      selectedItems: new Map(),
      totalCount: props.totalCount,
      offset: props.offset,
      isDuringBulkOperation: false,
      isUdwOpened: false,
      isBulkDeletePopupVisible: false,
      isBulkHidePopupVisible: false,
      isBulkUnhidePopupVisible: false,
      activePageIndex: 0,
      listViewHeight: null,
      actionFlow: null,
      sortClause: sortClauseData.name,
      sortOrder: sortClauseData.order,
      subItemsWidth: _this.calculateSubItemsWidth(),
      columnsVisibility: _this.getColumnsVisibilityFromLocalStorage(),
      morePanelVisible: false,
      morePanelVisibleItemsIndexes: [],
      queryParams: {},
      isUpdate: false
    };
    return _this;
  }
  _inherits(SubItemsModule, _Component);
  return _createClass(SubItemsModule, [{
    key: "componentDidMount",
    value: function componentDidMount() {
      var _this2 = this;
      this.udwContainer = document.getElementById('react-udw');
      this.bulkActionModalContainer = document.createElement('div');
      this.bulkActionModalContainer.classList.add('m-sub-items__bulk-action-modal-container');
      document.body.appendChild(this.bulkActionModalContainer);
      var animationFrame = null;
      var containerResizeObserver = new ResizeObserver(function () {
        if (animationFrame) {
          window.cancelAnimationFrame(animationFrame);
        }
        animationFrame = window.requestAnimationFrame(function () {
          _this2.resizeSubItems();
        });
      });
      containerResizeObserver.observe(this._refMainContainerWrapper.current);
      if (!this.state.activePageItems) {
        this.loadPage();
      }
      this.adaptHeaderActions();
      var subitemsTab = this._refMainContainerWrapper.current.closest('.ibexa-tab-content__pane');
      var subitemsNavTab = document.querySelector(".ibexa-tabs__link[href=\"#".concat(subitemsTab.id, "\"]"));
      subitemsNavTab.addEventListener('shown.bs.tab', function () {
        _this2.popperInstance.forceUpdate();
      });
    }
  }, {
    key: "componentDidUpdate",
    value: function componentDidUpdate(prevProps, prevState) {
      var _this$state = this.state,
        activePageIndex = _this$state.activePageIndex,
        activePageItems = _this$state.activePageItems,
        totalCount = _this$state.totalCount,
        isUpdate = _this$state.isUpdate,
        selectedItems = _this$state.selectedItems;
      var itemsPerPage = this.props.limit;
      if (prevState.selectedItems !== selectedItems) {
        document.body.dispatchEvent(new CustomEvent('ibexa-sub-items:selection-changed', {
          detail: {
            parentLocationId: this.props.parentLocationId,
            selectedItems: _toConsumableArray(selectedItems.values())
          }
        }));
      }
      var pagesCount = Math.ceil(totalCount / itemsPerPage);
      var pageDoesNotExist = activePageIndex > pagesCount - 1 && activePageIndex !== 0;
      if (pageDoesNotExist) {
        this.setState({
          activePageIndex: pagesCount - 1
        });
        return;
      }
      var shouldLoadPage = !activePageItems;
      if (shouldLoadPage && (this.requestParamsHaveChanged(activePageIndex) || isUpdate)) {
        this.loadPage();
      }
      ibexa.helpers.tooltips.parse();
    }
  }, {
    key: "requestParamsHaveChanged",
    value: function requestParamsHaveChanged(activePageIndex) {
      var queryParams = this.state.queryParams;
      return queryParams.activePageIndex !== activePageIndex || queryParams.sortClause !== this.state.sortClause || queryParams.sortOrder !== this.state.sortOrder;
    }
  }, {
    key: "componentWillUnmount",
    value: function componentWillUnmount() {
      document.body.removeChild(this.bulkActionModalContainer);
    }
  }, {
    key: "resizeSubItems",
    value: function resizeSubItems() {
      var calculatedWidth = this.calculateSubItemsWidth();
      var subItemsWidth = this.state.subItemsWidth;
      if (calculatedWidth !== subItemsWidth) {
        this.popperInstance.forceUpdate();
        this.setState({
          subItemsWidth: calculatedWidth
        });
      }
    }
  }, {
    key: "calculateSubItemsWidth",
    value: function calculateSubItemsWidth() {
      var mainRow = document.querySelector('.ibexa-main-row');
      var mainRowRect = mainRow.getBoundingClientRect();
      return mainRowRect.width - 2 * SUBITEMS_PADDING;
    }
  }, {
    key: "getDefaultSortClause",
    value: function getDefaultSortClause(sortClauses) {
      var objKeys = Object.keys(sortClauses);
      if (!objKeys.length) {
        return {
          name: null,
          order: null
        };
      }
      var name = objKeys[0];
      var order = sortClauses[name];
      return {
        name: name,
        order: order
      };
    }
  }, {
    key: "updateListViewHeight",
    value: function updateListViewHeight() {
      var _this3 = this;
      this.setState(function () {
        return {
          listViewHeight: _this3._refListViewWrapper.current.offsetHeight
        };
      });
    }

    /**
     * Loads items into the list
     *
     * @method loadPage
     * @memberof SubItemsModule
     */
  }, {
    key: "loadPage",
    value: function loadPage() {
      var _this4 = this;
      var _this$props = this.props,
        limit = _this$props.limit,
        loadLocation = _this$props.loadLocation,
        locationId = _this$props.parentLocationId;
      var _this$state2 = this.state,
        activePageIndex = _this$state2.activePageIndex,
        offset = _this$state2.offset,
        sortClause = _this$state2.sortClause,
        sortOrder = _this$state2.sortOrder;
      this.setState({
        queryParams: {
          sortClause: sortClause,
          sortOrder: sortOrder,
          activePageIndex: activePageIndex
        },
        isUpdate: false
      });
      loadLocation({
        locationId: locationId,
        offset: offset,
        limit: limit,
        sortClause: sortClause,
        sortOrder: sortOrder
      }, function (response) {
        var _response$SubItems = response.SubItems,
          totalCount = _response$SubItems.totalCount,
          SubItemList = _response$SubItems.SubItemList;
        if (!SubItemList.length) {
          _this4.setState(function () {
            return {
              activePageItems: SubItemList,
              totalCount: totalCount
            };
          });
          return;
        }
        var locationIds = SubItemList.map(function (item) {
          return item.id;
        }).join(',');
        (0,_services_sub_items_service__WEBPACK_IMPORTED_MODULE_16__.loadLocationsPermissions)(locationIds, function (permissionsResponse) {
          var permissionsByLocationId = permissionsResponse.LocationList.locations.reduce(function (permissionsMap, _ref) {
            var location = _ref.location,
              permissions = _ref.permissions;
            return _objectSpread(_objectSpread({}, permissionsMap), {}, _defineProperty({}, location.Location.id, permissions));
          }, {});
          _this4.setState(function () {
            return {
              activePageItems: SubItemList.map(function (item) {
                return _objectSpread(_objectSpread({}, item), {}, {
                  permissions: permissionsByLocationId[item.id]
                });
              }),
              totalCount: totalCount
            };
          });
        });
      });
    }
  }, {
    key: "updateTotalCountState",
    value: function updateTotalCountState(totalCount) {
      this.setState(function () {
        return {
          totalCount: totalCount
        };
      });
    }
  }, {
    key: "discardActivePageItems",
    value: function discardActivePageItems() {
      this.updateListViewHeight();
      this.setState(function () {
        return {
          activePageItems: null
        };
      });
    }
  }, {
    key: "changeSorting",
    value: function changeSorting(sortClause) {
      var _this5 = this;
      this.updateListViewHeight();
      this.setState(function (state) {
        return {
          sortClause: sortClause,
          sortOrder: _this5.getSortOrder(state.sortClause, sortClause, state.sortOrder),
          activePageItems: null
        };
      });
    }
  }, {
    key: "getSortOrder",
    value: function getSortOrder(sortClause, newSortClause, currentSortOrder) {
      return newSortClause === sortClause ? this.getOppositeSortOrder(currentSortOrder) : DEFAULT_SORT_ORDER;
    }
  }, {
    key: "getOppositeSortOrder",
    value: function getOppositeSortOrder(sortOrder) {
      return sortOrder === ASCENDING_SORT_ORDER ? DESCENDING_SORT_ORDER : ASCENDING_SORT_ORDER;
    }

    /**
     * Updates item priority
     *
     * @method handleItemPriorityUpdate
     * @param {Object} data data hash containing: priority, location, token, siteaccess
     * @memberof SubItemsModule
     */
  }, {
    key: "handleItemPriorityUpdate",
    value: function handleItemPriorityUpdate(data) {
      this.props.updateLocationPriority(data, this.afterPriorityUpdated);
    }

    /**
     * Updates module state after item's priority has been updated
     *
     * @method afterPriorityUpdated
     * @param {Object} response
     * @memberof SubItemsModule
     */
  }, {
    key: "afterPriorityUpdated",
    value: function afterPriorityUpdated(response) {
      this.setState({
        isUpdate: true
      });
      if (this.state.sortClause === 'LocationPriority') {
        this.discardActivePageItems();
        this.refreshContentTree();
        return;
      }
      this.updateItemLocation(response.Location);
    }
  }, {
    key: "updateItemLocation",
    value: function updateItemLocation(location) {
      this.setState(function (_ref2) {
        var activePageItems = _ref2.activePageItems;
        var itemIndex = activePageItems.findIndex(function (item) {
          return item.id === location.id;
        });
        if (itemIndex === -1) {
          return null;
        }
        var item = activePageItems[itemIndex];
        var updatedItem = (0,_common_helpers_deep_clone_helper_js__WEBPACK_IMPORTED_MODULE_14__["default"])(item);
        var updatedPageItems = _toConsumableArray(activePageItems);
        updatedItem.priority = location.priority;
        updatedPageItems[itemIndex] = updatedItem;
        return {
          activePageItems: updatedPageItems
        };
      });
    }

    /**
     * Switches active view
     *
     * @method switchView
     * @param {String} activeView
     * @memberof SubItemsModule
     */
  }, {
    key: "switchView",
    value: function switchView(activeView) {
      var _this6 = this;
      this.setState(function () {
        return {
          activeView: activeView
        };
      }, function () {
        ibexa.helpers.tooltips.hideAll();
        window.localStorage.setItem("ibexa-subitems-active-view-location-".concat(_this6.props.parentLocationId), activeView);
      });
    }
  }, {
    key: "toggleItemSelection",
    value: function toggleItemSelection(item, isSelected) {
      var selectedItems = this.state.selectedItems;
      var updatedSelectedItems = new Map(selectedItems);
      var locationId = item.id;
      if (isSelected) {
        updatedSelectedItems.set(locationId, item);
      } else {
        updatedSelectedItems.delete(locationId);
      }
      this.setState(function () {
        return {
          selectedItems: updatedSelectedItems
        };
      });
    }
  }, {
    key: "toggleAllPageItemsSelection",
    value: function toggleAllPageItemsSelection(select) {
      var activePageItems = this.state.activePageItems;
      if (select) {
        this.selectItems(activePageItems);
      } else {
        var locationsIds = activePageItems.map(function (item) {
          return item.id;
        });
        var locationsIdsSet = new Set(locationsIds);
        this.deselectItems(locationsIdsSet);
      }
    }

    /**
     *
     * @param {Array} itemsToSelect
     */
  }, {
    key: "selectItems",
    value: function selectItems(itemsToSelect) {
      var selectedItems = this.state.selectedItems;
      var newSelectedItems = itemsToSelect.map(function (item) {
        return [item.id, item];
      });
      var newSelection = new Map([].concat(_toConsumableArray(selectedItems), _toConsumableArray(newSelectedItems)));
      this.setState(function () {
        return {
          selectedItems: newSelection
        };
      });
    }

    /**
     * Deselects items with locations with provided IDs.
     *
     * @param {Set} locationsIds
     */
  }, {
    key: "deselectItems",
    value: function deselectItems(locationsIds) {
      var selectedItems = this.state.selectedItems;
      var newSelection = new Map(_toConsumableArray(selectedItems).filter(function (_ref3) {
        var _ref4 = _slicedToArray(_ref3, 1),
          locationId = _ref4[0];
        return !locationsIds.has(locationId);
      }));
      this.setState(function () {
        return {
          selectedItems: newSelection
        };
      });
    }
  }, {
    key: "deselectAllItems",
    value: function deselectAllItems() {
      this.setState(function () {
        return {
          selectedItems: new Map()
        };
      });
    }
  }, {
    key: "toggleBulkOperationStatusState",
    value: function toggleBulkOperationStatusState(isDuringBulkOperation) {
      this.setState(function () {
        return {
          isDuringBulkOperation: isDuringBulkOperation
        };
      });
    }
  }, {
    key: "onMoveBtnClick",
    value: function onMoveBtnClick() {
      this.setState(function () {
        return {
          actionFlow: ACTION_FLOW_MOVE
        };
      });
      this.toggleUdw(true);
    }
  }, {
    key: "onAddLocationsBtnClick",
    value: function onAddLocationsBtnClick() {
      this.setState(function () {
        return {
          actionFlow: ACTION_FLOW_ADD_LOCATIONS
        };
      });
      this.toggleUdw(true);
    }
  }, {
    key: "bulkMove",
    value: function bulkMove(location) {
      this.toggleBulkOperationStatusState(true);
      var selectedItems = this.state.selectedItems;
      var itemsToMove = _toConsumableArray(selectedItems.values());
      (0,_services_bulk_service_js__WEBPACK_IMPORTED_MODULE_17__.bulkMoveLocations)(itemsToMove, location._href, this.afterBulkMove.bind(this, location));
    }
  }, {
    key: "bulkAdd",
    value: function bulkAdd(location) {
      this.toggleBulkOperationStatusState(true);
      var selectedItems = this.state.selectedItems;
      var itemsToAddLocationFor = _toConsumableArray(selectedItems.values());
      (0,_services_bulk_service_js__WEBPACK_IMPORTED_MODULE_17__.bulkAddLocations)(itemsToAddLocationFor, location._href, this.afterBulkAddLocation.bind(this, location));
    }
  }, {
    key: "afterBulkMove",
    value: function afterBulkMove(location, movedItems, notMovedItems) {
      var totalCount = this.state.totalCount;
      this.setState({
        isUpdate: true
      });
      this.refreshContentTree();
      this.updateTotalCountState(totalCount - movedItems.length);
      this.deselectAllItems();
      this.discardActivePageItems();
      this.updateTrashModal();
      this.toggleBulkOperationStatusState(false);
      if (notMovedItems.length) {
        var modalTableTitle = Translator.trans(/* @Desc("%itemsCount% Content items cannot be moved") */
        'bulk_move.error.modal.table_title', {
          itemsCount: notMovedItems.length
        }, 'ibexa_sub_items');
        var notificationMessage = Translator.trans(/* @Desc("%notMovedCount% of the %totalCount% selected item(s) could not be moved because you do not have proper user permissions. {{ moreInformationLink }} Contact your Administrator.") */'bulk_move.error.message', {
          notMovedCount: notMovedItems.length,
          totalCount: movedItems.length + notMovedItems.length
        }, 'ibexa_sub_items');
        var rawPlaceholdersMap = {
          moreInformationLink: Translator.trans(/* @Desc("<u><a class='ibexa-notification-btn ibexa-notification-btn--show-modal'>Click here for more information.</a></u><br>") */
          'bulk_action.error.more_info', {}, 'ibexa_sub_items')
        };
        this.handleBulkOperationFailedNotification(notMovedItems, modalTableTitle, notificationMessage, rawPlaceholdersMap);
      }
      if (movedItems.length) {
        var message = Translator.trans(/* @Desc("Content item(s) sent to {{ locationLink }}") */
        'bulk_move.success.message', {}, 'ibexa_sub_items');
        var _rawPlaceholdersMap = {
          locationLink: Translator.trans(/* @Desc("<u><a href='%locationHref%'>%locationName%</a></u>") */
          'bulk_action.success.link_to_location', {
            locationName: ibexa.helpers.text.escapeHTML(location.ContentInfo.Content.Name),
            locationHref: this.props.generateLink(location.id, location.ContentInfo.Content._id)
          }, 'ibexa_sub_items')
        };
        (0,_ibexa_admin_ui_helpers_notification_helper__WEBPACK_IMPORTED_MODULE_4__.showSuccessNotification)(message, function () {}, _rawPlaceholdersMap);
      }
    }
  }, {
    key: "afterBulkHide",
    value: function afterBulkHide(successItems, failedItems) {
      this.setState({
        isUpdate: true
      });
      this.deselectAllItems();
      this.discardActivePageItems();
      this.toggleBulkOperationStatusState(false);
      if (failedItems.length) {
        var modalTableTitle = Translator.trans(/* @Desc("%itemsCount% Content item(s) cannot be hidden") */
        'bulk_hide.error.modal.table_title', {
          itemsCount: failedItems.length
        }, 'ibexa_sub_items');
        var notificationMessage = Translator.trans(/* @Desc("%failedCount% of the %totalCount% selected item(s) could not be hidden because you do not have proper user permissions. {{ moreInformationLink }} Contact your Administrator to obtain permissions.") */
        'bulk_hide.error.message', {
          failedCount: failedItems.length,
          totalCount: successItems.length + failedItems.length
        }, 'ibexa_sub_items');
        var rawPlaceholdersMap = {
          moreInformationLink: Translator.trans(/* @Desc("<u><a class='ibexa-notification-btn ibexa-notification-btn--show-modal'>Click here for more information.</a></u><br>") */
          'bulk_action.error.more_info', {}, 'ibexa_sub_items')
        };
        this.handleBulkOperationFailedNotification(failedItems, modalTableTitle, notificationMessage, rawPlaceholdersMap);
      }
      if (successItems.length) {
        var message = Translator.trans(/* @Desc("Location(s) hidden.") */
        'bulk_hide.success.message', {}, 'ibexa_sub_items');
        (0,_ibexa_admin_ui_helpers_notification_helper__WEBPACK_IMPORTED_MODULE_4__.showSuccessNotification)(message);
      }
    }
  }, {
    key: "afterBulkUnhide",
    value: function afterBulkUnhide(successItems, failedItems) {
      this.setState({
        isUpdate: true
      });
      this.deselectAllItems();
      this.discardActivePageItems();
      this.toggleBulkOperationStatusState(false);
      if (failedItems.length) {
        var modalTableTitle = Translator.trans(/* @Desc("%itemsCount% Location(s) cannot be revealed") */
        'bulk_unhide.error.modal.table_title', {
          itemsCount: failedItems.length
        }, 'ibexa_sub_items');
        var notificationMessage = Translator.trans(/* @Desc("%failedCount% of the %totalCount% selected Location(s) could not be revealed because you do not have proper user permissions. {{ moreInformationLink }} Contact your Administrator to obtain permissions.") */
        'bulk_unhide.error.message', {
          failedCount: failedItems.length,
          totalCount: successItems.length + failedItems.length
        }, 'ibexa_sub_items');
        var rawPlaceholdersMap = {
          moreInformationLink: Translator.trans(/* @Desc("<u><a class='ibexa-notification-btn ibexa-notification-btn--show-modal'>Click here for more information.</a></u><br>") */
          'bulk_action.error.more_info', {}, 'ibexa_sub_items')
        };
        this.handleBulkOperationFailedNotification(failedItems, modalTableTitle, notificationMessage, rawPlaceholdersMap);
      }
      if (successItems.length) {
        var message = Translator.trans(/* @Desc("The selected location(s) have been revealed.") */
        'bulk_unhide.success.message', {}, 'ibexa_sub_items');
        (0,_ibexa_admin_ui_helpers_notification_helper__WEBPACK_IMPORTED_MODULE_4__.showSuccessNotification)(message);
      }
    }
  }, {
    key: "afterBulkAddLocation",
    value: function afterBulkAddLocation(location, successItems, failedItems) {
      this.setState({
        isUpdate: true
      });
      this.deselectAllItems();
      this.discardActivePageItems();
      this.toggleBulkOperationStatusState(false);
      if (failedItems.length) {
        var modalTableTitle = Translator.trans(/* @Desc("%itemsCount% Location(s) cannot be added") */
        'bulk_add_location.error.modal.table_title', {
          itemsCount: failedItems.length
        }, 'ibexa_sub_items');
        var notificationMessage = Translator.trans(/* @Desc("%failedCount% of the %totalCount% selected Locations(s) could not be added because you do not have proper user permissions. {{ moreInformationLink }} Contact your Administrator to obtain permissions.") */
        'bulk_add_location.error.message', {
          failedCount: failedItems.length,
          totalCount: successItems.length + failedItems.length
        }, 'ibexa_sub_items');
        var rawPlaceholdersMap = {
          moreInformationLink: Translator.trans(/* @Desc("<u><a class='ibexa-notification-btn ibexa-notification-btn--show-modal'>Click here for more information.</a></u><br>") */
          'bulk_action.error.more_info', {}, 'ibexa_sub_items')
        };
        this.handleBulkOperationFailedNotification(failedItems, modalTableTitle, notificationMessage, rawPlaceholdersMap);
      }
      if (successItems.length) {
        var message = Translator.trans(/* @Desc("Location(s) added to {{ locationLink }}.") */
        'bulk_add_location.success.message', {}, 'ibexa_sub_items');
        var _rawPlaceholdersMap2 = {
          locationLink: Translator.trans(/* @Desc("<u><a href='%locationHref%'>%locationName%</a></u>") */
          'bulk_action.success.link_to_location', {
            locationName: ibexa.helpers.text.escapeHTML(location.ContentInfo.Content.TranslatedName),
            locationHref: this.props.generateLink(location.id, location.ContentInfo.Content._id)
          }, 'ibexa_sub_items')
        };
        window.ibexa.helpers.notification.showSuccessNotification(message, function () {}, _rawPlaceholdersMap2);
      }
    }
  }, {
    key: "toggleUdw",
    value: function toggleUdw(show) {
      this.setState(function () {
        return {
          isUdwOpened: show
        };
      });
    }
  }, {
    key: "closeUdw",
    value: function closeUdw() {
      this.toggleUdw(false);
    }
  }, {
    key: "onUdwConfirm",
    value: function onUdwConfirm(_ref5) {
      var _ref6 = _slicedToArray(_ref5, 1),
        selectedLocation = _ref6[0];
      this.closeUdw();
      var actionFlow = this.state.actionFlow;
      if (actionFlow === ACTION_FLOW_MOVE) {
        this.bulkMove(selectedLocation);
      } else {
        this.bulkAdd(selectedLocation);
      }
    }
  }, {
    key: "renderUdw",
    value: function renderUdw() {
      var _this$state3 = this.state,
        isUdwOpened = _this$state3.isUdwOpened,
        actionFlow = _this$state3.actionFlow;
      if (!isUdwOpened) {
        return null;
      }
      var UniversalDiscovery = window.ibexa.modules.UniversalDiscovery;
      var _this$props2 = this.props,
        restInfo = _this$props2.restInfo,
        parentLocationId = _this$props2.parentLocationId,
        udwConfigBulkMoveItems = _this$props2.udwConfigBulkMoveItems,
        udwConfigBulkAddLocation = _this$props2.udwConfigBulkAddLocation;
      var selectedItems = this.state.selectedItems;
      var selectedItemsLocationsIds = _toConsumableArray(selectedItems.values()).map(function (_ref7) {
        var id = _ref7.id;
        return id;
      });
      var excludedLocations = [parentLocationId].concat(_toConsumableArray(selectedItemsLocationsIds));
      var title = Translator.trans(/* @Desc("Choose Location") */'udw.choose_location.title', {}, 'ibexa_sub_items');
      var udwConfig = actionFlow === ACTION_FLOW_MOVE ? udwConfigBulkMoveItems : udwConfigBulkAddLocation;
      var udwProps = _objectSpread({
        title: title,
        restInfo: restInfo,
        onCancel: this.closeUdw,
        onConfirm: this.onUdwConfirm,
        canSelectContent: function canSelectContent(_ref8, callback) {
          var item = _ref8.item;
          callback(!excludedLocations.includes(item.id));
        }
      }, udwConfig);
      return /*#__PURE__*/react_dom__WEBPACK_IMPORTED_MODULE_1___default().createPortal(/*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(UniversalDiscovery, udwProps), this.udwContainer);
    }
  }, {
    key: "onDeleteBtnClick",
    value: function onDeleteBtnClick() {
      this.toggleBulkDeletePopup(true);
    }
  }, {
    key: "onHideBtnClick",
    value: function onHideBtnClick() {
      this.toggleBulkHidePopup(true);
    }
  }, {
    key: "onUnhideBtnClick",
    value: function onUnhideBtnClick() {
      this.toggleBulkUnhidePopup(true);
    }
  }, {
    key: "bulkDelete",
    value: function bulkDelete() {
      this.toggleBulkOperationStatusState(true);
      var selectedItems = this.state.selectedItems;
      var itemsToDelete = _toConsumableArray(selectedItems.values());
      (0,_services_bulk_service_js__WEBPACK_IMPORTED_MODULE_17__.bulkDeleteItems)(itemsToDelete, this.afterBulkDelete);
    }
  }, {
    key: "bulkHide",
    value: function bulkHide() {
      this.toggleBulkOperationStatusState(true);
      var selectedItems = this.state.selectedItems;
      var items = _toConsumableArray(selectedItems.values());
      (0,_services_bulk_service_js__WEBPACK_IMPORTED_MODULE_17__.bulkHideLocations)(items, this.afterBulkHide);
    }
  }, {
    key: "bulkUnhide",
    value: function bulkUnhide() {
      this.toggleBulkOperationStatusState(true);
      var selectedItems = this.state.selectedItems;
      var items = _toConsumableArray(selectedItems.values());
      (0,_services_bulk_service_js__WEBPACK_IMPORTED_MODULE_17__.bulkUnhideLocations)(items, this.afterBulkUnhide);
    }
  }, {
    key: "afterBulkDelete",
    value: function afterBulkDelete(deletedItems, notDeletedItems) {
      var _this7 = this;
      var totalCount = this.state.totalCount;
      var isUser = function isUser(_ref9) {
        var contentType = _ref9.contentType;
        return _this7.adminUiConfig.userContentTypes.includes(contentType.ContentType.identifier);
      };
      this.setState({
        isUpdate: true
      });
      this.refreshContentTree();
      this.updateTotalCountState(totalCount - deletedItems.length);
      this.deselectAllItems();
      this.discardActivePageItems();
      this.updateTrashModal();
      this.toggleBulkOperationStatusState(false);
      if (notDeletedItems.length) {
        var modalTableTitle = null;
        var message = null;
        var hadUserContentItemFailed = notDeletedItems.some(isUser);
        var hadNonUserContentItemFailed = notDeletedItems.some(function (item) {
          return !isUser(item);
        });
        var rawPlaceholdersMap = {
          moreInformationLink: Translator.trans(/* @Desc("<u><a class='ibexa-notification-btn ibexa-notification-btn--show-modal'>Click here for more information.</a></u><br>") */
          'bulk_action.error.more_info', {}, 'ibexa_sub_items')
        };
        if (hadUserContentItemFailed && hadNonUserContentItemFailed) {
          modalTableTitle = Translator.trans(/* @Desc("%itemsCount% Content item(s) cannot be deleted or sent to Trash") */'bulk_delete.error.modal.table_title.users_with_nonusers', {
            itemsCount: notDeletedItems.length
          }, 'ibexa_sub_items');
          message = Translator.trans(/* @Desc("%notDeletedCount% of the %totalCount% selected item(s) could not be deleted or sent to Trash because you do not have proper user permissions. {{ moreInformationLink }} Contact your Administrator.") */'bulk_delete.error.message.users_with_nonusers', {
            notDeletedCount: notDeletedItems.length,
            totalCount: deletedItems.length + notDeletedItems.length
          }, 'ibexa_sub_items');
        } else if (hadUserContentItemFailed) {
          modalTableTitle = Translator.trans(/* @Desc("%itemsCount% User(s) cannot be deleted") */'bulk_delete.error.modal.table_title.users', {
            itemsCount: notDeletedItems.length
          }, 'ibexa_sub_items');
          message = Translator.trans(/* @Desc("%notDeletedCount% of the %totalCount% selected item(s) could not be deleted because you do not have proper user permissions. {{ moreInformationLink }} Contact your Administrator.") */'bulk_delete.error.message.users', {
            notDeletedCount: notDeletedItems.length,
            totalCount: deletedItems.length + notDeletedItems.length
          }, 'ibexa_sub_items');
        } else {
          modalTableTitle = Translator.trans(/* @Desc("%itemsCount% Content item(s) cannot be sent to Trash") */'bulk_delete.error.modal.table_title.nonusers', {
            itemsCount: notDeletedItems.length
          }, 'ibexa_sub_items');
          message = Translator.trans(/* @Desc("%notDeletedCount% of the %totalCount% selected item(s) could not be sent to Trash because you do not have proper user permissions. {{ moreInformationLink }} Contact your Administrator.") */'bulk_delete.error.message.nonusers', {
            notDeletedCount: notDeletedItems.length,
            totalCount: deletedItems.length + notDeletedItems.length
          }, 'ibexa_sub_items');
        }
        this.handleBulkOperationFailedNotification(notDeletedItems, modalTableTitle, message, rawPlaceholdersMap);
      } else {
        var anyUserContentItemDeleted = deletedItems.some(isUser);
        var anyNonUserContentItemDeleted = deletedItems.some(function (location) {
          return !isUser(location);
        });
        var _message = null;
        if (anyUserContentItemDeleted && anyNonUserContentItemDeleted) {
          _message = Translator.trans(/* @Desc("Content item(s) sent to Trash. User(s) deleted.") */'bulk_delete.success.message.users_with_nonusers', {}, 'ibexa_sub_items');
        } else if (anyUserContentItemDeleted) {
          _message = Translator.trans(/* @Desc("User(s) deleted.") */'bulk_delete.success.message.users', {}, 'ibexa_sub_items');
        } else {
          _message = Translator.trans(/* @Desc("Content item(s) sent to Trash.") */'bulk_delete.success.message.nonusers', {}, 'ibexa_sub_items');
        }
        window.ibexa.helpers.notification.showSuccessNotification(_message);
      }
    }
  }, {
    key: "toggleBulkDeletePopup",
    value: function toggleBulkDeletePopup(show) {
      this.setState(function () {
        return {
          isBulkDeletePopupVisible: show
        };
      });
    }
  }, {
    key: "toggleBulkHidePopup",
    value: function toggleBulkHidePopup(show) {
      this.setState(function () {
        return {
          isBulkHidePopupVisible: show
        };
      });
    }
  }, {
    key: "toggleBulkUnhidePopup",
    value: function toggleBulkUnhidePopup(show) {
      this.setState(function () {
        return {
          isBulkUnhidePopupVisible: show
        };
      });
    }
  }, {
    key: "closeBulkDeletePopup",
    value: function closeBulkDeletePopup() {
      this.toggleBulkDeletePopup(false);
    }
  }, {
    key: "closeBulkHidePopup",
    value: function closeBulkHidePopup() {
      this.toggleBulkHidePopup(false);
    }
  }, {
    key: "closeBulkUnhidePopup",
    value: function closeBulkUnhidePopup() {
      this.toggleBulkUnhidePopup(false);
    }
  }, {
    key: "onBulkDeletePopupConfirm",
    value: function onBulkDeletePopupConfirm() {
      this.closeBulkDeletePopup();
      this.bulkDelete();
    }
  }, {
    key: "onBulkHidePopupConfirm",
    value: function onBulkHidePopupConfirm() {
      this.closeBulkHidePopup();
      this.bulkHide();
    }
  }, {
    key: "onBulkUnhidePopupConfirm",
    value: function onBulkUnhidePopupConfirm() {
      this.closeBulkUnhidePopup();
      this.bulkUnhide();
    }

    /**
     * Shows warning notification which has a button.
     * Clicking the button should cause appearance of the modal
     * with list of items, which failed to be deleted/moved.
     *
     * @param {Array} failedItems
     * @param {String} modalTableTitle
     * @param {String} notificationMessage
     * @param {Object} rawPlaceholdersMap
     */
  }, {
    key: "handleBulkOperationFailedNotification",
    value: function handleBulkOperationFailedNotification(failedItems, modalTableTitle, notificationMessage, rawPlaceholdersMap) {
      var _this8 = this;
      var failedItemsData = failedItems.map(function (_ref0) {
        var contentInfo = _ref0.contentInfo,
          contentType = _ref0.contentType;
        return {
          contentTypeName: contentType.ContentType.name,
          contentName: contentInfo.ContentInfo.name
        };
      });
      (0,_ibexa_admin_ui_helpers_notification_helper__WEBPACK_IMPORTED_MODULE_4__.showWarningNotification)(notificationMessage, function (notificationNode) {
        var showModalBtn = notificationNode.querySelector('.ibexa-notification-btn--show-modal');
        if (!showModalBtn) {
          return;
        }
        showModalBtn.addEventListener('click', _this8.props.showBulkActionFailedModal.bind(null, modalTableTitle, failedItemsData));
      }, rawPlaceholdersMap);
    }
  }, {
    key: "refreshContentTree",
    value: function refreshContentTree() {
      document.body.dispatchEvent(new CustomEvent('ibexa-content-tree-refresh'));
    }
  }, {
    key: "getDeleteConfirmationPopupFooter",
    value: function getDeleteConfirmationPopupFooter(selectionInfo) {
      var isUserContentItemSelected = selectionInfo.isUserContentItemSelected,
        isNonUserContentItemSelected = selectionInfo.isNonUserContentItemSelected;
      var confirmLabel = '';
      if (!isUserContentItemSelected && isNonUserContentItemSelected) {
        confirmLabel = Translator.trans(/* @Desc("Send to trash") */'bulk_delete.popup.confirm.nonusers', {}, 'ibexa_sub_items');
      } else {
        confirmLabel = Translator.trans(/* @Desc("Delete") */'bulk_delete.popup.confirm.users_and_users_with_nonusers', {}, 'ibexa_sub_items');
      }
      var confirmBtnAttrs = {
        label: confirmLabel,
        onClick: this.onBulkDeletePopupConfirm,
        className: 'ibexa-btn--primary ibexa-btn--trigger'
      };
      var cancelBtnAttrs = {
        label: Translator.trans(/* @Desc("Cancel") */'bulk_action.popup.cancel', {}, 'ibexa_sub_items'),
        className: 'ibexa-btn--secondary',
        'data-bs-dismiss': 'modal'
      };
      return [confirmBtnAttrs, cancelBtnAttrs];
    }
  }, {
    key: "getHideConfirmationPopupFooter",
    value: function getHideConfirmationPopupFooter() {
      var confirmBtnAttrs = {
        label: Translator.trans(/* @Desc("Hide") */'bulk_hide.popup.confirm', {}, 'ibexa_sub_items'),
        onClick: this.onBulkHidePopupConfirm,
        className: 'ibexa-btn--primary ibexa-btn--trigger'
      };
      var cancelBtnAttrs = {
        label: Translator.trans(/* @Desc("Cancel") */'bulk_action.popup.cancel', {}, 'ibexa_sub_items'),
        className: 'ibexa-btn--secondary',
        'data-bs-dismiss': 'modal'
      };
      return [confirmBtnAttrs, cancelBtnAttrs];
    }
  }, {
    key: "getUnhideConfirmationPopupFooter",
    value: function getUnhideConfirmationPopupFooter() {
      var confirmBtnAttrs = {
        label: Translator.trans(/* @Desc("Reveal") */'bulk_unhide.popup.confirm', {}, 'ibexa_sub_items'),
        onClick: this.onBulkUnhidePopupConfirm,
        className: 'ibexa-btn--primary ibexa-btn--trigger'
      };
      var cancelBtnAttrs = {
        label: Translator.trans(/* @Desc("Cancel") */'bulk_action.popup.cancel', {}, 'ibexa_sub_items'),
        className: 'ibexa-btn--secondary',
        'data-bs-dismiss': 'modal'
      };
      return [confirmBtnAttrs, cancelBtnAttrs];
    }
  }, {
    key: "getSelectionInfo",
    value: function getSelectionInfo() {
      var selectedItems = this.state.selectedItems;
      var isUserContentItemSelected = false;
      var isNonUserContentItemSelected = false;
      var _iterator = _createForOfIteratorHelper(selectedItems),
        _step;
      try {
        for (_iterator.s(); !(_step = _iterator.n()).done;) {
          var _step$value = _slicedToArray(_step.value, 2),
            contentType = _step$value[1].contentType;
          if (isUserContentItemSelected && isNonUserContentItemSelected) {
            break;
          }
          var isUserContentItem = this.adminUiConfig.userContentTypes.includes(contentType.ContentType.identifier);
          if (isUserContentItem) {
            isUserContentItemSelected = true;
          } else {
            isNonUserContentItemSelected = true;
          }
        }
      } catch (err) {
        _iterator.e(err);
      } finally {
        _iterator.f();
      }
      return {
        isUserContentItemSelected: isUserContentItemSelected,
        isNonUserContentItemSelected: isNonUserContentItemSelected
      };
    }
  }, {
    key: "renderDeleteConfirmationPopup",
    value: function renderDeleteConfirmationPopup() {
      var isBulkDeletePopupVisible = this.state.isBulkDeletePopupVisible;
      if (!isBulkDeletePopupVisible) {
        return null;
      }
      var confirmationMessageUsers = Translator.trans(/* @Desc("Are you sure you want to delete the selected user(s)?") */'bulk_delete.popup.message.users', {}, 'ibexa_sub_items');
      var confirmationMessageNonUsers = Translator.trans(/* @Desc("Are you sure you want to send the selected Content item(s) to Trash?") */'bulk_delete.popup.message.nonusers', {}, 'ibexa_sub_items');
      var confirmationMessageUsersAndNonUsers = Translator.trans(/* @Desc("Are you sure you want to delete the selected user(s) and send the other selected Content item(s) to Trash?") */'bulk_delete.popup.message.users_with_nonusers', {}, 'ibexa_sub_items');
      var selectionInfo = this.getSelectionInfo();
      var isUserContentItemSelected = selectionInfo.isUserContentItemSelected,
        isNonUserContentItemSelected = selectionInfo.isNonUserContentItemSelected;
      var confirmationMessage = '';
      if (isUserContentItemSelected && isNonUserContentItemSelected) {
        confirmationMessage = confirmationMessageUsersAndNonUsers;
      } else if (isUserContentItemSelected) {
        confirmationMessage = confirmationMessageUsers;
      } else {
        confirmationMessage = confirmationMessageNonUsers;
      }
      return /*#__PURE__*/react_dom__WEBPACK_IMPORTED_MODULE_1___default().createPortal(/*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_common_popup_popup_component__WEBPACK_IMPORTED_MODULE_8__["default"], {
        onClose: this.closeBulkDeletePopup,
        isVisible: isBulkDeletePopupVisible,
        size: "medium",
        actionBtnsConfig: this.getDeleteConfirmationPopupFooter(selectionInfo),
        noHeader: true
      }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
        className: "m-sub-items__confirmation-modal-body"
      }, confirmationMessage)), this.bulkActionModalContainer);
    }
  }, {
    key: "renderHideConfirmationPopup",
    value: function renderHideConfirmationPopup() {
      var isBulkHidePopupVisible = this.state.isBulkHidePopupVisible;
      if (!isBulkHidePopupVisible) {
        return null;
      }
      var confirmationMessage = Translator.trans(/* @Desc("Are you sure you want to hide the selected Location(s)?") */
      'bulk_hide.popup.message', {}, 'ibexa_sub_items');
      return /*#__PURE__*/react_dom__WEBPACK_IMPORTED_MODULE_1___default().createPortal(/*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_common_popup_popup_component__WEBPACK_IMPORTED_MODULE_8__["default"], {
        onClose: this.closeBulkHidePopup,
        isVisible: isBulkHidePopupVisible,
        size: "medium",
        actionBtnsConfig: this.getHideConfirmationPopupFooter(),
        noHeader: true
      }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
        className: "m-sub-items__confirmation-modal-body"
      }, confirmationMessage)), this.bulkActionModalContainer);
    }
  }, {
    key: "renderUnhideConfirmationPopup",
    value: function renderUnhideConfirmationPopup() {
      var isBulkUnhidePopupVisible = this.state.isBulkUnhidePopupVisible;
      if (!isBulkUnhidePopupVisible) {
        return null;
      }
      var confirmationMessage = Translator.trans(/* @Desc("Are you sure you want to reveal the selected Location(s)?") */
      'bulk_unhide.popup.message', {}, 'ibexa_sub_items');
      return /*#__PURE__*/react_dom__WEBPACK_IMPORTED_MODULE_1___default().createPortal(/*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_common_popup_popup_component__WEBPACK_IMPORTED_MODULE_8__["default"], {
        onClose: this.closeBulkUnhidePopup,
        isVisible: isBulkUnhidePopupVisible,
        size: "medium",
        actionBtnsConfig: this.getUnhideConfirmationPopupFooter(),
        noHeader: true
      }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
        className: "m-sub-items__confirmation-modal-body"
      }, confirmationMessage)), this.bulkActionModalContainer);
    }
  }, {
    key: "changePage",
    value: function changePage(pageIndex) {
      var itemsPerPage = this.props.limit;
      this.updateListViewHeight();
      this.setState(function () {
        return {
          activePageIndex: pageIndex,
          offset: pageIndex * itemsPerPage,
          activePageItems: null
        };
      });
    }
  }, {
    key: "getPageSelectedLocationsIds",
    value: function getPageSelectedLocationsIds() {
      var _this$state4 = this.state,
        selectedItems = _this$state4.selectedItems,
        activePageItems = _this$state4.activePageItems;
      var selectedLocationsIds = _toConsumableArray(selectedItems.keys());
      var pageLocationsIds = _toConsumableArray(activePageItems.map(function (_ref1) {
        var id = _ref1.id;
        return id;
      }));
      var selectedPageLocationsIds = new Set(pageLocationsIds.filter(function (locationId) {
        return selectedLocationsIds.includes(locationId);
      }));
      return selectedPageLocationsIds;
    }

    /**
     * Renders extra actions
     *
     * @method renderExtraActions
     * @param {Object} action
     * @returns {JSX.Element}
     * @memberof SubItemsModule
     */
  }, {
    key: "renderExtraActions",
    value: function renderExtraActions(action, index) {
      var Action = action.component;
      return this.renderActionBtnWrapper(/*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(Action, action.attrs), 'm-sub-items__action', {
        key: index
      });
    }

    /**
     * Renders pagination info,
     * which is information about how many items of all user is
     * viewing at the moment
     *
     * @method renderPaginationInfo
     * @returns {JSX.Element}
     */
  }, {
    key: "renderPaginationInfo",
    value: function renderPaginationInfo() {
      var _this$state5 = this.state,
        totalCount = _this$state5.totalCount,
        activePageItems = _this$state5.activePageItems;
      var viewingCount = activePageItems ? activePageItems.length : 0;
      return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_common_pagination_pagination_info_js__WEBPACK_IMPORTED_MODULE_13__["default"], {
        totalCount: totalCount,
        viewingCount: viewingCount,
        extraClasses: "m-sub-items__pagination-info"
      });
    }

    /**
     * Renders pagination
     *
     * @method renderPagination
     * @returns {JSX.Element|null}
     * @memberof SubItemsModule
     */
  }, {
    key: "renderPagination",
    value: function renderPagination() {
      var itemsPerPage = this.props.limit;
      var totalCount = this.state.totalCount;
      if (totalCount === 0) {
        return null;
      }
      var _this$state6 = this.state,
        activePageIndex = _this$state6.activePageIndex,
        activePageItems = _this$state6.activePageItems,
        isDuringBulkOperation = _this$state6.isDuringBulkOperation;
      var isActivePageLoaded = !!activePageItems;
      var isPaginationDisabled = !isActivePageLoaded || isDuringBulkOperation;
      return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_common_pagination_pagination_js__WEBPACK_IMPORTED_MODULE_10__["default"], {
        proximity: 1,
        itemsPerPage: itemsPerPage,
        activePageIndex: activePageIndex,
        totalCount: totalCount,
        onPageChange: this.changePage,
        disabled: isPaginationDisabled
      });
    }
  }, {
    key: "renderActionBtnWrapper",
    value: function renderActionBtnWrapper(btn) {
      var extraClasses = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : '';
      var extraProps = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : {};
      return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", _extends({
        className: "ibexa-adaptive-items__item ".concat(extraClasses)
      }, extraProps, {
        key: extraProps.key
      }), btn);
    }
  }, {
    key: "renderBulkMoveBtn",
    value: function renderBulkMoveBtn(disabled) {
      var label = Translator.trans(/* @Desc("Move") */'move_btn.label', {}, 'ibexa_sub_items');
      return this.renderActionBtnWrapper(/*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_components_action_btn_action_btn_js__WEBPACK_IMPORTED_MODULE_9__["default"], {
        disabled: disabled,
        onClick: this.onMoveBtnClick,
        label: label,
        type: "move"
      }), '', {
        key: 'bulk-move-btn'
      });
    }
  }, {
    key: "renderBulkAddLocationBtn",
    value: function renderBulkAddLocationBtn(disabled) {
      var label = Translator.trans(/* @Desc("Add Locations") */'add_locations_btn.label', {}, 'ibexa_sub_items');
      return this.renderActionBtnWrapper(/*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_components_action_btn_action_btn_js__WEBPACK_IMPORTED_MODULE_9__["default"], {
        disabled: disabled,
        onClick: this.onAddLocationsBtnClick,
        label: label,
        type: "create-location"
      }), '', {
        key: 'bulk-add-locations-btn'
      });
    }
  }, {
    key: "renderBulkHideBtn",
    value: function renderBulkHideBtn(disabled) {
      var label = Translator.trans(/*@Desc("Hide Location")*/'hide_locations_btn.label', {}, 'ibexa_sub_items');
      return this.renderActionBtnWrapper(/*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_components_action_btn_action_btn_js__WEBPACK_IMPORTED_MODULE_9__["default"], {
        disabled: disabled,
        onClick: this.onHideBtnClick,
        label: label,
        type: "hide"
      }), '', {
        key: 'bulk-hide-btn'
      });
    }
  }, {
    key: "renderBulkUnhideBtn",
    value: function renderBulkUnhideBtn(disabled) {
      var label = Translator.trans(/*@Desc("Reveal Location")*/'unhide_locations_btn.label', {}, 'ibexa_sub_items');
      return this.renderActionBtnWrapper(/*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_components_action_btn_action_btn_js__WEBPACK_IMPORTED_MODULE_9__["default"], {
        disabled: disabled,
        onClick: this.onUnhideBtnClick,
        label: label,
        type: "reveal"
      }), '', {
        key: 'bulk-unhide-btn'
      });
    }
  }, {
    key: "renderBulkDeleteBtn",
    value: function renderBulkDeleteBtn(disabled) {
      var label = Translator.trans(/* @Desc("Delete") */'trash_btn.label', {}, 'ibexa_sub_items');
      return this.renderActionBtnWrapper(/*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_components_action_btn_action_btn_js__WEBPACK_IMPORTED_MODULE_9__["default"], {
        disabled: disabled,
        onClick: this.onDeleteBtnClick,
        label: label,
        type: "trash"
      }), '', {
        key: 'bulk-delete-btn'
      });
    }
  }, {
    key: "renderSpinner",
    value: function renderSpinner() {
      var activePageItems = this.state.activePageItems;
      var isActivePageLoaded = !!activePageItems;
      if (isActivePageLoaded) {
        return null;
      }
      var listViewHeight = this.state.listViewHeight;
      var spinnerMinHeight = 90;
      var style = {
        height: listViewHeight && listViewHeight > spinnerMinHeight ? listViewHeight : spinnerMinHeight
      };
      return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
        style: style
      }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
        className: "m-sub-items__spinner-wrapper"
      }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_common_icon_icon_js__WEBPACK_IMPORTED_MODULE_12__["default"], {
        name: "spinner",
        extraClasses: "m-sub-items__spinner ibexa-icon--medium ibexa-spin"
      })));
    }
  }, {
    key: "renderNoItems",
    value: function renderNoItems() {
      var _this$state7 = this.state,
        activePageItems = _this$state7.activePageItems,
        totalCount = _this$state7.totalCount;
      var isActivePageLoaded = !!activePageItems;
      if (totalCount || !isActivePageLoaded) {
        return null;
      }
      return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_components_no_items_no_items_component_js__WEBPACK_IMPORTED_MODULE_11__["default"], null);
    }
  }, {
    key: "renderListView",
    value: function renderListView() {
      var _this$state8 = this.state,
        activePageItems = _this$state8.activePageItems,
        sortClause = _this$state8.sortClause,
        sortOrder = _this$state8.sortOrder,
        columnsVisibility = _this$state8.columnsVisibility;
      var pageLoaded = !!activePageItems;
      if (!pageLoaded) {
        return null;
      }
      var selectedPageLocationsIds = this.getPageSelectedLocationsIds();
      return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_components_sub_items_list_sub_items_list_component_js__WEBPACK_IMPORTED_MODULE_7__["default"], {
        activeView: this.state.activeView,
        handleItemPriorityUpdate: this.handleItemPriorityUpdate,
        items: activePageItems,
        languages: this.props.languages,
        handleEditItem: this.props.handleEditItem,
        generateLink: this.props.generateLink,
        onItemSelect: this.toggleItemSelection,
        toggleAllItemsSelect: this.toggleAllPageItemsSelection,
        selectedLocationsIds: selectedPageLocationsIds,
        onSortChange: this.changeSorting,
        sortClause: sortClause,
        sortOrder: sortOrder,
        columnsVisibility: this.filterColumnsVisibility(columnsVisibility),
        languageContainerSelector: this.props.languageContainerSelector
      });
    }
  }, {
    key: "updateTrashModal",
    value: function updateTrashModal() {
      document.body.dispatchEvent(new CustomEvent('ibexa-trash-modal-refresh', {
        detail: {
          numberOfSubitems: this.state.totalCount
        }
      }));
    }
  }, {
    key: "getColumnsToFilterOut",
    value: function getColumnsToFilterOut() {
      if (this.adminUiConfig.focusMode) {
        return ['section', 'location-id', 'location-remote-id', 'object-id', 'object-remote-id'];
      }
      return [];
    }
  }, {
    key: "filterColumnsVisibility",
    value: function filterColumnsVisibility(allColumns) {
      var columnsToFilterOut = this.getColumnsToFilterOut();
      var filteredColumns = {};
      Object.keys(allColumns).forEach(function (columnKey) {
        if (!columnsToFilterOut.includes(columnKey)) {
          filteredColumns[columnKey] = allColumns[columnKey];
        }
      });
      return filteredColumns;
    }
  }, {
    key: "getColumnsVisibilityFromLocalStorage",
    value: function getColumnsVisibilityFromLocalStorage() {
      var columnsVisibilityData = localStorage.getItem(COLUMNS_VISIBILITY_LOCAL_STORAGE_DATA_KEY);
      var columnsVisibility = _objectSpread({}, DEFAULT_COLUMNS_VISIBILITY);
      if (columnsVisibilityData) {
        Object.entries(JSON.parse(columnsVisibilityData)).forEach(function (_ref10) {
          var _ref11 = _slicedToArray(_ref10, 2),
            id = _ref11[0],
            isVisible = _ref11[1];
          if (id in columnsVisibility) {
            columnsVisibility[id] = isVisible;
          }
        });
      }
      return columnsVisibility;
    }
  }, {
    key: "setColumnsVisibilityInLocalStorage",
    value: function setColumnsVisibilityInLocalStorage() {
      var columnsVisibilityData = JSON.stringify(this.state.columnsVisibility);
      localStorage.setItem(COLUMNS_VISIBILITY_LOCAL_STORAGE_DATA_KEY, columnsVisibilityData);
    }
  }, {
    key: "toggleColumnVisibility",
    value: function toggleColumnVisibility(column) {
      this.setState(function (state) {
        return {
          columnsVisibility: _objectSpread(_objectSpread({}, state.columnsVisibility), {}, _defineProperty({}, column, !state.columnsVisibility[column]))
        };
      }, this.setColumnsVisibilityInLocalStorage);
    }
  }, {
    key: "hideMorePanel",
    value: function hideMorePanel() {
      var _this9 = this;
      this.setState(function () {
        return {
          morePanelVisible: false
        };
      }, function () {
        setTimeout(function () {
          document.body.removeEventListener('click', _this9.hideMorePanel, false);
        }, 1);
      });
    }
  }, {
    key: "showMorePanel",
    value: function showMorePanel() {
      var _this0 = this;
      this.setState(function () {
        return {
          morePanelVisible: true
        };
      }, function () {
        setTimeout(function () {
          document.body.addEventListener('click', _this0.hideMorePanel, false);
        }, 1);
      });
    }
  }, {
    key: "renderMoreBtn",
    value: function renderMoreBtn(actionBtns) {
      var _this1 = this;
      var panelClasses = (0,_common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_15__.createCssClassNames)({
        'm-sub-items__adaptive-items-popup': true,
        'ibexa-popup-menu': true,
        'ibexa-popup-menu--hidden': !this.state.morePanelVisible
      });
      var filteredActionBtns = actionBtns.filter(function (el, index) {
        return _this1.state.morePanelVisibleItemsIndexes.includes(index);
      });
      return [this.renderActionBtnWrapper(/*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_components_action_btn_action_btn_js__WEBPACK_IMPORTED_MODULE_9__["default"], {
        disabled: false,
        onClick: this.showMorePanel,
        type: "options"
      }), 'ibexa-adaptive-items__item--selector', {
        ref: this._refAdaptiveItemMoreBtn,
        key: 'more-btn'
      }), /*#__PURE__*/react_dom__WEBPACK_IMPORTED_MODULE_1___default().createPortal(/*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
        className: panelClasses,
        ref: this._refAdaptiveItemMorePanel
      }, filteredActionBtns), document.body)];
    }
  }, {
    key: "adaptHeaderActions",
    value: function adaptHeaderActions() {
      var _this10 = this;
      this.popperInstance = new Popper.createPopper(this._refAdaptiveItemMoreBtn.current, this._refAdaptiveItemMorePanel.current, {
        placement: 'bottom-end',
        modifiers: [{
          name: 'flip',
          enabled: true,
          options: {
            fallbackPlacements: ['top-end'],
            boundary: document.body
          }
        }]
      });
      this.adaptiveItems = new ibexa.core.AdaptiveItems({
        itemHiddenClass: 'ibexa-adaptive-items__item--hidden',
        container: this._refAdaptiveItemsWrapper.current,
        getActiveItem: function getActiveItem() {
          return null;
        },
        onAdapted: function onAdapted(visibleItems, hiddenItems) {
          var adaptiveItemsIterableArr = _toConsumableArray(_this10.adaptiveItems.items);
          var visibleItemsInPanelIndexes = _toConsumableArray(hiddenItems).map(function (hiddenItem) {
            return adaptiveItemsIterableArr.indexOf(hiddenItem);
          });
          _this10.setState(function () {
            return {
              morePanelVisibleItemsIndexes: visibleItemsInPanelIndexes
            };
          });
        }
      });
      this.adaptiveItems.init();
    }
  }, {
    key: "render",
    value: function render() {
      var listTitle = Translator.trans(/* @Desc("Sub-items") */'items_list.title', {}, 'ibexa_sub_items');
      var _this$state9 = this.state,
        selectedItems = _this$state9.selectedItems,
        activeView = _this$state9.activeView,
        totalCount = _this$state9.totalCount,
        isDuringBulkOperation = _this$state9.isDuringBulkOperation,
        activePageItems = _this$state9.activePageItems,
        subItemsWidth = _this$state9.subItemsWidth,
        columnsVisibility = _this$state9.columnsVisibility;
      var nothingSelected = !selectedItems.size;
      var isTableViewActive = activeView === _constants_js__WEBPACK_IMPORTED_MODULE_18__.VIEW_MODE_TABLE;
      var pageLoaded = !!activePageItems;
      var bulkBtnDisabled = nothingSelected || !isTableViewActive || !pageLoaded;
      var bulkHideBtnDisabled = true;
      var bulkUnhideBtnDisabled = true;
      var listClassName = 'm-sub-items__list';
      if (isDuringBulkOperation) {
        listClassName = "".concat(listClassName, " ").concat(listClassName, "--processing");
      }
      if (!bulkBtnDisabled) {
        var selectedItemsValues = _toConsumableArray(selectedItems.values());
        bulkHideBtnDisabled = !selectedItemsValues.some(function (item) {
          return !item.hidden;
        });
        bulkUnhideBtnDisabled = !selectedItemsValues.some(function (item) {
          return !!item.hidden;
        });
      }
      var actionBtns = [].concat(_toConsumableArray(this.props.extraActions.map(this.renderExtraActions)), [this.renderBulkMoveBtn(bulkBtnDisabled), this.renderBulkAddLocationBtn(bulkBtnDisabled), this.renderBulkHideBtn(bulkHideBtnDisabled), this.renderBulkUnhideBtn(bulkUnhideBtnDisabled), this.renderBulkDeleteBtn(bulkBtnDisabled)]);
      return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
        ref: this._refMainContainerWrapper
      }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
        className: "m-sub-items",
        style: {
          width: "".concat(subItemsWidth, "px")
        }
      }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
        className: "ibexa-table-header "
      }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
        className: "ibexa-table-header__headline"
      }, listTitle, " (", this.state.totalCount, ")"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
        className: "ibexa-table-header__actions ibexa-table-header__actions--adaptive ibexa-adaptive-items",
        ref: this._refAdaptiveItemsWrapper
      }, actionBtns, this.renderMoreBtn(actionBtns)), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
        className: "ibexa-table-header__actions"
      }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_components_view_columns_toggler_view_columns_toggler__WEBPACK_IMPORTED_MODULE_5__["default"], {
        columnsVisibility: this.filterColumnsVisibility(columnsVisibility),
        toggleColumnVisibility: this.toggleColumnVisibility,
        isDisabled: activeView === _constants_js__WEBPACK_IMPORTED_MODULE_18__.VIEW_MODE_GRID
      }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_components_view_switcher_view_switcher_component_js__WEBPACK_IMPORTED_MODULE_6__["default"], {
        onViewChange: this.switchView,
        activeView: activeView,
        isDisabled: !totalCount
      }))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
        ref: this._refListViewWrapper,
        className: listClassName
      }, this.renderSpinner(), this.renderListView(), this.renderNoItems()), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
        className: "m-sub-items__pagination-container ibexa-pagination"
      }, this.renderPaginationInfo(), this.renderPagination()), this.renderUdw(), this.renderDeleteConfirmationPopup(), this.renderHideConfirmationPopup(), this.renderUnhideConfirmationPopup()));
    }
  }]);
}(react__WEBPACK_IMPORTED_MODULE_0__.Component);

ibexa.addConfig('modules.SubItems', SubItemsModule);
SubItemsModule.propTypes = {
  parentLocationId: (prop_types__WEBPACK_IMPORTED_MODULE_2___default().number).isRequired,
  restInfo: prop_types__WEBPACK_IMPORTED_MODULE_2___default().shape({
    token: (prop_types__WEBPACK_IMPORTED_MODULE_2___default().string).isRequired,
    siteaccess: (prop_types__WEBPACK_IMPORTED_MODULE_2___default().string).isRequired
  }).isRequired,
  loadLocation: (prop_types__WEBPACK_IMPORTED_MODULE_2___default().func),
  sortClauses: (prop_types__WEBPACK_IMPORTED_MODULE_2___default().object),
  updateLocationPriority: (prop_types__WEBPACK_IMPORTED_MODULE_2___default().func),
  activeView: (prop_types__WEBPACK_IMPORTED_MODULE_2___default().string),
  extraActions: prop_types__WEBPACK_IMPORTED_MODULE_2___default().arrayOf(prop_types__WEBPACK_IMPORTED_MODULE_2___default().shape({
    component: (prop_types__WEBPACK_IMPORTED_MODULE_2___default().func),
    attrs: (prop_types__WEBPACK_IMPORTED_MODULE_2___default().object)
  })),
  items: prop_types__WEBPACK_IMPORTED_MODULE_2___default().arrayOf((prop_types__WEBPACK_IMPORTED_MODULE_2___default().object)),
  limit: (prop_types__WEBPACK_IMPORTED_MODULE_2___default().number),
  offset: (prop_types__WEBPACK_IMPORTED_MODULE_2___default().number),
  handleEditItem: (prop_types__WEBPACK_IMPORTED_MODULE_2___default().func).isRequired,
  generateLink: (prop_types__WEBPACK_IMPORTED_MODULE_2___default().func).isRequired,
  totalCount: (prop_types__WEBPACK_IMPORTED_MODULE_2___default().number),
  languages: (prop_types__WEBPACK_IMPORTED_MODULE_2___default().object),
  udwConfigBulkMoveItems: (prop_types__WEBPACK_IMPORTED_MODULE_2___default().object).isRequired,
  udwConfigBulkAddLocation: (prop_types__WEBPACK_IMPORTED_MODULE_2___default().object).isRequired,
  showBulkActionFailedModal: (prop_types__WEBPACK_IMPORTED_MODULE_2___default().func).isRequired,
  languageContainerSelector: (prop_types__WEBPACK_IMPORTED_MODULE_2___default().string)
};
SubItemsModule.defaultProps = {
  loadLocation: _services_sub_items_service__WEBPACK_IMPORTED_MODULE_16__.loadLocation,
  sortClauses: {},
  updateLocationPriority: _services_sub_items_service__WEBPACK_IMPORTED_MODULE_16__.updateLocationPriority,
  activeView: _constants_js__WEBPACK_IMPORTED_MODULE_18__.VIEW_MODE_TABLE,
  extraActions: [],
  languages: window.ibexa.adminUiConfig.languages,
  items: [],
  limit: parseInt(window.ibexa.adminUiConfig.subItems.limit, 10),
  offset: 0,
  totalCount: 0,
  languageContainerSelector: '.ibexa-extra-actions-container'
};

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/text.helper.ts":
/*!*************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/text.helper.ts ***!
  \*************************************************************************************************/
/***/ (function(__unused_webpack_module, exports) {



Object.defineProperty(exports, "__esModule", ({
  value: true
}));
exports.stripHTML = exports.escapeHTMLAttribute = exports.escapeHTML = void 0;
var _window = window,
  doc = _window.document;
var escapeHTML = function escapeHTML(str) {
  var stringTempNode = doc.createElement('div');
  stringTempNode.appendChild(doc.createTextNode(str));
  return stringTempNode.innerHTML;
};
exports.escapeHTML = escapeHTML;
var escapeHTMLAttribute = function escapeHTMLAttribute(str) {
  if (str === null || str === undefined) {
    return '';
  }
  // eslint-disable-next-line @typescript-eslint/no-base-to-string
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;');
};
exports.escapeHTMLAttribute = escapeHTMLAttribute;
var stripHTML = function stripHTML(str) {
  var _divNode$textContent;
  var divNode = doc.createElement('div');
  divNode.innerHTML = str;
  return (_divNode$textContent = divNode.textContent) !== null && _divNode$textContent !== void 0 ? _divNode$textContent : '';
};
exports.stripHTML = stripHTML;

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/thumbnail/thumbnail.tsx":
/*!************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/thumbnail/thumbnail.tsx ***!
  \************************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {



var __importDefault = this && this.__importDefault || function (mod) {
  return mod && mod.__esModule ? mod : {
    "default": mod
  };
};
Object.defineProperty(exports, "__esModule", ({
  value: true
}));
var react_1 = __importDefault(__webpack_require__(/*! react */ "react"));
var icon_1 = __importDefault(__webpack_require__(/*! ../icon/icon */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/icon/icon.js"));
var Thumbnail = function Thumbnail(_ref) {
  var thumbnailData = _ref.thumbnailData,
    iconExtraClasses = _ref.iconExtraClasses,
    contentTypeIconPath = _ref.contentTypeIconPath;
  var renderContentTypeIcon = function renderContentTypeIcon() {
    if (!contentTypeIconPath) {
      return null;
    }
    return /*#__PURE__*/React.createElement("div", {
      className: "c-thumbnail__icon-wrapper"
    }, /*#__PURE__*/React.createElement(icon_1.default, {
      customPath: contentTypeIconPath,
      extraClasses: "ibexa-icon--small-medium"
    }));
  };
  if (thumbnailData.mimeType === 'image/svg+xml') {
    return /*#__PURE__*/React.createElement("div", {
      className: "c-thumbnail"
    }, /*#__PURE__*/React.createElement(icon_1.default, {
      customPath: thumbnailData.resource,
      extraClasses: iconExtraClasses
    }));
  }
  return /*#__PURE__*/React.createElement("div", {
    className: "c-thumbnail"
  }, renderContentTypeIcon(), /*#__PURE__*/React.createElement("img", {
    className: "c-thumbnail__image",
    src: thumbnailData.resource
  }));
};
exports["default"] = Thumbnail;

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/add.svg":
/*!****************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/add.svg ***!
  \****************************************************************************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {

module.exports = __webpack_require__.p + "images/add.f761fbee.svg";

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/alert-error.svg":
/*!************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/alert-error.svg ***!
  \************************************************************************************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {

module.exports = __webpack_require__.p + "images/alert-error.0885197e.svg";

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/alert-warning.svg":
/*!**************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/alert-warning.svg ***!
  \**************************************************************************************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {

module.exports = __webpack_require__.p + "images/alert-warning.5c5fd3c7.svg";

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/app-blog.svg":
/*!*********************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/app-blog.svg ***!
  \*********************************************************************************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {

module.exports = __webpack_require__.p + "images/app-blog.d066527e.svg";

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/arrow-chevron-down.svg":
/*!*******************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/arrow-chevron-down.svg ***!
  \*******************************************************************************************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {

module.exports = __webpack_require__.p + "images/arrow-chevron-down.f91497d4.svg";

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/arrow-chevron-up.svg":
/*!*****************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/arrow-chevron-up.svg ***!
  \*****************************************************************************************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {

module.exports = __webpack_require__.p + "images/arrow-chevron-up.b247658d.svg";

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/arrow-expand-left.svg":
/*!******************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/arrow-expand-left.svg ***!
  \******************************************************************************************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {

module.exports = __webpack_require__.p + "images/arrow-expand-left.a17bdf97.svg";

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/arrow-left.svg":
/*!***********************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/arrow-left.svg ***!
  \***********************************************************************************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {

module.exports = __webpack_require__.p + "images/arrow-left.d2b041bd.svg";

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/arrow-rotate.svg":
/*!*************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/arrow-rotate.svg ***!
  \*************************************************************************************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {

module.exports = __webpack_require__.p + "images/arrow-rotate.56939ddb.svg";

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/calendar.svg":
/*!*********************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/calendar.svg ***!
  \*********************************************************************************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {

module.exports = __webpack_require__.p + "images/calendar.853d595b.svg";

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/check-circle.svg":
/*!*************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/check-circle.svg ***!
  \*************************************************************************************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {

module.exports = __webpack_require__.p + "images/check-circle.1c83995b.svg";

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/content-tree.svg":
/*!*************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/content-tree.svg ***!
  \*************************************************************************************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {

module.exports = __webpack_require__.p + "images/content-tree.181f54bd.svg";

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/discard-circle.svg":
/*!***************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/discard-circle.svg ***!
  \***************************************************************************************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {

module.exports = __webpack_require__.p + "images/discard-circle.e0d01acc.svg";

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/discard.svg":
/*!********************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/discard.svg ***!
  \********************************************************************************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {

module.exports = __webpack_require__.p + "images/discard.b3487175.svg";

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/download.svg":
/*!*********************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/download.svg ***!
  \*********************************************************************************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {

module.exports = __webpack_require__.p + "images/download.cc89536e.svg";

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/drag.svg":
/*!*****************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/drag.svg ***!
  \*****************************************************************************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {

module.exports = __webpack_require__.p + "images/drag.f6efb9c0.svg";

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/duplicate.svg":
/*!**********************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/duplicate.svg ***!
  \**********************************************************************************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {

module.exports = __webpack_require__.p + "images/duplicate.b8ee5742.svg";

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/edit.svg":
/*!*****************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/edit.svg ***!
  \*****************************************************************************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {

module.exports = __webpack_require__.p + "images/edit.917ec3ef.svg";

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/file-text.svg":
/*!**********************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/file-text.svg ***!
  \**********************************************************************************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {

module.exports = __webpack_require__.p + "images/file-text.82398a96.svg";

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/file.svg":
/*!*****************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/file.svg ***!
  \*****************************************************************************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {

module.exports = __webpack_require__.p + "images/file.1b9c6f5d.svg";

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/filters.svg":
/*!********************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/filters.svg ***!
  \********************************************************************************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {

module.exports = __webpack_require__.p + "images/filters.b891cd91.svg";

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/folder.svg":
/*!*******************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/folder.svg ***!
  \*******************************************************************************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {

module.exports = __webpack_require__.p + "images/folder.2eee1b16.svg";

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/form-check-square.svg":
/*!******************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/form-check-square.svg ***!
  \******************************************************************************************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {

module.exports = __webpack_require__.p + "images/form-check-square.35091398.svg";

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/form-check.svg":
/*!***********************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/form-check.svg ***!
  \***********************************************************************************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {

module.exports = __webpack_require__.p + "images/form-check.3ab686de.svg";

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/form-input.svg":
/*!***********************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/form-input.svg ***!
  \***********************************************************************************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {

module.exports = __webpack_require__.p + "images/form-input.6aeada7c.svg";

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/help.svg":
/*!*****************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/help.svg ***!
  \*****************************************************************************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {

module.exports = __webpack_require__.p + "images/help.127355d8.svg";

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/image-gallery.svg":
/*!**************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/image-gallery.svg ***!
  \**************************************************************************************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {

module.exports = __webpack_require__.p + "images/image-gallery.29ef161c.svg";

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/image-upload.svg":
/*!*************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/image-upload.svg ***!
  \*************************************************************************************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {

module.exports = __webpack_require__.p + "images/image-upload.bdb45c13.svg";

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/image.svg":
/*!******************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/image.svg ***!
  \******************************************************************************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {

module.exports = __webpack_require__.p + "images/image.e84c5b0a.svg";

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/info-circle.svg":
/*!************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/info-circle.svg ***!
  \************************************************************************************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {

module.exports = __webpack_require__.p + "images/info-circle.19f37429.svg";

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/info-square.svg":
/*!************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/info-square.svg ***!
  \************************************************************************************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {

module.exports = __webpack_require__.p + "images/info-square.e12a59c5.svg";

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/layout-navbar.svg":
/*!**************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/layout-navbar.svg ***!
  \**************************************************************************************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {

module.exports = __webpack_require__.p + "images/layout-navbar.ac93b2be.svg";

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/more.svg":
/*!*****************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/more.svg ***!
  \*****************************************************************************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {

module.exports = __webpack_require__.p + "images/more.60adf25e.svg";

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/note-blog.svg":
/*!**********************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/note-blog.svg ***!
  \**********************************************************************************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {

module.exports = __webpack_require__.p + "images/note-blog.e963f324.svg";

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/pin-location.svg":
/*!*************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/pin-location.svg ***!
  \*************************************************************************************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {

module.exports = __webpack_require__.p + "images/pin-location.15e80f75.svg";

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/product.svg":
/*!********************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/product.svg ***!
  \********************************************************************************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {

module.exports = __webpack_require__.p + "images/product.ae2e8a56.svg";

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/qa-form-check.svg":
/*!**************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/qa-form-check.svg ***!
  \**************************************************************************************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {

module.exports = __webpack_require__.p + "images/qa-form-check.5c585a84.svg";

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/search.svg":
/*!*******************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/search.svg ***!
  \*******************************************************************************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {

module.exports = __webpack_require__.p + "images/search.a150067b.svg";

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/trash.svg":
/*!******************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/trash.svg ***!
  \******************************************************************************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {

module.exports = __webpack_require__.p + "images/trash.e32d22d5.svg";

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/upload.svg":
/*!*******************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/upload.svg ***!
  \*******************************************************************************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {

module.exports = __webpack_require__.p + "images/upload.2e19541a.svg";

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/user-group.svg":
/*!***********************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/user-group.svg ***!
  \***********************************************************************************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {

module.exports = __webpack_require__.p + "images/user-group.d91585a0.svg";

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/user.svg":
/*!*****************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/user.svg ***!
  \*****************************************************************************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {

module.exports = __webpack_require__.p + "images/user.0b26639a.svg";

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/video-play.svg":
/*!***********************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/video-play.svg ***!
  \***********************************************************************************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {

module.exports = __webpack_require__.p + "images/video-play.94299ee4.svg";

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/view-grid.svg":
/*!**********************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/view-grid.svg ***!
  \**********************************************************************************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {

module.exports = __webpack_require__.p + "images/view-grid.94387a66.svg";

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/view-list.svg":
/*!**********************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/view-list.svg ***!
  \**********************************************************************************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {

module.exports = __webpack_require__.p + "images/view-list.1972b70f.svg";

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/visibility.svg":
/*!***********************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-assets/dist/img/icons/visibility.svg ***!
  \***********************************************************************************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {

module.exports = __webpack_require__.p + "images/visibility.162e7c2c.svg";

/***/ }),

/***/ "prop-types":
/*!****************************!*\
  !*** external "PropTypes" ***!
  \****************************/
/***/ (function(module) {

module.exports = PropTypes;

/***/ }),

/***/ "react":
/*!************************!*\
  !*** external "React" ***!
  \************************/
/***/ (function(module) {

module.exports = React;

/***/ }),

/***/ "react-dom":
/*!***************************!*\
  !*** external "ReactDOM" ***!
  \***************************/
/***/ (function(module) {

module.exports = ReactDOM;

/***/ })

},
/******/ function(__webpack_require__) { // webpackRuntimeModules
/******/ var __webpack_exec__ = function(moduleId) { return __webpack_require__(__webpack_require__.s = moduleId); }
/******/ var __webpack_exports__ = (__webpack_exec__("./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/sub-items/sub.items.module.js"));
/******/ }
]);