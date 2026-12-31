"use strict";
(self["webpackChunk"] = self["webpackChunk"] || []).push([["ibexa-admin-ui-udw-js"],{

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/browser.helper.js":
/*!****************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/browser.helper.js ***!
  \****************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   checkIsClipboardWriteSupported: function() { return /* binding */ checkIsClipboardWriteSupported; },
/* harmony export */   isChrome: function() { return /* binding */ isChrome; },
/* harmony export */   isEdge: function() { return /* binding */ isEdge; },
/* harmony export */   isFirefox: function() { return /* binding */ isFirefox; },
/* harmony export */   isSafari: function() { return /* binding */ isSafari; }
/* harmony export */ });
function _regenerator() { /*! regenerator-runtime -- Copyright (c) 2014-present, Facebook, Inc. -- license (MIT): https://github.com/babel/babel/blob/main/packages/babel-helpers/LICENSE */ var e, t, r = "function" == typeof Symbol ? Symbol : {}, n = r.iterator || "@@iterator", o = r.toStringTag || "@@toStringTag"; function i(r, n, o, i) { var c = n && n.prototype instanceof Generator ? n : Generator, u = Object.create(c.prototype); return _regeneratorDefine2(u, "_invoke", function (r, n, o) { var i, c, u, f = 0, p = o || [], y = !1, G = { p: 0, n: 0, v: e, a: d, f: d.bind(e, 4), d: function d(t, r) { return i = t, c = 0, u = e, G.n = r, a; } }; function d(r, n) { for (c = r, u = n, t = 0; !y && f && !o && t < p.length; t++) { var o, i = p[t], d = G.p, l = i[2]; r > 3 ? (o = l === n) && (u = i[(c = i[4]) ? 5 : (c = 3, 3)], i[4] = i[5] = e) : i[0] <= d && ((o = r < 2 && d < i[1]) ? (c = 0, G.v = n, G.n = i[1]) : d < l && (o = r < 3 || i[0] > n || n > l) && (i[4] = r, i[5] = n, G.n = l, c = 0)); } if (o || r > 1) return a; throw y = !0, n; } return function (o, p, l) { if (f > 1) throw TypeError("Generator is already running"); for (y && 1 === p && d(p, l), c = p, u = l; (t = c < 2 ? e : u) || !y;) { i || (c ? c < 3 ? (c > 1 && (G.n = -1), d(c, u)) : G.n = u : G.v = u); try { if (f = 2, i) { if (c || (o = "next"), t = i[o]) { if (!(t = t.call(i, u))) throw TypeError("iterator result is not an object"); if (!t.done) return t; u = t.value, c < 2 && (c = 0); } else 1 === c && (t = i.return) && t.call(i), c < 2 && (u = TypeError("The iterator does not provide a '" + o + "' method"), c = 1); i = e; } else if ((t = (y = G.n < 0) ? u : r.call(n, G)) !== a) break; } catch (t) { i = e, c = 1, u = t; } finally { f = 1; } } return { value: t, done: y }; }; }(r, o, i), !0), u; } var a = {}; function Generator() {} function GeneratorFunction() {} function GeneratorFunctionPrototype() {} t = Object.getPrototypeOf; var c = [][n] ? t(t([][n]())) : (_regeneratorDefine2(t = {}, n, function () { return this; }), t), u = GeneratorFunctionPrototype.prototype = Generator.prototype = Object.create(c); function f(e) { return Object.setPrototypeOf ? Object.setPrototypeOf(e, GeneratorFunctionPrototype) : (e.__proto__ = GeneratorFunctionPrototype, _regeneratorDefine2(e, o, "GeneratorFunction")), e.prototype = Object.create(u), e; } return GeneratorFunction.prototype = GeneratorFunctionPrototype, _regeneratorDefine2(u, "constructor", GeneratorFunctionPrototype), _regeneratorDefine2(GeneratorFunctionPrototype, "constructor", GeneratorFunction), GeneratorFunction.displayName = "GeneratorFunction", _regeneratorDefine2(GeneratorFunctionPrototype, o, "GeneratorFunction"), _regeneratorDefine2(u), _regeneratorDefine2(u, o, "Generator"), _regeneratorDefine2(u, n, function () { return this; }), _regeneratorDefine2(u, "toString", function () { return "[object Generator]"; }), (_regenerator = function _regenerator() { return { w: i, m: f }; })(); }
function _regeneratorDefine2(e, r, n, t) { var i = Object.defineProperty; try { i({}, "", {}); } catch (e) { i = 0; } _regeneratorDefine2 = function _regeneratorDefine(e, r, n, t) { function o(r, n) { _regeneratorDefine2(e, r, function (e) { return this._invoke(r, n, e); }); } r ? i ? i(e, r, { value: n, enumerable: !t, configurable: !t, writable: !t }) : e[r] = n : (o("next", 0), o("throw", 1), o("return", 2)); }, _regeneratorDefine2(e, r, n, t); }
function asyncGeneratorStep(n, t, e, r, o, a, c) { try { var i = n[a](c), u = i.value; } catch (n) { return void e(n); } i.done ? t(u) : Promise.resolve(u).then(r, o); }
function _asyncToGenerator(n) { return function () { var t = this, e = arguments; return new Promise(function (r, o) { var a = n.apply(t, e); function _next(n) { asyncGeneratorStep(a, r, o, _next, _throw, "next", n); } function _throw(n) { asyncGeneratorStep(a, r, o, _next, _throw, "throw", n); } _next(void 0); }); }; }
var userAgent = window.navigator.userAgent;
var isEdge = function isEdge() {
  return userAgent.includes('Edg');
}; // Edge previously had Edge but they changed to Edg
var isChrome = function isChrome() {
  return userAgent.includes('Chrome') && !isEdge();
};
var isFirefox = function isFirefox() {
  return userAgent.includes('Firefox');
};
var isSafari = function isSafari() {
  return userAgent.includes('Safari') && !isChrome() && !isEdge();
};
var checkIsClipboardWriteSupported = /*#__PURE__*/function () {
  var _ref = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee() {
    var _navigator$clipboard;
    var isClipboardWriteSupported;
    return _regenerator().w(function (_context) {
      while (1) switch (_context.n) {
        case 0:
          if ((_navigator$clipboard = navigator.clipboard) !== null && _navigator$clipboard !== void 0 && _navigator$clipboard.writeText) {
            _context.n = 1;
            break;
          }
          return _context.a(2, false);
        case 1:
          _context.n = 2;
          return checkGrantedPermissions('clipboard-write');
        case 2:
          isClipboardWriteSupported = _context.v;
          return _context.a(2, isClipboardWriteSupported);
      }
    }, _callee);
  }));
  return function checkIsClipboardWriteSupported() {
    return _ref.apply(this, arguments);
  };
}();
var checkGrantedPermissions = /*#__PURE__*/function () {
  var _ref2 = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee2(permissionName) {
    var result, _t;
    return _regenerator().w(function (_context2) {
      while (1) switch (_context2.p = _context2.n) {
        case 0:
          _context2.p = 0;
          _context2.n = 1;
          return navigator.permissions.query({
            name: permissionName
          });
        case 1:
          result = _context2.v;
          return _context2.a(2, result.state === 'granted');
        case 2:
          _context2.p = 2;
          _t = _context2.v;
          console.warn("Permission check failed for \"".concat(permissionName, "\":"), _t.message);
          return _context2.a(2, false);
      }
    }, _callee2, null, [[0, 2]]);
  }));
  return function checkGrantedPermissions(_x) {
    return _ref2.apply(this, arguments);
  };
}();


/***/ }),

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

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/location.helper.js":
/*!*****************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/location.helper.js ***!
  \*****************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   buildLocationsBreadcrumbs: function() { return /* binding */ buildLocationsBreadcrumbs; },
/* harmony export */   findLocationsByIds: function() { return /* binding */ findLocationsByIds; },
/* harmony export */   removeRootFromPathString: function() { return /* binding */ removeRootFromPathString; }
/* harmony export */ });
/* harmony import */ var _text_helper__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./text.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/text.helper.ts");
/* harmony import */ var _request_helper__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./request.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/request.helper.js");
/* harmony import */ var _notification_helper__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./notification.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/notification.helper.js");
/* harmony import */ var _context_helper__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./context.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper.js");




var removeRootFromPathString = function removeRootFromPathString(pathString) {
  var pathArray = pathString.split('/').filter(function (id) {
    return id;
  });
  return pathArray.splice(1, pathArray.length - 1);
};
var buildLocationsBreadcrumbs = function buildLocationsBreadcrumbs(locations) {
  return locations.map(function (Location) {
    return (0,_text_helper__WEBPACK_IMPORTED_MODULE_0__.escapeHTML)(Location.ContentInfo.Content.TranslatedName);
  }).join(' / ');
};
var findLocationsByIds = function findLocationsByIds(idList, callback) {
  var _getRestInfo = (0,_context_helper__WEBPACK_IMPORTED_MODULE_3__.getRestInfo)(),
    token = _getRestInfo.token,
    siteaccess = _getRestInfo.siteaccess,
    accessToken = _getRestInfo.accessToken,
    instanceUrl = _getRestInfo.instanceUrl;
  var Translator = (0,_context_helper__WEBPACK_IMPORTED_MODULE_3__.getTranslator)();
  var body = JSON.stringify({
    ViewInput: {
      identifier: "locations-by-path-string-".concat(idList.join('-')),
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
  var request = new Request("".concat(instanceUrl, "/api/ibexa/v2/views"), {
    method: 'POST',
    headers: (0,_request_helper__WEBPACK_IMPORTED_MODULE_1__.getRequestHeaders)({
      token: token,
      siteaccess: siteaccess,
      accessToken: accessToken,
      extraHeaders: {
        Accept: 'application/vnd.ibexa.api.View+json; version=1.1',
        'Content-Type': 'application/vnd.ibexa.api.ViewInput+json; version=1.1',
        'X-Requested-With': 'XMLHttpRequest'
      }
    }),
    body: body,
    mode: (0,_request_helper__WEBPACK_IMPORTED_MODULE_1__.getRequestMode)({
      instanceUrl: instanceUrl
    }),
    credentials: 'same-origin'
  });
  var errorMessage = Translator.trans(/* @Desc("Cannot find children Locations with ID %idList%") */'select_location.error', {
    idList: idList.join(',')
  }, 'ibexa_universal_discovery_widget');
  fetch(request).then(_request_helper__WEBPACK_IMPORTED_MODULE_1__.getJsonFromResponse).then(function (viewData) {
    return viewData.View.Result.searchHits.searchHit;
  }).then(function (searchHits) {
    return searchHits.map(function (searchHit) {
      return searchHit.value.Location;
    });
  }).then(callback).catch(function () {
    return (0,_notification_helper__WEBPACK_IMPORTED_MODULE_2__.showErrorNotification)(errorMessage);
  });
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

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/tooltips.helper.js":
/*!*****************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/tooltips.helper.js ***!
  \*****************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   TOOLTIPS_DEFAULTS_PARAMS: function() { return /* binding */ TOOLTIPS_DEFAULTS_PARAMS; },
/* harmony export */   hideAll: function() { return /* binding */ hideAll; },
/* harmony export */   observe: function() { return /* binding */ observe; },
/* harmony export */   parse: function() { return /* binding */ parse; }
/* harmony export */ });
/* harmony import */ var _browser_helper__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./browser.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/browser.helper.js");
/* harmony import */ var _context_helper__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./context.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper.js");
/* harmony import */ var _text_helper__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./text.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/text.helper.ts");
function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function _createForOfIteratorHelper(r, e) { var t = "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (!t) { if (Array.isArray(r) || (t = _unsupportedIterableToArray(r)) || e && r && "number" == typeof r.length) { t && (r = t); var _n = 0, F = function F() {}; return { s: F, n: function n() { return _n >= r.length ? { done: !0 } : { done: !1, value: r[_n++] }; }, e: function e(r) { throw r; }, f: F }; } throw new TypeError("Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); } var o, a = !0, u = !1; return { s: function s() { t = t.call(r); }, n: function n() { var r = t.next(); return a = r.done, r; }, e: function e(r) { u = !0, o = r; }, f: function f() { try { a || null == t.return || t.return(); } finally { if (u) throw o; } } }; }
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



var _window = window,
  doc = _window.document;
var TOOLTIPS_SELECTOR = '[title], [data-tooltip-title]';
var TOOLTIPS_DEFAULTS_PARAMS = {
  delay: {
    show: 150,
    hide: 75
  },
  placement: 'bottom',
  trigger: 'hover',
  useHtml: false,
  template: function template() {
    var extraClass = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : '';
    return "<div class=\"tooltip ibexa-tooltip ".concat(extraClass, "\">\n        <div class=\"tooltip-arrow ibexa-tooltip__arrow\"></div>\n        <div class=\"tooltip-inner ibexa-tooltip__inner\"></div>\n    </div>");
  }
};
var observerConfig = {
  childList: true,
  subtree: true,
  attributes: true,
  attributeFilter: ['title', 'data-tooltip-title', 'data-tooltip-extra-class', 'data-tooltip-manual-reparsing']
};
var resizeEllipsisObserver = new ResizeObserver(function (entries) {
  entries.forEach(function (entry) {
    parse(entry.target);
  });
});
var observer = new MutationObserver(function (mutationsList) {
  var bootstrap = (0,_context_helper__WEBPACK_IMPORTED_MODULE_1__.getBootstrap)();
  mutationsList.forEach(function (mutation) {
    var type = mutation.type,
      target = mutation.target,
      addedNodes = mutation.addedNodes,
      removedNodes = mutation.removedNodes;
    if (type === 'attributes') {
      var tooltipManualReparsing = target.dataset.tooltipManualReparsing;
      if (!tooltipManualReparsing) {
        parse(target.parentElement);
      }
    }
    addedNodes.forEach(function (addedNode) {
      if (addedNode instanceof Element && !(addedNode !== null && addedNode !== void 0 && addedNode.classList.contains('ibexa-tooltip'))) {
        parse(addedNode);
      }
    });
    removedNodes.forEach(function (removedNode) {
      if (removedNode.classList && !removedNode.classList.contains('ibexa-tooltip')) {
        var triggeredNodes = _toConsumableArray(removedNode.querySelectorAll("[data-bs-original-title]"));
        if (removedNode.matches("[data-bs-original-title]")) {
          triggeredNodes.push(removedNode);
        }
        triggeredNodes.forEach(function (triggerBtn) {
          var _tooltipInstance$tip;
          var tooltipInstance = bootstrap.Tooltip.getOrCreateInstance(triggerBtn);
          tooltipInstance === null || tooltipInstance === void 0 || (_tooltipInstance$tip = tooltipInstance.tip) === null || _tooltipInstance$tip === void 0 || _tooltipInstance$tip.remove();
        });
      }
    });
  });
});
var modifyPopperConfig = function modifyPopperConfig(iframe, defaultBsPopperConfig) {
  if (!iframe) {
    return defaultBsPopperConfig;
  }
  var iframeDOMRect = iframe.getBoundingClientRect();
  var offsetX = iframeDOMRect.x;
  var offsetY = iframeDOMRect.y;
  var offsetModifier = {
    name: 'offset',
    options: {
      offset: function offset(_ref) {
        var placement = _ref.placement;
        var _placement$split = placement.split('-'),
          _placement$split2 = _slicedToArray(_placement$split, 1),
          basePlacement = _placement$split2[0];
        switch (basePlacement) {
          case 'top':
            return [offsetX, -offsetY];
          case 'bottom':
            return [offsetX, offsetY];
          case 'right':
            return [offsetY, offsetX];
          case 'left':
            return [offsetY, -offsetX];
          default:
            return [];
        }
      }
    }
  };
  var offsetModifierIndex = defaultBsPopperConfig.modifiers.findIndex(function (modifier) {
    return modifier.name == 'offset';
  });
  if (offsetModifierIndex != -1) {
    defaultBsPopperConfig.modifiers[offsetModifierIndex] = offsetModifier;
  } else {
    defaultBsPopperConfig.modifiers.push(offsetModifier);
  }
  return defaultBsPopperConfig;
};
var getTextHeight = function getTextHeight(text, styles) {
  var tag = doc.createElement('div');
  tag.innerText = text;
  for (var key in styles) {
    tag.style[key] = styles[key];
  }
  doc.body.appendChild(tag);
  var _tag$getBoundingClien = tag.getBoundingClientRect(),
    texHeight = _tag$getBoundingClien.height;
  doc.body.removeChild(tag);
  return texHeight;
};
var isTitleEllipsized = function isTitleEllipsized(node) {
  var useHtml = node.dataset.tooltipUseHtml !== undefined;
  var title = useHtml ? (0,_text_helper__WEBPACK_IMPORTED_MODULE_2__.stripHTML)(node.dataset.originalTitle) : node.dataset.originalTitle;
  var _node$getBoundingClie = node.getBoundingClientRect(),
    nodeWidth = _node$getBoundingClie.width,
    nodeHeight = _node$getBoundingClie.height;
  var computedNodeStyles = getComputedStyle(node);
  var styles = {
    width: "".concat(nodeWidth, "px"),
    padding: computedNodeStyles.getPropertyValue('padding'),
    'font-size': computedNodeStyles.getPropertyValue('font-size'),
    'font-family': computedNodeStyles.getPropertyValue('font-family'),
    'font-weight': computedNodeStyles.getPropertyValue('font-weight'),
    'font-style': computedNodeStyles.getPropertyValue('font-style'),
    'font-variant': computedNodeStyles.getPropertyValue('font-variant'),
    'line-height': computedNodeStyles.getPropertyValue('line-height'),
    'word-break': 'break-all'
  };
  var textHeight = getTextHeight(title, styles);
  return textHeight > nodeHeight;
};
var getContainer = function getContainer(tooltipNode) {
  var tooltipContainerSelector = tooltipNode.dataset.tooltipContainerSelector;
  var container = tooltipNode.closest(tooltipContainerSelector);
  return container !== null && container !== void 0 ? container : doc.body;
};
var initializeTooltip = function initializeTooltip(tooltipNode, hasEllipsisStyle) {
  var _tooltipNode$dataset$, _tooltipNode$dataset$2, _tooltipNode$dataset$3;
  var bootstrap = (0,_context_helper__WEBPACK_IMPORTED_MODULE_1__.getBootstrap)();
  var defaultDelay = TOOLTIPS_DEFAULTS_PARAMS.delay,
    defaultPlacement = TOOLTIPS_DEFAULTS_PARAMS.placement,
    defaultTrigger = TOOLTIPS_DEFAULTS_PARAMS.trigger,
    defaultTemplate = TOOLTIPS_DEFAULTS_PARAMS.template;
  var _tooltipNode$dataset = tooltipNode.dataset,
    delayShow = _tooltipNode$dataset.delayShow,
    delayHide = _tooltipNode$dataset.delayHide;
  var delay = {
    show: delayShow ? parseInt(delayShow, 10) : defaultDelay.show,
    hide: delayHide ? parseInt(delayHide, 10) : defaultDelay.hide
  };
  var title = tooltipNode.title;
  var extraClass = (_tooltipNode$dataset$ = tooltipNode.dataset.tooltipExtraClass) !== null && _tooltipNode$dataset$ !== void 0 ? _tooltipNode$dataset$ : '';
  var placement = (_tooltipNode$dataset$2 = tooltipNode.dataset.tooltipPlacement) !== null && _tooltipNode$dataset$2 !== void 0 ? _tooltipNode$dataset$2 : defaultPlacement;
  var trigger = (_tooltipNode$dataset$3 = tooltipNode.dataset.tooltipTrigger) !== null && _tooltipNode$dataset$3 !== void 0 ? _tooltipNode$dataset$3 : defaultTrigger;
  var useHtml = tooltipNode.dataset.tooltipUseHtml !== undefined;
  var offset = tooltipNode.dataset.tooltipOffset ? JSON.parse(tooltipNode.dataset.tooltipOffset) : undefined;
  var container = getContainer(tooltipNode);
  var iframe = document.querySelector(tooltipNode.dataset.tooltipIframeSelector);
  new bootstrap.Tooltip(tooltipNode, _objectSpread({
    delay: delay,
    placement: placement,
    trigger: trigger,
    container: container,
    popperConfig: modifyPopperConfig.bind(null, iframe),
    html: useHtml,
    template: defaultTemplate(extraClass)
  }, offset && {
    offset: offset
  }));
  if ((0,_browser_helper__WEBPACK_IMPORTED_MODULE_0__.isSafari)()) {
    if (tooltipNode.children) {
      var childWithTitle = _toConsumableArray(tooltipNode.children).find(function (child) {
        return title === child.textContent;
      });
      var childHasEllipsisStyle = childWithTitle && getComputedStyle(childWithTitle).textOverflow === 'ellipsis';
      if (childWithTitle && childHasEllipsisStyle) {
        childWithTitle.classList.add('ibexa-safari-tooltip');
      }
    } else {
      if (hasEllipsisStyle) {
        tooltipNode.classList.add('ibexa-safari-tooltip');
      }
    }
  }
};
var parse = function parse() {
  var baseElement = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : doc;
  if (!baseElement) {
    return;
  }
  var bootstrap = (0,_context_helper__WEBPACK_IMPORTED_MODULE_1__.getBootstrap)();
  var tooltipNodes = _toConsumableArray(baseElement.querySelectorAll(TOOLTIPS_SELECTOR));
  if (baseElement instanceof Element) {
    tooltipNodes.push(baseElement);
  }
  var _iterator = _createForOfIteratorHelper(tooltipNodes),
    _step;
  try {
    for (_iterator.s(); !(_step = _iterator.n()).done;) {
      var tooltipNode = _step.value;
      var _getComputedStyle = getComputedStyle(tooltipNode),
        textOverflow = _getComputedStyle.textOverflow,
        webkitLineClamp = _getComputedStyle.webkitLineClamp;
      var hasLineClamp = !!webkitLineClamp && webkitLineClamp !== 'none';
      var hasEllipsisStyle = textOverflow === 'ellipsis' || hasLineClamp;
      var hasNewTitle = tooltipNode.hasAttribute('title');
      var tooltipInitialized = !!tooltipNode.dataset.originalTitle;
      var shouldHaveTooltip = !hasEllipsisStyle;
      if (!tooltipInitialized && hasNewTitle) {
        resizeEllipsisObserver.observe(tooltipNode);
        tooltipNode.dataset.originalTitle = tooltipNode.title;
        if (!shouldHaveTooltip) {
          shouldHaveTooltip = isTitleEllipsized(tooltipNode);
        }
        if (shouldHaveTooltip) {
          initializeTooltip(tooltipNode, hasEllipsisStyle);
        } else {
          tooltipNode.removeAttribute('title');
        }
      } else if (tooltipInitialized && (hasNewTitle || hasEllipsisStyle)) {
        if (hasNewTitle) {
          tooltipNode.dataset.originalTitle = tooltipNode.title;
        }
        var tooltipInstance = bootstrap.Tooltip.getInstance(tooltipNode);
        var hasTooltip = !!tooltipInstance;
        if (!shouldHaveTooltip) {
          shouldHaveTooltip = isTitleEllipsized(tooltipNode);
        }
        if (hasTooltip && (hasNewTitle && shouldHaveTooltip || !shouldHaveTooltip)) {
          tooltipInstance.dispose();
        }
        if (shouldHaveTooltip && (hasNewTitle || !hasTooltip)) {
          tooltipNode.title = tooltipNode.dataset.originalTitle;
          initializeTooltip(tooltipNode, hasEllipsisStyle);
        } else {
          tooltipNode.removeAttribute('title');
        }
      }
    }
  } catch (err) {
    _iterator.e(err);
  } finally {
    _iterator.f();
  }
};
var hideAll = function hideAll() {
  var baseElement = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : doc;
  if (!baseElement) {
    return;
  }
  var bootstrap = (0,_context_helper__WEBPACK_IMPORTED_MODULE_1__.getBootstrap)();
  var tooltipsNode = baseElement.querySelectorAll(TOOLTIPS_SELECTOR);
  var _iterator2 = _createForOfIteratorHelper(tooltipsNode),
    _step2;
  try {
    for (_iterator2.s(); !(_step2 = _iterator2.n()).done;) {
      var tooltipNode = _step2.value;
      bootstrap.Tooltip.getOrCreateInstance(tooltipNode).hide();
    }
  } catch (err) {
    _iterator2.e(err);
  } finally {
    _iterator2.f();
  }
};
var observe = function observe() {
  var baseElement = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : doc;
  observer.observe(baseElement, observerConfig);
};


/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/user.helper.js":
/*!*************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/user.helper.js ***!
  \*************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   getId: function() { return /* binding */ getId; }
/* harmony export */ });
/* harmony import */ var _context_helper__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./context.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper.js");

var _window = window,
  doc = _window.document;
var getId = function getId() {
  var _doc$querySelector, _user$user;
  var _getAdminUiConfig = (0,_context_helper__WEBPACK_IMPORTED_MODULE_0__.getAdminUiConfig)(),
    user = _getAdminUiConfig.user;
  var metaUserId = (_doc$querySelector = doc.querySelector('meta[name="UserId"]')) === null || _doc$querySelector === void 0 ? void 0 : _doc$querySelector.content;
  var userId = metaUserId !== null && metaUserId !== void 0 ? metaUserId : (_user$user = user.user) === null || _user$user === void 0 ? void 0 : _user$user.User;
  return userId ? parseInt(userId, 10) : 0;
};


/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/alert/alert.js":
/*!***************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/alert/alert.js ***!
  \***************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! prop-types */ "prop-types");
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(prop_types__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _icon_icon__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../icon/icon */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/icon/icon.js");
/* harmony import */ var _helpers_css_class_names__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../helpers/css.class.names */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/helpers/css.class.names.js");
function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function _defineProperty(e, r, t) { return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, { value: t, enumerable: !0, configurable: !0, writable: !0 }) : e[r] = t, e; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == _typeof(i) ? i : i + ""; }
function _toPrimitive(t, r) { if ("object" != _typeof(t) || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r || "default"); if ("object" != _typeof(i)) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }




var ICON_NAME_MAP = {
  info: 'about',
  error: 'notice',
  warning: 'warning',
  success: 'approved'
};
var SIZES = ['small', 'medium', 'large'];
var Alert = function Alert(_ref) {
  var type = _ref.type,
    _ref$title = _ref.title,
    title = _ref$title === void 0 ? null : _ref$title,
    _ref$subtitle = _ref.subtitle,
    subtitle = _ref$subtitle === void 0 ? null : _ref$subtitle,
    _ref$size = _ref.size,
    size = _ref$size === void 0 ? 'medium' : _ref$size,
    _ref$iconName = _ref.iconName,
    iconNameProp = _ref$iconName === void 0 ? null : _ref$iconName,
    _ref$iconPath = _ref.iconPath,
    iconPath = _ref$iconPath === void 0 ? null : _ref$iconPath,
    _ref$showSubtitleBelo = _ref.showSubtitleBelow,
    showSubtitleBelow = _ref$showSubtitleBelo === void 0 ? false : _ref$showSubtitleBelo,
    _ref$showCloseBtn = _ref.showCloseBtn,
    showCloseBtn = _ref$showCloseBtn === void 0 ? false : _ref$showCloseBtn,
    _ref$onClose = _ref.onClose,
    onClose = _ref$onClose === void 0 ? function () {} : _ref$onClose,
    _ref$extraClasses = _ref.extraClasses,
    extraClasses = _ref$extraClasses === void 0 ? '' : _ref$extraClasses,
    _ref$children = _ref.children,
    children = _ref$children === void 0 ? null : _ref$children;
  var className = (0,_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_3__.createCssClassNames)(_defineProperty(_defineProperty(_defineProperty({
    'alert ibexa-alert': true
  }, "ibexa-alert--".concat(type), true), "ibexa-alert--".concat(size), true), extraClasses, true));
  var contentClassName = (0,_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_3__.createCssClassNames)({
    'ibexa-alert__content': true,
    'ibexa-alert__content--subtitle-below': showSubtitleBelow
  });
  var iconName = undefined;
  if (!iconPath) {
    iconName = iconNameProp ? iconNameProp : ICON_NAME_MAP[type];
  }
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: className,
    role: "alert"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_icon_icon__WEBPACK_IMPORTED_MODULE_2__["default"], {
    name: iconName,
    customPath: iconPath,
    extraClasses: "ibexa-icon--small-medium ibexa-alert__icon"
  }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: contentClassName
  }, title && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "ibexa-alert__title"
  }, title), subtitle && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "ibexa-alert__subtitle"
  }, subtitle), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "ibexa-alert__extra_content"
  }, children)), showCloseBtn && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("button", {
    className: "btn ibexa-btn ibexa-btn--no-text ibexa-alert__close-btn",
    type: "button",
    onClick: onClose
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_icon_icon__WEBPACK_IMPORTED_MODULE_2__["default"], {
    name: "discard",
    extraClasses: "ibexa-icon--tiny"
  })));
};
Alert.propTypes = {
  type: prop_types__WEBPACK_IMPORTED_MODULE_1___default().oneOf(Object.values(ICON_NAME_MAP)).isRequired,
  title: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string),
  subtitle: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string),
  iconName: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string),
  iconPath: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string),
  showSubtitleBelow: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().bool),
  showCloseBtn: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().bool),
  onClose: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().func),
  extraClasses: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string),
  children: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().element),
  size: prop_types__WEBPACK_IMPORTED_MODULE_1___default().oneOf(SIZES)
};
/* harmony default export */ __webpack_exports__["default"] = (Alert);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/dropdown/dropdown.js":
/*!*********************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/dropdown/dropdown.js ***!
  \*********************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var react_dom__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! react-dom */ "react-dom");
/* harmony import */ var react_dom__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(react_dom__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! prop-types */ "prop-types");
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_2___default = /*#__PURE__*/__webpack_require__.n(prop_types__WEBPACK_IMPORTED_MODULE_2__);
/* harmony import */ var _common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../../common/helpers/css.class.names */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/helpers/css.class.names.js");
/* harmony import */ var _common_icon_icon__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ../../common/icon/icon */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/icon/icon.js");
/* harmony import */ var _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! @ibexa-admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper.js");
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






var _window = window,
  document = _window.document;
var MIN_SEARCH_ITEMS_DEFAULT = 5;
var MIN_ITEMS_LIST_HEIGHT = 150;
var ITEMS_LIST_WIDGET_MARGIN = 8;
var ITEMS_LIST_SITE_MARGIN = ITEMS_LIST_WIDGET_MARGIN + 4;
var RESTRICTED_AREA_ITEMS_CONTAINER = 90;
var Dropdown = function Dropdown(_ref) {
  var dropdownListRef = _ref.dropdownListRef,
    _ref$scrollContainerN = _ref.scrollContainerNode,
    scrollContainerNode = _ref$scrollContainerN === void 0 ? null : _ref$scrollContainerN,
    _ref$shouldCloseOutsi = _ref.shouldCloseOutsideContainer,
    shouldCloseOutsideContainer = _ref$shouldCloseOutsi === void 0 ? false : _ref$shouldCloseOutsi,
    value = _ref.value,
    options = _ref.options,
    onChange = _ref.onChange,
    _ref$small = _ref.small,
    small = _ref$small === void 0 ? false : _ref$small,
    _ref$single = _ref.single,
    single = _ref$single === void 0 ? false : _ref$single,
    _ref$disabled = _ref.disabled,
    disabled = _ref$disabled === void 0 ? false : _ref$disabled,
    _ref$placeholder = _ref.placeholder,
    placeholder = _ref$placeholder === void 0 ? null : _ref$placeholder,
    _ref$extraClasses = _ref.extraClasses,
    extraClasses = _ref$extraClasses === void 0 ? '' : _ref$extraClasses,
    _ref$renderSelectedIt = _ref.renderSelectedItem,
    renderSelectedItem = _ref$renderSelectedIt === void 0 ? function (item) {
      return item === null || item === void 0 ? void 0 : item.label;
    } : _ref$renderSelectedIt,
    _ref$minSearchItems = _ref.minSearchItems,
    minSearchItems = _ref$minSearchItems === void 0 ? MIN_SEARCH_ITEMS_DEFAULT : _ref$minSearchItems;
  var Translator = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_5__.getTranslator)();
  var containerRef = (0,react__WEBPACK_IMPORTED_MODULE_0__.useRef)();
  var containerItemsRef = (0,react__WEBPACK_IMPORTED_MODULE_0__.useRef)();
  var selectionInfoRef = (0,react__WEBPACK_IMPORTED_MODULE_0__.useRef)();
  var _useState = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(false),
    _useState2 = _slicedToArray(_useState, 2),
    isExpanded = _useState2[0],
    setIsExpanded = _useState2[1];
  var _useState3 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(''),
    _useState4 = _slicedToArray(_useState3, 2),
    filterText = _useState4[0],
    setFilterText = _useState4[1];
  var _useState5 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)({}),
    _useState6 = _slicedToArray(_useState5, 2),
    itemsListStyles = _useState6[0],
    setItemsListStyles = _useState6[1];
  var _useState7 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(0),
    _useState8 = _slicedToArray(_useState7, 2),
    overflowItemsCount = _useState8[0],
    setOverflowItemsCount = _useState8[1];
  var selectedItems = single ? [options.find(function (option) {
    return option.value === value;
  })] : value.map(function (singleValue) {
    return options.find(function (option) {
      return option.value === singleValue;
    });
  });
  var dropdownClassName = (0,_common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_3__.createCssClassNames)(_defineProperty({
    'ibexa-dropdown': true,
    'ibexa-dropdown--single': single,
    'ibexa-dropdown--multi': !single,
    'ibexa-dropdown--small': small,
    'ibexa-dropdown--disabled': disabled,
    'ibexa-dropdown--expanded': isExpanded,
    'ibexa-dropdown--overflow': overflowItemsCount > 0
  }, extraClasses, true));
  var getScrollContainer = function getScrollContainer() {
    return scrollContainerNode || document.querySelector('.ibexa-main-container__content-column');
  };
  var toggleExpanded = function toggleExpanded() {
    calculateAndSetItemsListStyles();
    setIsExpanded(function (prevState) {
      return !prevState && !disabled;
    });
  };
  var updateFilterValue = function updateFilterValue(event) {
    return setFilterText(event.target.value);
  };
  var resetInputValue = function resetInputValue() {
    return setFilterText('');
  };
  var showItem = function showItem(itemValue, searchedTerm) {
    if (searchedTerm.length < 3) {
      return true;
    }
    var itemValueLowerCase = itemValue.toLowerCase();
    var searchedTermLowerCase = searchedTerm.toLowerCase();
    return itemValueLowerCase.indexOf(searchedTermLowerCase) === 0;
  };
  var renderItem = function renderItem(item) {
    var isItemSelected = single ? item.value === value : value.includes(item.value);
    var itemClassName = (0,_common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_3__.createCssClassNames)({
      'ibexa-dropdown__item': true,
      'ibexa-dropdown__item--selected': isItemSelected,
      'ibexa-dropdown__item--hidden': !showItem(item.label, filterText)
    });
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("li", {
      className: itemClassName,
      key: item.value,
      onClick: function onClick() {
        onChange(item.value);
        if (single) {
          toggleExpanded();
        }
      }
    }, !single && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("input", {
      type: "checkbox",
      className: "ibexa-input ibexa-input--checkbox",
      checked: isItemSelected,
      onChange: function onChange() {}
    }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("span", {
      className: "ibexa-dropdown__item-label"
    }, item.label), single && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
      className: "ibexa-dropdown__item-check"
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_common_icon_icon__WEBPACK_IMPORTED_MODULE_4__["default"], {
      name: "checkmark",
      extraClasses: "ibexa-icon--tiny-small ibexa-dropdown__item-check-icon"
    })));
  };
  var calculateAndSetItemsListStyles = function calculateAndSetItemsListStyles() {
    var itemsStyles = {};
    var _containerRef$current = containerRef.current.getBoundingClientRect(),
      width = _containerRef$current.width,
      left = _containerRef$current.left,
      top = _containerRef$current.top,
      height = _containerRef$current.height,
      bottom = _containerRef$current.bottom;
    itemsStyles.width = width;
    itemsStyles.left = left;
    if (window.innerHeight - bottom > MIN_ITEMS_LIST_HEIGHT) {
      itemsStyles.top = top + height + ITEMS_LIST_WIDGET_MARGIN;
      itemsStyles.maxHeight = window.innerHeight - bottom - ITEMS_LIST_SITE_MARGIN;
    } else {
      var _headerContainer$offs;
      var headerContainer = document.querySelector('.ibexa-main-header');
      var headerHeight = (_headerContainer$offs = headerContainer === null || headerContainer === void 0 ? void 0 : headerContainer.offsetHeight) !== null && _headerContainer$offs !== void 0 ? _headerContainer$offs : 0;
      itemsStyles.top = top - ITEMS_LIST_WIDGET_MARGIN;
      itemsStyles.maxHeight = top - headerHeight - ITEMS_LIST_SITE_MARGIN;
      itemsStyles.transform = 'translateY(-100%)';
    }
    if (shouldCloseOutsideContainer) {
      var scrollContainer = getScrollContainer();
      var scrollContainerRect = scrollContainer.getBoundingClientRect();
      var scrollContainerTop = scrollContainerRect.top,
        scrollContainerBottom = scrollContainerRect.bottom;
      if (top <= scrollContainerTop || top >= scrollContainerBottom) {
        setIsExpanded(false);
        return;
      }
    }
    setItemsListStyles(itemsStyles);
  };
  var renderItemsList = function renderItemsList() {
    var searchPlaceholder = Translator.trans(/* @Desc("Search...") */'dropdown.placeholder', {}, 'ibexa_universal_discovery_widget');
    var itemsContainerClass = (0,_common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_3__.createCssClassNames)({
      'ibexa-dropdown__items': true,
      'ibexa-dropdown__items--search-hidden': options.length < minSearchItems
    });
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
      className: itemsContainerClass,
      style: itemsListStyles,
      ref: containerItemsRef
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
      className: "ibexa-input-text-wrapper ibexa-input-text-wrapper--search"
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
      className: "ibexa-input-text-wrapper__input-wrapper"
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("input", {
      type: "text",
      placeholder: searchPlaceholder,
      className: "ibexa-dropdown__items-filter ibexa-input ibexa-input--small ibexa-input--text form-control",
      onChange: updateFilterValue,
      value: filterText
    }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
      className: "ibexa-input-text-wrapper__actions"
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("button", {
      type: "button",
      className: "btn ibexa-btn ibexa-btn--ghost ibexa-btn--no-text ibexa-input-text-wrapper__action-btn ibexa-input-text-wrapper__action-btn--clear",
      tabIndex: "-1",
      onClick: resetInputValue
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_common_icon_icon__WEBPACK_IMPORTED_MODULE_4__["default"], {
      name: "discard",
      extraClasses: "ibexa-icon--tiny-small"
    })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("button", {
      type: "button",
      className: "btn ibexa-btn ibexa-btn--ghost ibexa-btn--no-text ibexa-input-text-wrapper__action-btn ibexa-input-text-wrapper__action-btn--search",
      tabIndex: "-1"
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_common_icon_icon__WEBPACK_IMPORTED_MODULE_4__["default"], {
      name: "search",
      extraClasses: "ibexa-icon--small-medium"
    }))))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("ul", {
      className: "ibexa-dropdown__items-list"
    }, options.map(renderItem)));
  };
  var renderPlaceholder = function renderPlaceholder() {
    if (!placeholder) {
      return null;
    }
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("li", {
      className: "ibexa-dropdown__selected-item ibexa-dropdown__selected-item--predefined ibexa-dropdown__selected-placeholder"
    }, placeholder);
  };
  var renderSelectedMultipleItem = function renderSelectedMultipleItem(item) {
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("li", {
      key: item.value,
      className: "ibexa-dropdown__selected-item"
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("span", {
      className: "ibexa-dropdown__selected-item-label"
    }, item.label), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("span", {
      className: "ibexa-dropdown__remove-selection",
      onClick: function onClick() {
        return onChange(item.value);
      }
    }));
  };
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(function () {
    if (!isExpanded) {
      return;
    }
    var onInteractionOutside = function onInteractionOutside(event) {
      var _containerItemsRef$cu;
      if (containerRef.current.contains(event.target) || (_containerItemsRef$cu = containerItemsRef.current) !== null && _containerItemsRef$cu !== void 0 && _containerItemsRef$cu.contains(event.target)) {
        return;
      }
      setIsExpanded(false);
    };
    document.body.addEventListener('click', onInteractionOutside, false);
    var scrollContainer = getScrollContainer();
    scrollContainer.addEventListener('scroll', calculateAndSetItemsListStyles, false);
    return function () {
      document.body.removeEventListener('click', onInteractionOutside);
      scrollContainer.removeEventListener('scroll', calculateAndSetItemsListStyles);
      setItemsListStyles({});
    };
  }, [isExpanded]);
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useLayoutEffect)(function () {
    if (single || !selectionInfoRef.current) {
      return;
    }
    var itemsWidth = 0;
    var numberOfOverflowItems = 0;
    var selectedItemsNodes = selectionInfoRef.current.querySelectorAll('.ibexa-dropdown__selected-item');
    var selectedItemsOverflow = selectionInfoRef.current.querySelector('.ibexa-dropdown__selected-overflow-number');
    var dropdownItemsContainerWidth = selectionInfoRef.current.offsetWidth - RESTRICTED_AREA_ITEMS_CONTAINER;
    if (selectedItemsOverflow) {
      selectedItemsNodes.forEach(function (item) {
        item.hidden = false;
      });
      selectedItemsNodes.forEach(function (item, index) {
        var isOverflowNumber = item.classList.contains('ibexa-dropdown__selected-overflow-number');
        itemsWidth += item.offsetWidth;
        if (!isOverflowNumber && index !== 0 && itemsWidth > dropdownItemsContainerWidth) {
          var isPlaceholder = item.classList.contains('ibexa-dropdown__selected-placeholder');
          item.hidden = true;
          if (!isPlaceholder) {
            numberOfOverflowItems++;
          }
        }
      });
      selectedItemsOverflow.hidden = !numberOfOverflowItems;
      if (numberOfOverflowItems !== overflowItemsCount) {
        setOverflowItemsCount(numberOfOverflowItems);
      }
    }
  }, [value]);
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(function () {
    if (single) {
      setIsExpanded(false);
    }
  }, [value]);
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement((react__WEBPACK_IMPORTED_MODULE_0___default().Fragment), null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: dropdownClassName,
    ref: containerRef,
    onClick: toggleExpanded
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "ibexa-dropdown__wrapper"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("ul", {
    className: "ibexa-dropdown__selection-info",
    ref: selectionInfoRef
  }, selectedItems.length === 0 && renderPlaceholder(), single && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("li", {
    className: "ibexa-dropdown__selected-item"
  }, renderSelectedItem(selectedItems[0])), !single && selectedItems.map(function (singleValue) {
    return renderSelectedMultipleItem(singleValue);
  }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("li", {
    className: "ibexa-dropdown__selected-item ibexa-dropdown__selected-item--predefined ibexa-dropdown__selected-overflow-number",
    hidden: overflowItemsCount === 0
  }, overflowItemsCount)))), isExpanded && /*#__PURE__*/react_dom__WEBPACK_IMPORTED_MODULE_1___default().createPortal(renderItemsList(), dropdownListRef.current));
};
Dropdown.propTypes = {
  dropdownListRef: (prop_types__WEBPACK_IMPORTED_MODULE_2___default().object).isRequired,
  value: prop_types__WEBPACK_IMPORTED_MODULE_2___default().oneOfType([(prop_types__WEBPACK_IMPORTED_MODULE_2___default().string), (prop_types__WEBPACK_IMPORTED_MODULE_2___default().array)]).isRequired,
  options: (prop_types__WEBPACK_IMPORTED_MODULE_2___default().array).isRequired,
  onChange: (prop_types__WEBPACK_IMPORTED_MODULE_2___default().func).isRequired,
  small: (prop_types__WEBPACK_IMPORTED_MODULE_2___default().bool),
  single: (prop_types__WEBPACK_IMPORTED_MODULE_2___default().bool),
  disabled: (prop_types__WEBPACK_IMPORTED_MODULE_2___default().bool),
  placeholder: (prop_types__WEBPACK_IMPORTED_MODULE_2___default().string),
  extraClasses: (prop_types__WEBPACK_IMPORTED_MODULE_2___default().string),
  renderSelectedItem: (prop_types__WEBPACK_IMPORTED_MODULE_2___default().func),
  minSearchItems: (prop_types__WEBPACK_IMPORTED_MODULE_2___default().number),
  scrollContainerNode: (prop_types__WEBPACK_IMPORTED_MODULE_2___default().node),
  shouldCloseOutsideContainer: (prop_types__WEBPACK_IMPORTED_MODULE_2___default().bool)
};
/* harmony default export */ __webpack_exports__["default"] = (Dropdown);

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

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/helpers/request.helper.js":
/*!**************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/helpers/request.helper.js ***!
  \**************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   getBasicRequestInit: function() { return /* binding */ getBasicRequestInit; },
/* harmony export */   handleRequestError: function() { return /* binding */ handleRequestError; },
/* harmony export */   handleRequestResponse: function() { return /* binding */ handleRequestResponse; },
/* harmony export */   handleRequestResponseStatus: function() { return /* binding */ handleRequestResponseStatus; }
/* harmony export */ });
/**
 * Returns basic RequestInit object for Request
 *
 * @function getBasicRequestInit
 * @param {Object} restInfo REST config hash containing: token and siteaccess properties
 * @returns {RequestInit}
 */
var getBasicRequestInit = function getBasicRequestInit(_ref) {
  var token = _ref.token,
    siteaccess = _ref.siteaccess;
  return {
    headers: {
      'X-Siteaccess': siteaccess,
      'X-CSRF-Token': token
    },
    mode: 'same-origin',
    credentials: 'same-origin'
  };
};

/**
 * Handles request error
 *
 * @function handleRequestResponse
 * @param {Response} response
 * @returns {Response}
 */
var handleRequestError = function handleRequestError(response) {
  if (!response.ok) {
    throw Error(response.statusText);
  }
  return response;
};

/**
 * Handles request response
 *
 * @function handleRequestResponse
 * @param {Response} response
 * @returns {Error|Promise}
 */
var handleRequestResponse = function handleRequestResponse(response) {
  return handleRequestError(response).json();
};

/**
 * Handles request response; returns status if response is OK
 *
 * @function handleRequestResponseStatus
 * @param {Response} response
 * @returns {number}
 */
var handleRequestResponseStatus = function handleRequestResponseStatus(response) {
  return handleRequestError(response).status;
};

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

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/services/notification.service.js":
/*!*********************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/services/notification.service.js ***!
  \*********************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   NOTIFICATION_ERROR_LABEL: function() { return /* binding */ NOTIFICATION_ERROR_LABEL; },
/* harmony export */   NOTIFICATION_INFO_LABEL: function() { return /* binding */ NOTIFICATION_INFO_LABEL; },
/* harmony export */   NOTIFICATION_SUCCESS_LABEL: function() { return /* binding */ NOTIFICATION_SUCCESS_LABEL; },
/* harmony export */   NOTIFICATION_WARNING_LABEL: function() { return /* binding */ NOTIFICATION_WARNING_LABEL; },
/* harmony export */   showErrorNotification: function() { return /* binding */ showErrorNotification; },
/* harmony export */   showInfoNotification: function() { return /* binding */ showInfoNotification; },
/* harmony export */   showNotification: function() { return /* binding */ showNotification; },
/* harmony export */   showSuccessNotification: function() { return /* binding */ showSuccessNotification; },
/* harmony export */   showWarningNotification: function() { return /* binding */ showWarningNotification; }
/* harmony export */ });
var NOTIFICATION_INFO_LABEL = 'info';
var NOTIFICATION_SUCCESS_LABEL = 'success';
var NOTIFICATION_WARNING_LABEL = 'warning';
var NOTIFICATION_ERROR_LABEL = 'error';

/**
 * Dispatches notification event
 *
 * @method showNotification
 * @param {{message: string, label: string}} detail
 */
var showNotification = function showNotification(detail) {
  var event = new CustomEvent('ibexa-notify', {
    detail: detail
  });
  document.body.dispatchEvent(event);
};

/**
 * Dispatches info notification event
 *
 * @method showInfoNotification
 * @param {String} message
 */
var showInfoNotification = function showInfoNotification(message) {
  showNotification({
    message: message,
    label: NOTIFICATION_INFO_LABEL
  });
};

/**
 * Dispatches success notification event
 *
 * @method showSuccessNotification
 * @param {String} message
 */
var showSuccessNotification = function showSuccessNotification(message) {
  showNotification({
    message: message,
    label: NOTIFICATION_SUCCESS_LABEL
  });
};

/**
 * Dispatches warning notification event
 *
 * @method showWarningNotification
 * @param {String} message
 */
var showWarningNotification = function showWarningNotification(message) {
  showNotification({
    message: message,
    label: NOTIFICATION_WARNING_LABEL
  });
};

/**
 * Dispatches error notification event
 *
 * @method showErrorNotification
 * @param {(string|Error)} error
 */
var showErrorNotification = function showErrorNotification(error) {
  var isErrorObj = error instanceof Error;
  var message = isErrorObj ? error.message : error;
  showNotification({
    message: message,
    label: NOTIFICATION_ERROR_LABEL
  });
};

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

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/spinner/spinner.js":
/*!*******************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/spinner/spinner.js ***!
  \*******************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   COLOR_VARIANTS: function() { return /* binding */ COLOR_VARIANTS; },
/* harmony export */   SIZES: function() { return /* binding */ SIZES; }
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! prop-types */ "prop-types");
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(prop_types__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _ibexa_admin_ui_src_bundle_ui_dev_src_modules_common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @ibexa-admin-ui/src/bundle/ui-dev/src/modules/common/helpers/css.class.names */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/helpers/css.class.names.js");
function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function _defineProperty(e, r, t) { return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, { value: t, enumerable: !0, configurable: !0, writable: !0 }) : e[r] = t, e; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == _typeof(i) ? i : i + ""; }
function _toPrimitive(t, r) { if ("object" != _typeof(t) || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r || "default"); if ("object" != _typeof(i)) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }



var SIZES = {
  SMALL: 'small',
  MEDIUM: 'medium',
  LARGE: 'large'
};
var COLOR_VARIANTS = {
  PRIMARY: 'primary',
  LIGHT: 'light'
};
var Spinner = function Spinner(_ref) {
  var _ref$size = _ref.size,
    size = _ref$size === void 0 ? SIZES.MEDIUM : _ref$size,
    _ref$colorVariant = _ref.colorVariant,
    colorVariant = _ref$colorVariant === void 0 ? COLOR_VARIANTS.PRIMARY : _ref$colorVariant;
  var className = (0,_ibexa_admin_ui_src_bundle_ui_dev_src_modules_common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_2__.createCssClassNames)(_defineProperty(_defineProperty({
    'c-spinner': true
  }, "c-spinner--".concat(size), true), "c-spinner--".concat(colorVariant), true));
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: className
  });
};
Spinner.propTypes = {
  size: prop_types__WEBPACK_IMPORTED_MODULE_1___default().oneOf(Object.values(SIZES)),
  colorVariant: prop_types__WEBPACK_IMPORTED_MODULE_1___default().oneOf(Object.values(COLOR_VARIANTS))
};
/* harmony default export */ __webpack_exports__["default"] = (Spinner);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/table/empty.table.body.row.js":
/*!******************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/table/empty.table.body.row.js ***!
  \******************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! prop-types */ "prop-types");
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(prop_types__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../../../../../Resources/public/js/scripts/helpers/context.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper.js");
/* harmony import */ var _table_body_row__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./table.body.row */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/table/table.body.row.js");




var EmptyTableBodyRow = function EmptyTableBodyRow(_ref) {
  var _ref$extraClasses = _ref.extraClasses,
    extraClasses = _ref$extraClasses === void 0 ? '' : _ref$extraClasses,
    _ref$infoText = _ref.infoText,
    customInfoText = _ref$infoText === void 0 ? null : _ref$infoText,
    _ref$actionText = _ref.actionText,
    actionText = _ref$actionText === void 0 ? null : _ref$actionText,
    _ref$extraActions = _ref.extraActions,
    extraActions = _ref$extraActions === void 0 ? null : _ref$extraActions,
    _ref$emptyTableImageS = _ref.emptyTableImageSrc,
    customEmptyTableImageSrc = _ref$emptyTableImageS === void 0 ? null : _ref$emptyTableImageS,
    _ref$colspan = _ref.colspan,
    colspan = _ref$colspan === void 0 ? 9999 : _ref$colspan;
  var Translator = (0,_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_2__.getTranslator)();
  var defaultEmptyTableInfoText = Translator.trans(/* @Desc("Table is empty") */'table.empty_table_body_row.info_text.default', {}, 'ibexa_universal_discovery_widget');
  var infoText = customInfoText !== null && customInfoText !== void 0 ? customInfoText : defaultEmptyTableInfoText;
  var emptyTableImageSrc = customEmptyTableImageSrc !== null && customEmptyTableImageSrc !== void 0 ? customEmptyTableImageSrc : '/bundles/ibexaadminui/img/ibexa-empty-table.svg';
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_table_body_row__WEBPACK_IMPORTED_MODULE_3__["default"], {
    extraClasses: extraClasses
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("td", {
    className: "ibexa-table__empty-table-cell",
    colSpan: colspan
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("img", {
    className: "ibexa-table__empty-table-image",
    src: emptyTableImageSrc,
    alt: infoText
  }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "ibexa-table__empty-table-text"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "ibexa-table__empty-table-info-text"
  }, infoText), actionText && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "ibexa-table__empty-table-action-text"
  }, actionText), extraActions)));
};
EmptyTableBodyRow.propTypes = {
  extraClasses: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string),
  infoText: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string),
  actionText: prop_types__WEBPACK_IMPORTED_MODULE_1___default().oneOfType([(prop_types__WEBPACK_IMPORTED_MODULE_1___default().string), (prop_types__WEBPACK_IMPORTED_MODULE_1___default().node)]),
  extraActions: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().element),
  emptyTableImageSrc: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string),
  colspan: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().number)
};
/* harmony default export */ __webpack_exports__["default"] = (EmptyTableBodyRow);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/table/table.body.row.js":
/*!************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/table/table.body.row.js ***!
  \************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! prop-types */ "prop-types");
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(prop_types__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _helpers_css_class_names__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../helpers/css.class.names */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/helpers/css.class.names.js");
function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function _defineProperty(e, r, t) { return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, { value: t, enumerable: !0, configurable: !0, writable: !0 }) : e[r] = t, e; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == _typeof(i) ? i : i + ""; }
function _toPrimitive(t, r) { if ("object" != _typeof(t) || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r || "default"); if ("object" != _typeof(i)) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }



var TableBodyRow = function TableBodyRow(_ref) {
  var _ref$extraClasses = _ref.extraClasses,
    extraClasses = _ref$extraClasses === void 0 ? '' : _ref$extraClasses,
    _ref$children = _ref.children,
    children = _ref$children === void 0 ? null : _ref$children,
    _ref$isSelectable = _ref.isSelectable,
    isSelectable = _ref$isSelectable === void 0 ? false : _ref$isSelectable,
    _ref$isNotSelectable = _ref.isNotSelectable,
    isNotSelectable = _ref$isNotSelectable === void 0 ? false : _ref$isNotSelectable,
    _ref$onClick = _ref.onClick,
    onClick = _ref$onClick === void 0 ? function () {} : _ref$onClick;
  var className = (0,_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_2__.createCssClassNames)(_defineProperty({
    'ibexa-table__row': true,
    'ibexa-table__row--selectable': isSelectable,
    'ibexa-table__row--not-selectable': isNotSelectable
  }, extraClasses, true));
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("tr", {
    className: className,
    onClick: onClick
  }, children);
};
TableBodyRow.propTypes = {
  extraClasses: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string),
  children: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().element),
  isSelectable: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().bool),
  isNotSelectable: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().bool),
  onClick: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().func)
};
/* harmony default export */ __webpack_exports__["default"] = (TableBodyRow);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/tag/tag.js":
/*!***********************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/tag/tag.js ***!
  \***********************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! prop-types */ "prop-types");
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(prop_types__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _icon_icon__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../icon/icon */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/icon/icon.js");
/* harmony import */ var _helpers_css_class_names__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../helpers/css.class.names */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/helpers/css.class.names.js");
function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function _defineProperty(e, r, t) { return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, { value: t, enumerable: !0, configurable: !0, writable: !0 }) : e[r] = t, e; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == _typeof(i) ? i : i + ""; }
function _toPrimitive(t, r) { if ("object" != _typeof(t) || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r || "default"); if ("object" != _typeof(i)) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }




var Tag = function Tag(_ref) {
  var content = _ref.content,
    _ref$onRemove = _ref.onRemove,
    onRemove = _ref$onRemove === void 0 ? function () {} : _ref$onRemove,
    _ref$isDeletable = _ref.isDeletable,
    isDeletable = _ref$isDeletable === void 0 ? true : _ref$isDeletable,
    _ref$extraClasses = _ref.extraClasses,
    extraClasses = _ref$extraClasses === void 0 ? '' : _ref$extraClasses;
  var className = (0,_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_3__.createCssClassNames)(_defineProperty({
    'ibexa-tag': true,
    'ibexa-tag--deletable': isDeletable
  }, extraClasses, true));
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: className
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "ibexa-tag__content"
  }, content), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("button", {
    type: "button",
    className: "ibexa-tag__remove-btn",
    onClick: onRemove
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_icon_icon__WEBPACK_IMPORTED_MODULE_2__["default"], {
    name: "circle-close",
    extraClasses: "ibexa-icon--small-medium"
  })));
};
Tag.propTypes = {
  content: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string).isRequired,
  onRemove: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().func),
  isDeletable: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().bool),
  extraClasses: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string)
};
/* harmony default export */ __webpack_exports__["default"] = (Tag);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/content-tree/components/content-tree/content.tree.js":
/*!**********************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/content-tree/components/content-tree/content.tree.js ***!
  \**********************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": function() { return /* binding */ ContentTree; }
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! prop-types */ "prop-types");
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(prop_types__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _list_list_component__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../list/list.component */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/content-tree/components/list/list.component.js");
/* harmony import */ var _header_header__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../header/header */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/content-tree/components/header/header.js");
/* harmony import */ var _common_icon_icon__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ../../../common/icon/icon */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/icon/icon.js");
function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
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
  Translator = _window.Translator;
var CLASS_IS_TREE_RESIZING = 'ibexa-is-tree-resizing';
var MIN_CONTAINER_WIDTH = 200;
var COLLAPSED_WIDTH = 66;
var EXPANDED_WIDTH = 320;
var DEFAULT_CONTAINER_WIDTH = 300;
var ContentTree = /*#__PURE__*/function (_Component) {
  function ContentTree(props) {
    var _this;
    _classCallCheck(this, ContentTree);
    _this = _callSuper(this, ContentTree, [props]);
    _this.changeContainerWidth = _this.changeContainerWidth.bind(_this);
    _this.toggleCollapseTree = _this.toggleCollapseTree.bind(_this);
    _this.addWidthChangeListener = _this.addWidthChangeListener.bind(_this);
    _this.handleResizeEnd = _this.handleResizeEnd.bind(_this);
    _this.checkIsTreeCollapsed = _this.checkIsTreeCollapsed.bind(_this);
    _this._refTreeContainer = /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createRef();
    _this._refPopupContainer = /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createRef();
    _this.scrollTimeout = null;
    _this.scrollPositionRestored = false;
    _this.state = {
      resizeStartPositionX: 0,
      containerWidth: _this.getConfig('width') || DEFAULT_CONTAINER_WIDTH,
      resizedContainerWidth: 0,
      isResizing: false
    };
    return _this;
  }
  _inherits(ContentTree, _Component);
  return _createClass(ContentTree, [{
    key: "componentWillUnmount",
    value: function componentWillUnmount() {
      this.clearDocumentResizingListeners();
    }
  }, {
    key: "componentDidMount",
    value: function componentDidMount() {
      var _this2 = this;
      this.containerScrollRef.addEventListener('scroll', function (event) {
        window.clearTimeout(_this2.scrollTimeout);
        _this2.scrollTimeout = window.setTimeout(function (scrollTop) {
          _this2.saveConfig('scrollTop', scrollTop);
        }, 50, event.currentTarget.scrollTop);
      });
      document.body.dispatchEvent(new CustomEvent('ibexa-tb-rendered', {
        detail: {
          id: 'ibexa-content-tree'
        }
      }));
    }
  }, {
    key: "componentDidUpdate",
    value: function componentDidUpdate(prevState) {
      if (this.state.containerWidth !== prevState.containerWidth) {
        this.saveConfig('width', this.state.containerWidth);
        document.body.dispatchEvent(new CustomEvent('ibexa-content-tree-resized'));
      }
      if (this.props.items && this.props.items.length && !this.scrollPositionRestored) {
        this.scrollPositionRestored = true;
        this.containerScrollRef.scrollTo(0, this.getConfig('scrollTop'));
      }
    }
  }, {
    key: "saveConfig",
    value: function saveConfig(id, value) {
      var userId = this.props.userId;
      var data = JSON.parse(window.localStorage.getItem('ibexa-content-tree-state') || '{}');
      if (!data[userId]) {
        data[userId] = {};
      }
      data[userId][id] = value;
      window.localStorage.setItem('ibexa-content-tree-state', JSON.stringify(data));
    }
  }, {
    key: "getConfig",
    value: function getConfig(id) {
      var _data$userId;
      var userId = this.props.userId;
      var data = JSON.parse(window.localStorage.getItem('ibexa-content-tree-state') || '{}');
      return (_data$userId = data[userId]) === null || _data$userId === void 0 ? void 0 : _data$userId[id];
    }
  }, {
    key: "changeContainerWidth",
    value: function changeContainerWidth(_ref) {
      var clientX = _ref.clientX;
      var currentPositionX = clientX;
      this.setState(function (state) {
        return {
          resizedContainerWidth: state.containerWidth + (currentPositionX - state.resizeStartPositionX)
        };
      }, function () {
        document.body.dispatchEvent(new CustomEvent('ibexa-content-resized'));
      });
    }
  }, {
    key: "toggleCollapseTree",
    value: function toggleCollapseTree() {
      var width = this.checkIsTreeCollapsed() ? EXPANDED_WIDTH : COLLAPSED_WIDTH;
      this.setState(function () {
        return {
          resizedContainerWidth: width,
          containerWidth: width
        };
      }, function () {
        document.body.dispatchEvent(new CustomEvent('ibexa-content-resized'));
      });
    }
  }, {
    key: "addWidthChangeListener",
    value: function addWidthChangeListener(_ref2) {
      var nativeEvent = _ref2.nativeEvent;
      var resizeStartPositionX = nativeEvent.clientX;
      var containerWidth = this._refTreeContainer.current.getBoundingClientRect().width;
      window.document.addEventListener('mousemove', this.changeContainerWidth, false);
      window.document.addEventListener('mouseup', this.handleResizeEnd, false);
      window.document.body.classList.add(CLASS_IS_TREE_RESIZING);
      this.setState(function () {
        return {
          resizeStartPositionX: resizeStartPositionX,
          containerWidth: containerWidth,
          resizedContainerWidth: containerWidth,
          isResizing: true
        };
      });
    }
  }, {
    key: "handleResizeEnd",
    value: function handleResizeEnd() {
      this.clearDocumentResizingListeners();
      this.setState(function (state) {
        return {
          resizeStartPositionX: 0,
          containerWidth: state.resizedContainerWidth,
          isResizing: false
        };
      }, function () {
        document.body.dispatchEvent(new CustomEvent('ibexa-content-resized'));
      });
    }
  }, {
    key: "clearDocumentResizingListeners",
    value: function clearDocumentResizingListeners() {
      window.document.removeEventListener('mousemove', this.changeContainerWidth);
      window.document.removeEventListener('mouseup', this.handleResizeEnd);
      window.document.body.classList.remove(CLASS_IS_TREE_RESIZING);
    }
  }, {
    key: "getCollapseAllBtn",
    value: function getCollapseAllBtn() {
      var _this3 = this;
      var CollapseAction = function CollapseAction() {
        var collapseAllLabel = Translator.trans(/* @Desc("Collapse all") */'collapse_all', {}, 'ibexa_content_tree');
        return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
          onClick: _this3.props.onCollapseAllItems
        }, collapseAllLabel);
      };
      return CollapseAction;
    }
  }, {
    key: "renderHeader",
    value: function renderHeader() {
      var actions = [{
        id: 'collapse-all',
        priority: 0,
        component: this.getCollapseAllBtn()
      }];
      return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_header_header__WEBPACK_IMPORTED_MODULE_3__["default"], {
        toggleCollapseTree: this.toggleCollapseTree,
        isCollapsed: this.checkIsTreeCollapsed(),
        popupRef: this._refPopupContainer,
        actions: actions
      });
    }
  }, {
    key: "renderList",
    value: function renderList() {
      var _this4 = this;
      var _this$props = this.props,
        items = _this$props.items,
        loadMoreSubitems = _this$props.loadMoreSubitems,
        currentLocationId = _this$props.currentLocationId,
        onClickItem = _this$props.onClickItem,
        subitemsLoadLimit = _this$props.subitemsLoadLimit,
        subitemsLimit = _this$props.subitemsLimit,
        treeMaxDepth = _this$props.treeMaxDepth,
        afterItemToggle = _this$props.afterItemToggle;
      var attrs = {
        items: items,
        path: '',
        loadMoreSubitems: loadMoreSubitems,
        currentLocationId: currentLocationId,
        subitemsLimit: subitemsLimit,
        subitemsLoadLimit: subitemsLoadLimit,
        treeMaxDepth: treeMaxDepth,
        afterItemToggle: afterItemToggle,
        isRoot: true,
        onClickItem: onClickItem
      };
      return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
        className: "m-tree__scrollable-wrapper",
        ref: function ref(_ref3) {
          return _this4.containerScrollRef = _ref3;
        }
      }, this.checkIsTreeCollapsed() || !items || !items.length ? null : /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_list_list_component__WEBPACK_IMPORTED_MODULE_2__["default"], attrs));
    }
  }, {
    key: "renderLoadingSpinner",
    value: function renderLoadingSpinner() {
      var items = this.props.items;
      if (this.checkIsTreeCollapsed() || items && items.length) {
        return;
      }
      return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
        className: "m-tree__loading-spinner"
      }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_common_icon_icon__WEBPACK_IMPORTED_MODULE_4__["default"], {
        name: "spinner",
        extraClasses: "ibexa-icon--medium ibexa-spin"
      }));
    }
  }, {
    key: "checkIsTreeCollapsed",
    value: function checkIsTreeCollapsed() {
      var width = this.state.resizedContainerWidth || this.state.containerWidth;
      return width <= MIN_CONTAINER_WIDTH;
    }
  }, {
    key: "render",
    value: function render() {
      var resizable = this.props.resizable;
      var _this$state = this.state,
        isResizing = _this$state.isResizing,
        containerWidth = _this$state.containerWidth,
        resizedContainerWidth = _this$state.resizedContainerWidth;
      var width = isResizing ? resizedContainerWidth : containerWidth;
      var containerAttrs = {
        className: 'm-tree',
        ref: this._refTreeContainer
      };
      if (width && resizable) {
        containerAttrs.style = {
          width: "".concat(width, "px")
        };
      }
      return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement((react__WEBPACK_IMPORTED_MODULE_0___default().Fragment), null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", containerAttrs, this.renderHeader(), this.renderList(), this.renderLoadingSpinner(), resizable && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
        className: "m-tree__resize-handler",
        onMouseDown: this.addWidthChangeListener
      })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
        ref: this._refPopupContainer
      }));
    }
  }]);
}(react__WEBPACK_IMPORTED_MODULE_0__.Component);

ContentTree.propTypes = {
  items: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().array).isRequired,
  loadMoreSubitems: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().func).isRequired,
  currentLocationId: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().number).isRequired,
  subitemsLimit: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().number).isRequired,
  subitemsLoadLimit: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().number),
  treeMaxDepth: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().number).isRequired,
  afterItemToggle: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().func).isRequired,
  onCollapseAllItems: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().func).isRequired,
  onClickItem: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().func),
  userId: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().number).isRequired,
  resizable: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().bool).isRequired
};
ContentTree.defaultProps = {
  subitemsLoadLimit: null,
  onClickItem: function onClickItem() {}
};

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/content-tree/components/header/header.js":
/*!**********************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/content-tree/components/header/header.js ***!
  \**********************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! prop-types */ "prop-types");
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(prop_types__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../../../common/helpers/css.class.names */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/helpers/css.class.names.js");
/* harmony import */ var _common_icon_icon__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../../../common/icon/icon */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/icon/icon.js");
/* harmony import */ var _popup_actions_popup_actions__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ../popup-actions/popup.actions */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/content-tree/components/popup-actions/popup.actions.js");
/* harmony import */ var _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! @ibexa-admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper.js");






var Header = function Header(_ref) {
  var isCollapsed = _ref.isCollapsed,
    toggleCollapseTree = _ref.toggleCollapseTree,
    actions = _ref.actions,
    popupRef = _ref.popupRef;
  var Translator = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_5__.getTranslator)();
  var headerTitle = Translator.trans(/* @Desc("Content tree") */'content_tree.header', {}, 'ibexa_content_tree');
  var renderCollapseButton = function renderCollapseButton() {
    var iconName = isCollapsed ? 'caret-next' : 'caret-back';
    var caretIconClass = (0,_common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_2__.createCssClassNames)({
      'ibexa-icon--tiny': isCollapsed,
      'ibexa-icon--small-medium': !isCollapsed
    });
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("button", {
      type: "button",
      className: "ibexa-btn btn ibexa-btn--no-text ibexa-btn--tertiary c-header__toggle-btn",
      onClick: toggleCollapseTree
    }, isCollapsed && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_common_icon_icon__WEBPACK_IMPORTED_MODULE_3__["default"], {
      name: "content-tree",
      extraClasses: "ibexa-icon--small-medium"
    }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_common_icon_icon__WEBPACK_IMPORTED_MODULE_3__["default"], {
      name: iconName,
      extraClasses: caretIconClass
    }));
  };
  if (isCollapsed) {
    return renderCollapseButton();
  }
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "c-header"
  }, renderCollapseButton(), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "c-header__name"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_common_icon_icon__WEBPACK_IMPORTED_MODULE_3__["default"], {
    name: "content-tree",
    extraClasses: "ibexa-icon--small-medium"
  }), headerTitle), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "c-header__options"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_popup_actions_popup_actions__WEBPACK_IMPORTED_MODULE_4__["default"], {
    listRef: popupRef,
    options: actions
  })));
};
Header.propTypes = {
  isCollapsed: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().bool).isRequired,
  toggleCollapseTree: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().func).isRequired,
  actions: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().array).isRequired,
  popupRef: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().object).isRequired
};
/* harmony default export */ __webpack_exports__["default"] = (Header);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/content-tree/components/list-item/list.item.component.js":
/*!**************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/content-tree/components/list-item/list.item.component.js ***!
  \**************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! prop-types */ "prop-types");
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(prop_types__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _common_icon_icon__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../../../common/icon/icon */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/icon/icon.js");
/* harmony import */ var _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_notification_helper__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! @ibexa-admin-ui/src/bundle/Resources/public/js/scripts/helpers/notification.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/notification.helper.js");
/* harmony import */ var _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_content_type_helper__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! @ibexa-admin-ui/src/bundle/Resources/public/js/scripts/helpers/content.type.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/content.type.helper.js");
/* harmony import */ var _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! @ibexa-admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper.js");
function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
var _window$ibexa;
function _readOnlyError(r) { throw new TypeError('"' + r + '" is read-only'); }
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






var ListItem = /*#__PURE__*/function (_Component) {
  function ListItem(props) {
    var _this;
    _classCallCheck(this, ListItem);
    _this = _callSuper(this, ListItem, [props]);
    _this.toggleExpandedState = _this.toggleExpandedState.bind(_this);
    _this.cancelLoadingState = _this.cancelLoadingState.bind(_this);
    _this.loadMoreSubitems = _this.loadMoreSubitems.bind(_this);
    _this.handleAfterExpandedStateChange = _this.handleAfterExpandedStateChange.bind(_this);
    _this.adminUiConfig = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_5__.getAdminUiConfig)();
    _this.secondaryItemActions = _this.getSecondaryItemActions();
    _this.sortedActions = _this.getSortedActions();
    _this.state = {
      isExpanded: !!props.subitems.length,
      isLoading: false
    };
    return _this;
  }
  _inherits(ListItem, _Component);
  return _createClass(ListItem, [{
    key: "getSecondaryItemActions",
    value: function getSecondaryItemActions() {
      var secondaryItemActions = this.adminUiConfig.contentTreeWidget.secondaryItemActions;
      if (!secondaryItemActions) {
        return [];
      }
      return _toConsumableArray(secondaryItemActions).sort(function (prefixActionA, prefixActionB) {
        return prefixActionB.priority - prefixActionA.priority;
      });
    }
  }, {
    key: "getSortedActions",
    value: function getSortedActions() {
      var itemActions = this.adminUiConfig.contentTreeWidget.itemActions;
      var actions = itemActions ? _toConsumableArray(itemActions) : [];
      return actions.sort(function (actionA, actionB) {
        return actionB.priority - actionA.priority;
      });
    }
  }, {
    key: "cancelLoadingState",
    value: function cancelLoadingState() {
      this.setState(function () {
        return {
          isLoading: false
        };
      });
    }
  }, {
    key: "toggleExpandedState",
    value: function toggleExpandedState() {
      var _this2 = this;
      var Translator = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_5__.getTranslator)();
      var _this$props = this.props,
        currentPath = _this$props.path,
        treeMaxDepth = _this$props.treeMaxDepth;
      var currentDepth = currentPath.split(',').length - 1;
      if (currentDepth >= treeMaxDepth) {
        var notificationMessage = Translator.trans(/* @Desc("Cannot load sub-items for this Location because you reached max tree depth.") */'expand_item.limit.message', {}, 'ibexa_content_tree');
        (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_notification_helper__WEBPACK_IMPORTED_MODULE_3__.showWarningNotification)(notificationMessage);
        return;
      }
      this.setState(function (state) {
        return {
          isExpanded: !state.isExpanded
        };
      }, function () {
        var _this2$props = _this2.props,
          afterItemToggle = _this2$props.afterItemToggle,
          path = _this2$props.path;
        afterItemToggle(path, _this2.state.isExpanded);
        _this2.handleAfterExpandedStateChange();
      });
    }
  }, {
    key: "handleAfterExpandedStateChange",
    value: function handleAfterExpandedStateChange() {
      var loadInitialItems = this.state.isExpanded && !this.props.subitems.length;
      if (loadInitialItems) {
        this.loadMoreSubitems();
      }
    }
  }, {
    key: "loadMoreSubitems",
    value: function loadMoreSubitems() {
      var _this3 = this;
      var _this$props2 = this.props,
        subitems = _this$props2.subitems,
        subitemsLimit = _this$props2.subitemsLimit;
      var subitemsLimitReached = subitems.length >= subitemsLimit;
      if (this.state.isLoading || subitemsLimitReached) {
        return;
      }
      var _this$props3 = this.props,
        path = _this$props3.path,
        locationId = _this$props3.locationId,
        subitemsLoadLimit = _this$props3.subitemsLoadLimit,
        loadMoreSubitems = _this$props3.loadMoreSubitems;
      this.setState(function () {
        return {
          isLoading: true
        };
      }, function () {
        return loadMoreSubitems({
          path: path,
          parentLocationId: locationId,
          offset: subitems.length,
          limit: subitemsLoadLimit
        }, _this3.cancelLoadingState);
      });
    }
  }, {
    key: "checkCanLoadMore",
    value: function checkCanLoadMore() {
      var _this$props4 = this.props,
        subitems = _this$props4.subitems,
        totalSubitemsCount = _this$props4.totalSubitemsCount;
      return subitems.length < totalSubitemsCount;
    }
  }, {
    key: "renderIcon",
    value: function renderIcon() {
      var _this$props5 = this.props,
        contentTypeIdentifier = _this$props5.contentTypeIdentifier,
        locationId = _this$props5.locationId;
      var iconAttrs = {
        extraClasses: 'ibexa-icon--small-medium ibexa-icon--dark'
      };
      if (!this.state.isLoading || this.props.subitems.length) {
        if (locationId === _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_5__.SYSTEM_ROOT_LOCATION_ID) {
          iconAttrs.customPath = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_content_type_helper__WEBPACK_IMPORTED_MODULE_4__.getContentTypeIconUrl)('folder');
        } else {
          iconAttrs.customPath = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_content_type_helper__WEBPACK_IMPORTED_MODULE_4__.getContentTypeIconUrl)(contentTypeIdentifier) || (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_content_type_helper__WEBPACK_IMPORTED_MODULE_4__.getContentTypeIconUrl)('file');
        }
      } else {
        iconAttrs.name = 'spinner';
        iconAttrs.extraClasses = "".concat(iconAttrs.extraClasses, " ibexa-spin");
      }
      return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("span", {
        className: "c-list-item__icon"
      }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_common_icon_icon__WEBPACK_IMPORTED_MODULE_2__["default"], iconAttrs));
    }
  }, {
    key: "renderLoadMoreBtn",
    value: function renderLoadMoreBtn() {
      var Translator = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_5__.getTranslator)();
      var _this$props6 = this.props,
        subitems = _this$props6.subitems,
        subitemsLimit = _this$props6.subitemsLimit;
      var subitemsLimitReached = subitems.length >= subitemsLimit;
      if (!this.state.isExpanded || subitemsLimitReached || !this.checkCanLoadMore() || !subitems.length) {
        return null;
      }
      var isLoading = this.state.isLoading;
      var seeMoreLabel = Translator.trans(/* @Desc("See more") */'see_more', {}, 'ibexa_content_tree');
      var loadingMoreLabel = Translator.trans(/* @Desc("Loading more...") */'loading_more', {}, 'ibexa_content_tree');
      var btnLabel = isLoading ? loadingMoreLabel : seeMoreLabel;
      var loadingSpinner = null;
      if (isLoading) {
        loadingSpinner = /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_common_icon_icon__WEBPACK_IMPORTED_MODULE_2__["default"], {
          name: "spinner",
          extraClasses: "ibexa-spin ibexa-icon--small-medium c-list-item__load-more-btn-spinner"
        });
      }
      return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("button", {
        type: "button",
        className: "c-list-item__load-more-btn",
        onClick: this.loadMoreSubitems
      }, loadingSpinner, " ", btnLabel);
    }
  }, {
    key: "renderSubitemsLimitReachedInfo",
    value: function renderSubitemsLimitReachedInfo() {
      var Translator = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_5__.getTranslator)();
      var _this$props7 = this.props,
        subitems = _this$props7.subitems,
        subitemsLimit = _this$props7.subitemsLimit;
      var subitemsLimitReached = subitems.length >= subitemsLimit;
      if (!this.state.isExpanded || !subitemsLimitReached) {
        return null;
      }
      var message = Translator.trans(/* @Desc("Loading limit reached") */'show_more.limit_reached', {}, 'ibexa_content_tree');
      return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
        className: "c-list-item__load-more-limit-info"
      }, message);
    }
  }, {
    key: "renderItemLabel",
    value: function renderItemLabel() {
      var _this4 = this;
      var _this$props8 = this.props,
        href = _this$props8.href,
        name = _this$props8.name,
        locationId = _this$props8.locationId,
        indent = _this$props8.indent,
        onClick = _this$props8.onClick,
        isInvisible = _this$props8.isInvisible;
      if (locationId === _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_5__.SYSTEM_ROOT_LOCATION_ID) {
        return null;
      }
      var togglerClassName = 'c-list-item__toggler';
      var togglerAttrs = {
        className: togglerClassName,
        onClick: this.toggleExpandedState,
        tabIndex: -1
      };
      return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
        className: "c-list-item__row",
        style: {
          '--indent': indent
        }
      }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
        className: "c-list-item__prefix-actions"
      }, this.secondaryItemActions.map(function (action) {
        var ActionComponent = action.component;
        return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
          key: action.id,
          className: "c-list-item__prefix-actions-item"
        }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(ActionComponent, _this4.props));
      })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("span", togglerAttrs), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("a", {
        className: "c-list-item__label",
        href: href,
        onClick: onClick
      }, this.renderIcon(), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("span", {
        className: "c-list-item__label-content",
        title: name
      }, name, isInvisible && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_common_icon_icon__WEBPACK_IMPORTED_MODULE_2__["default"], {
        name: "view-hide",
        extraClasses: "ibexa-icon--small-medium c-list-item__hidden-icon"
      }))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
        className: "c-list-item__actions"
      }, this.sortedActions.map(function (action) {
        var ActionComponent = action.component;
        return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
          key: action.id,
          className: "c-list-item__actions-item"
        }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(ActionComponent, _this4.props));
      })));
    }
  }, {
    key: "render",
    value: function render() {
      var _this$props9 = this.props,
        totalSubitemsCount = _this$props9.totalSubitemsCount,
        children = _this$props9.children,
        isInvisible = _this$props9.isInvisible,
        selected = _this$props9.selected;
      var itemClassName = 'c-list-item';
      var itemAttrs = {
        className: itemClassName
      };
      if (totalSubitemsCount) {
        itemAttrs.className = "".concat(itemAttrs.className, " ").concat(itemClassName, "--has-sub-items");
      }
      if (this.checkCanLoadMore()) {
        itemAttrs.className = "".concat(itemAttrs.className, " ").concat(itemClassName, "--can-load-more");
      }
      if (this.state.isExpanded) {
        itemAttrs.className = "".concat(itemAttrs.className, " ").concat(itemClassName, "--is-expanded");
      }
      if (isInvisible) {
        itemAttrs.className = "".concat(itemAttrs.className, " ").concat(itemClassName, "--is-hidden");
      }
      if (selected) {
        itemAttrs.className = "".concat(itemAttrs.className, " ").concat(itemClassName, "--is-selected");
      }
      if (this.props.isRootItem) {
        itemAttrs.className = "".concat(itemAttrs.className, " ").concat(itemClassName, "--is-root-item");
      }
      return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("li", itemAttrs, this.renderItemLabel(), children, this.renderLoadMoreBtn(), this.renderSubitemsLimitReachedInfo());
    }
  }]);
}(react__WEBPACK_IMPORTED_MODULE_0__.Component);
ListItem.propTypes = {
  path: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string).isRequired,
  href: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string).isRequired,
  contentTypeIdentifier: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string).isRequired,
  totalSubitemsCount: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().number).isRequired,
  subitems: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().array).isRequired,
  children: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().element),
  hidden: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().bool),
  isContainer: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().bool).isRequired,
  selected: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().bool).isRequired,
  locationId: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().number).isRequired,
  name: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string).isRequired,
  isInvisible: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().bool).isRequired,
  loadMoreSubitems: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().func).isRequired,
  subitemsLimit: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().number).isRequired,
  subitemsLoadLimit: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().number),
  treeMaxDepth: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().number).isRequired,
  afterItemToggle: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().func).isRequired,
  isRootItem: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().bool),
  onClick: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().func),
  indent: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().number),
  adminUiConfig: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().object)
};
ListItem.defaultProps = {
  children: null,
  hidden: false,
  isRootItem: false,
  onClick: function onClick() {},
  subitemsLoadLimit: null,
  indent: 0,
  adminUiConfig: (_window$ibexa = window.ibexa) === null || _window$ibexa === void 0 ? void 0 : _window$ibexa.adminUiConfig
};
/* harmony default export */ __webpack_exports__["default"] = (ListItem);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/content-tree/components/list/list.component.js":
/*!****************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/content-tree/components/list/list.component.js ***!
  \****************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! prop-types */ "prop-types");
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(prop_types__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _list_item_list_item_component__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../list-item/list.item.component */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/content-tree/components/list-item/list.item.component.js");
/* harmony import */ var _Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../../../../../../Resources/public/js/scripts/helpers/context.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper.js");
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
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == _typeof(i) ? i : i + ""; }
function _toPrimitive(t, r) { if ("object" != _typeof(t) || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r || "default"); if ("object" != _typeof(i)) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }




var _List = function List(_ref) {
  var items = _ref.items,
    loadMoreSubitems = _ref.loadMoreSubitems,
    currentLocationId = _ref.currentLocationId,
    path = _ref.path,
    _ref$subitemsLoadLimi = _ref.subitemsLoadLimit,
    subitemsLoadLimit = _ref$subitemsLoadLimi === void 0 ? null : _ref$subitemsLoadLimi,
    subitemsLimit = _ref.subitemsLimit,
    treeMaxDepth = _ref.treeMaxDepth,
    afterItemToggle = _ref.afterItemToggle,
    _ref$indent = _ref.indent,
    indent = _ref$indent === void 0 ? 0 : _ref$indent,
    _ref$isRoot = _ref.isRoot,
    isRoot = _ref$isRoot === void 0 ? false : _ref$isRoot,
    _ref$onClickItem = _ref.onClickItem,
    onClickItem = _ref$onClickItem === void 0 ? function () {} : _ref$onClickItem;
  var Translator = (0,_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_3__.getTranslator)();
  var Routing = (0,_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_3__.getRouting)();
  var commonAttrs = {
    loadMoreSubitems: loadMoreSubitems,
    subitemsLoadLimit: subitemsLoadLimit,
    subitemsLimit: subitemsLimit,
    treeMaxDepth: treeMaxDepth,
    afterItemToggle: afterItemToggle,
    onClickItem: onClickItem
  };
  var listAttrs = _objectSpread(_objectSpread({}, commonAttrs), {}, {
    currentLocationId: currentLocationId
  });
  var listItemAttrs = commonAttrs;
  var renderNoSubitemMessage = function renderNoSubitemMessage() {
    var _items = _slicedToArray(items, 1),
      rootLocation = _items[0];
    var isRootLoaded = rootLocation;
    var noSubitemsMessage = Translator.trans(/* @Desc("This Location has no sub-items") */'no_subitems', {}, 'ibexa_content_tree');
    if (!isRoot || !isRootLoaded || rootLocation.subitems && rootLocation.subitems.length) {
      return;
    }
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
      className: "c-list__no-items-message"
    }, noSubitemsMessage);
  };
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("ul", {
    className: "c-list"
  }, items.map(function (item) {
    var hasPreviousPath = path && path.length;
    var locationHref = Routing.generate('ibexa.content.view', {
      contentId: item.contentId,
      locationId: item.locationId
    });
    var itemPath = "".concat(hasPreviousPath ? "".concat(path, ",") : '').concat(item.locationId);
    var subitems = item.subitems;
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_list_item_list_item_component__WEBPACK_IMPORTED_MODULE_2__["default"], _extends({}, item, listItemAttrs, {
      key: item.locationId,
      selected: item.locationId === currentLocationId,
      href: locationHref,
      isRootItem: isRoot,
      onClick: onClickItem.bind(null, item),
      path: itemPath,
      indent: indent
    }), subitems.length ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_List, _extends({
      path: itemPath,
      items: subitems,
      isRoot: false,
      indent: indent + 1
    }, listAttrs)) : renderNoSubitemMessage());
  }));
};
_List.propTypes = {
  path: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string).isRequired,
  items: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().array).isRequired,
  loadMoreSubitems: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().func).isRequired,
  currentLocationId: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().number).isRequired,
  subitemsLimit: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().number).isRequired,
  subitemsLoadLimit: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().number),
  treeMaxDepth: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().number).isRequired,
  afterItemToggle: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().func).isRequired,
  indent: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().number),
  isRoot: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().bool),
  onClickItem: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().func)
};
/* harmony default export */ __webpack_exports__["default"] = (_List);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/content-tree/components/popup-actions/popup.actions.js":
/*!************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/content-tree/components/popup-actions/popup.actions.js ***!
  \************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var react_dom__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! react-dom */ "react-dom");
/* harmony import */ var react_dom__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(react_dom__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! prop-types */ "prop-types");
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_2___default = /*#__PURE__*/__webpack_require__.n(prop_types__WEBPACK_IMPORTED_MODULE_2__);
/* harmony import */ var _common_icon_icon__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../../../common/icon/icon */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/icon/icon.js");
function _toConsumableArray(r) { return _arrayWithoutHoles(r) || _iterableToArray(r) || _unsupportedIterableToArray(r) || _nonIterableSpread(); }
function _nonIterableSpread() { throw new TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _iterableToArray(r) { if ("undefined" != typeof Symbol && null != r[Symbol.iterator] || null != r["@@iterator"]) return Array.from(r); }
function _arrayWithoutHoles(r) { if (Array.isArray(r)) return _arrayLikeToArray(r); }
function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t.return && (u = t.return(), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }




var PopupActions = function PopupActions(_ref) {
  var listRef = _ref.listRef,
    options = _ref.options;
  var containerRef = (0,react__WEBPACK_IMPORTED_MODULE_0__.useRef)();
  var containerItemsRef = (0,react__WEBPACK_IMPORTED_MODULE_0__.useRef)();
  var _useState = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(false),
    _useState2 = _slicedToArray(_useState, 2),
    isExpanded = _useState2[0],
    setIsExpanded = _useState2[1];
  var toggleExpanded = function toggleExpanded() {
    setIsExpanded(function (prevState) {
      return !prevState;
    });
  };
  var getHeaderActions = function getHeaderActions() {
    var headerActions = window.ibexa.adminUiConfig.contentTreeWidget.headerActions;
    if (!headerActions) {
      return [];
    }
    return _toConsumableArray(headerActions).sort(function (headerActionA, headerActionB) {
      return headerActionB.priority - headerActionA.priority;
    });
  };
  var renderItem = function renderItem(item) {
    var Component = item.component;
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("li", {
      className: "c-popup-actions__item",
      key: item.id,
      onClick: toggleExpanded
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(Component, null));
  };
  var renderItemsList = function renderItemsList() {
    var itemsStyles = {};
    var allOptions = [].concat(_toConsumableArray(options), _toConsumableArray(getHeaderActions()));
    if (containerRef.current) {
      var _containerRef$current = containerRef.current.getBoundingClientRect(),
        left = _containerRef$current.left,
        top = _containerRef$current.top,
        height = _containerRef$current.height;
      itemsStyles.left = left;
      itemsStyles.top = top + height + 8;
    }
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
      className: "c-popup-actions__items",
      style: itemsStyles,
      ref: containerItemsRef
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("ul", {
      className: "c-popup-actions__items-list"
    }, allOptions.map(renderItem)));
  };
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(function () {
    if (!isExpanded) {
      return;
    }
    var onInteractionOutside = function onInteractionOutside(event) {
      if (containerRef.current.contains(event.target) || containerItemsRef.current.contains(event.target)) {
        return;
      }
      setIsExpanded(false);
    };
    document.body.addEventListener('click', onInteractionOutside, false);
    return function () {
      document.body.removeEventListener('click', onInteractionOutside, false);
    };
  }, [isExpanded]);
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement((react__WEBPACK_IMPORTED_MODULE_0___default().Fragment), null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "c-popup-actions",
    ref: containerRef,
    onClick: toggleExpanded
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_common_icon_icon__WEBPACK_IMPORTED_MODULE_3__["default"], {
    name: "options",
    extraClasses: "ibexa-icon--small-medium"
  })), isExpanded && /*#__PURE__*/react_dom__WEBPACK_IMPORTED_MODULE_1___default().createPortal(renderItemsList(), listRef.current));
};
PopupActions.propTypes = {
  listRef: (prop_types__WEBPACK_IMPORTED_MODULE_2___default().object).isRequired,
  options: (prop_types__WEBPACK_IMPORTED_MODULE_2___default().array).isRequired
};
/* harmony default export */ __webpack_exports__["default"] = (PopupActions);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/content-tree/content.tree.module.js":
/*!*****************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/content-tree/content.tree.module.js ***!
  \*****************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": function() { return /* binding */ ContentTreeModule; }
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! prop-types */ "prop-types");
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(prop_types__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _components_content_tree_content_tree__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./components/content-tree/content.tree */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/content-tree/components/content-tree/content.tree.js");
/* harmony import */ var _services_content_tree_service__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./services/content.tree.service */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/content-tree/services/content.tree.service.js");
function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function _createForOfIteratorHelper(r, e) { var t = "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (!t) { if (Array.isArray(r) || (t = _unsupportedIterableToArray(r)) || e && r && "number" == typeof r.length) { t && (r = t); var _n = 0, F = function F() {}; return { s: F, n: function n() { return _n >= r.length ? { done: !0 } : { done: !1, value: r[_n++] }; }, e: function e(r) { throw r; }, f: F }; } throw new TypeError("Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); } var o, a = !0, u = !1; return { s: function s() { t = t.call(r); }, n: function n() { var r = t.next(); return a = r.done, r; }, e: function e(r) { u = !0, o = r; }, f: function f() { try { a || null == t.return || t.return(); } finally { if (u) throw o; } } }; }
function _readOnlyError(r) { throw new TypeError('"' + r + '" is read-only'); }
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
  ibexa = _window.ibexa;
var KEY_CONTENT_TREE_SUBTREE = 'ibexa-content-tree-subtrees';
var ContentTreeModule = /*#__PURE__*/function (_Component) {
  function ContentTreeModule(props) {
    var _this;
    _classCallCheck(this, ContentTreeModule);
    _this = _callSuper(this, ContentTreeModule, [props]);
    _this.setInitialItemsState = _this.setInitialItemsState.bind(_this);
    _this.loadMoreSubitems = _this.loadMoreSubitems.bind(_this);
    _this.updateSubtreeAfterItemToggle = _this.updateSubtreeAfterItemToggle.bind(_this);
    _this.handleCollapseAllItems = _this.handleCollapseAllItems.bind(_this);
    _this.limitSubitemsInSubtree = _this.limitSubitemsInSubtree.bind(_this);
    _this.refreshContentTree = _this.refreshContentTree.bind(_this);
    _this.getLoadSubtreeParams = _this.getLoadSubtreeParams.bind(_this);
    try {
      var savedSubtree = _this.readSubtree();
      _this.items = props.preloadedLocations;
      _this.subtree = savedSubtree ? savedSubtree : _this.generateInitialSubtree();
      _this.expandCurrentLocationInSubtree();
      _this.clipTooDeepSubtreeBranches(_this.subtree[0], props.treeMaxDepth - 1);
      _this.subtree[0].children.forEach(_this.limitSubitemsInSubtree);
      _this.saveSubtree();
    } catch (error) {
      _this.items = [];
      _this.subtree = _this.generateInitialSubtree();
      _this.saveSubtree();
    }
    return _this;
  }
  _inherits(ContentTreeModule, _Component);
  return _createClass(ContentTreeModule, [{
    key: "componentDidMount",
    value: function componentDidMount() {
      var _this2 = this;
      document.body.addEventListener('ibexa-content-tree-refresh', this.refreshContentTree, false);
      if (this.items.length) {
        this.subtree = this.generateSubtree(this.items, true);
        this.saveSubtree();
        return;
      }
      (0,_services_content_tree_service__WEBPACK_IMPORTED_MODULE_3__.loadSubtree)(this.getLoadSubtreeParams(), function (loadedSubtree) {
        _this2.setInitialItemsState(loadedSubtree[0]);
      });
    }
  }, {
    key: "componentDidUpdate",
    value: function componentDidUpdate(prevProps) {
      var _this3 = this;
      if (prevProps.sort.sortClause !== this.props.sort.sortClause || prevProps.sort.sortOrder !== this.props.sort.sortOrder) {
        (0,_services_content_tree_service__WEBPACK_IMPORTED_MODULE_3__.loadSubtree)(this.getLoadSubtreeParams(), function (loadedSubtree) {
          _this3.setInitialItemsState(loadedSubtree[0]);
        });
      }
    }
  }, {
    key: "setInitialItemsState",
    value: function setInitialItemsState(location) {
      this.items = [location];
      this.subtree = this.generateSubtree(this.items, true);
      this.saveSubtree();
      this.forceUpdate();
    }
  }, {
    key: "loadMoreSubitems",
    value: function loadMoreSubitems(_ref, successCallback) {
      var parentLocationId = _ref.parentLocationId,
        offset = _ref.offset,
        limit = _ref.limit,
        path = _ref.path;
      (0,_services_content_tree_service__WEBPACK_IMPORTED_MODULE_3__.loadLocationItems)(this.props.restInfo, parentLocationId, this.updateLocationsStateAfterLoadingMoreItems.bind(this, path, successCallback), limit, offset);
    }
  }, {
    key: "refreshContentTree",
    value: function refreshContentTree() {
      var _this4 = this;
      this.items = [];
      this.forceUpdate();
      (0,_services_content_tree_service__WEBPACK_IMPORTED_MODULE_3__.loadSubtree)(this.getLoadSubtreeParams(), function (loadedSubtree) {
        _this4.setInitialItemsState(loadedSubtree[0]);
      });
    }
  }, {
    key: "updateLocationsStateAfterLoadingMoreItems",
    value: function updateLocationsStateAfterLoadingMoreItems(path, successCallback, location) {
      var item = this.findItem(this.items, path.split(','));
      if (!item) {
        return;
      }
      item.subitems = [].concat(_toConsumableArray(item.subitems), _toConsumableArray(location.subitems));
      this.updateSubtreeAfterLoadMoreItems(path);
      successCallback();
      this.forceUpdate();
    }
  }, {
    key: "updateSubtreeAfterLoadMoreItems",
    value: function updateSubtreeAfterLoadMoreItems(path) {
      var item = this.findItem(this.items, path.split(','));
      this.updateItemInSubtree(this.subtree[0], item, path.split(','));
      this.saveSubtree();
    }
  }, {
    key: "updateSubtreeAfterItemToggle",
    value: function updateSubtreeAfterItemToggle(path, isExpanded) {
      var item = this.findItem(this.items, path.split(','));
      if (isExpanded) {
        this.addItemToSubtree(this.subtree[0], item, path.split(','));
      } else {
        this.removeItemFromSubtree(this.subtree[0], item, path.split(','));
      }
      this.saveSubtree();
      this.props.afterItemToggle(item, isExpanded);
    }
  }, {
    key: "addItemToSubtree",
    value: function addItemToSubtree(subtree, item, path) {
      var parentSubtree = this.findParentSubtree(subtree, path);
      if (!parentSubtree) {
        return;
      }
      var _this$props = this.props,
        subitemsLoadLimit = _this$props.subitemsLoadLimit,
        subitemsLimit = _this$props.subitemsLimit;
      var limit = Math.ceil(item.subitems.length / subitemsLoadLimit) * subitemsLoadLimit;
      parentSubtree.children.push({
        '_media-type': 'application/vnd.ibexa.api.ContentTreeLoadSubtreeRequestNode',
        locationId: item.locationId,
        limit: Math.min(subitemsLimit, limit),
        offset: 0,
        children: []
      });
    }
  }, {
    key: "removeItemFromSubtree",
    value: function removeItemFromSubtree(subtree, item, path) {
      var parentSubtree = this.findParentSubtree(subtree, path);
      if (!parentSubtree) {
        return;
      }
      var index = parentSubtree.children.findIndex(function (element) {
        return element.locationId === item.locationId;
      });
      if (index > -1) {
        parentSubtree.children.splice(index, 1);
      }
    }
  }, {
    key: "updateItemInSubtree",
    value: function updateItemInSubtree(subtree, item, path) {
      var parentSubtree = this.findParentSubtree(subtree, path);
      if (!parentSubtree) {
        return;
      }
      var index = parentSubtree.children.findIndex(function (element) {
        return element.locationId === item.locationId;
      });
      if (index > -1) {
        parentSubtree.children[index].limit = item.subitems.length;
      }
    }
  }, {
    key: "readSubtree",
    value: function readSubtree() {
      var readSubtree = this.props.readSubtree;
      if (typeof readSubtree === 'function') {
        return readSubtree();
      }
      var _this$props2 = this.props,
        rootLocationId = _this$props2.rootLocationId,
        userId = _this$props2.userId;
      var savedSubtrees = localStorage.getItem(KEY_CONTENT_TREE_SUBTREE);
      var subtrees = savedSubtrees ? JSON.parse(savedSubtrees) : null;
      var userSubtrees = subtrees ? subtrees[userId] : null;
      var savedSubtree = userSubtrees ? userSubtrees[rootLocationId] : null;
      var subtree = savedSubtree ? JSON.parse(savedSubtree) : null;
      return subtree;
    }
  }, {
    key: "saveSubtree",
    value: function saveSubtree() {
      var _this$props3 = this.props,
        rootLocationId = _this$props3.rootLocationId,
        userId = _this$props3.userId;
      var savedSubtreesStringified = localStorage.getItem(KEY_CONTENT_TREE_SUBTREE);
      var subtrees = savedSubtreesStringified ? JSON.parse(savedSubtreesStringified) : {};
      if (!subtrees[userId]) {
        subtrees[userId] = {};
      }
      subtrees[userId][rootLocationId] = JSON.stringify(this.subtree);
      localStorage.setItem(KEY_CONTENT_TREE_SUBTREE, JSON.stringify(subtrees));
    }
  }, {
    key: "findParentSubtree",
    value: function findParentSubtree(subtree, path) {
      if (path.length < 2) {
        return;
      }
      path.shift();
      path.pop();
      return path.reduce(function (subtreeChild, locationId) {
        return subtreeChild.children.find(function (element) {
          return element.locationId === parseInt(locationId, 10);
        });
      }, subtree);
    }
  }, {
    key: "expandCurrentLocationInSubtree",
    value: function expandCurrentLocationInSubtree() {
      var _this$props4 = this.props,
        rootLocationId = _this$props4.rootLocationId,
        currentLocationPath = _this$props4.currentLocationPath;
      var path = currentLocationPath.split('/').filter(function (id) {
        return !!id;
      });
      var rootLocationIdIndex = path.findIndex(function (element) {
        return parseInt(element, 10) === rootLocationId;
      });
      if (rootLocationIdIndex === -1) {
        return;
      }
      var pathStartingAfterRootLocation = path.slice(rootLocationIdIndex - path.length + 1);
      var pathWithoutLeaf = pathStartingAfterRootLocation.slice(0, pathStartingAfterRootLocation.length - 1);
      this.expandPathInSubtree(this.subtree[0], pathWithoutLeaf);
    }
  }, {
    key: "expandPathInSubtree",
    value: function expandPathInSubtree(subtree, path) {
      if (!path.length) {
        return;
      }
      var locationId = parseInt(path[0], 10);
      var nextSubtree = subtree.children.find(function (element) {
        return element.locationId === locationId;
      });
      if (!nextSubtree) {
        nextSubtree = {
          '_media-type': 'application/vnd.ibexa.api.ContentTreeLoadSubtreeRequestNode',
          locationId: locationId,
          limit: this.props.subitemsLimit,
          offset: 0,
          children: []
        };
        subtree.children.push(nextSubtree);
      }
      path.shift();
      this.expandPathInSubtree(nextSubtree, path);
    }
  }, {
    key: "clipTooDeepSubtreeBranches",
    value: function clipTooDeepSubtreeBranches(subtree, maxDepth) {
      var _this5 = this;
      if (maxDepth <= 0) {
        subtree.children = [];
        return;
      }
      subtree.children.forEach(function (subtreeChild) {
        return _this5.clipTooDeepSubtreeBranches(subtreeChild, maxDepth - 1);
      });
    }
  }, {
    key: "limitSubitemsInSubtree",
    value: function limitSubitemsInSubtree(subtree) {
      subtree.limit = Math.min(this.props.subitemsLimit, subtree.limit);
      subtree.children.forEach(this.limitSubitemsInSubtree);
    }
  }, {
    key: "generateInitialSubtree",
    value: function generateInitialSubtree() {
      return [{
        '_media-type': 'application/vnd.ibexa.api.ContentTreeLoadSubtreeRequestNode',
        locationId: this.props.rootLocationId,
        limit: this.props.subitemsLoadLimit,
        offset: 0,
        children: []
      }];
    }
  }, {
    key: "generateSubtree",
    value: function generateSubtree(items, isRoot) {
      var itemsWithoutLeafs = [];
      var _this$props5 = this.props,
        subitemsLoadLimit = _this$props5.subitemsLoadLimit,
        subitemsLimit = _this$props5.subitemsLimit;
      var _iterator = _createForOfIteratorHelper(items),
        _step;
      try {
        for (_iterator.s(); !(_step = _iterator.n()).done;) {
          var item = _step.value;
          var subitemsCount = item.subitems.length;
          var isLeaf = !subitemsCount;
          if (!isLeaf || isRoot) {
            var limit = subitemsCount ? Math.ceil(subitemsCount / subitemsLoadLimit) * subitemsLoadLimit : subitemsLoadLimit;
            itemsWithoutLeafs.push({
              '_media-type': 'application/vnd.ibexa.api.ContentTreeLoadSubtreeRequestNode',
              locationId: item.locationId,
              limit: Math.min(subitemsLimit, limit),
              offset: 0,
              children: this.generateSubtree(item.subitems, false)
            });
          }
        }
      } catch (err) {
        _iterator.e(err);
      } finally {
        _iterator.f();
      }
      return itemsWithoutLeafs;
    }
  }, {
    key: "findItem",
    value: function findItem(items, path) {
      var isLast = path.length === 1;
      var item = items.find(function (element) {
        return element.locationId === parseInt(path[0], 10);
      });
      if (!item) {
        return null;
      }
      if (isLast) {
        return item;
      }
      if (!(Object.prototype.hasOwnProperty.call(item, 'subitems') && Array.isArray(item.subitems))) {
        return null;
      }
      path.shift();
      return this.findItem(item.subitems, path);
    }
  }, {
    key: "getCurrentLocationId",
    value: function getCurrentLocationId() {
      var currentLocationIdString = this.props.currentLocationPath.split('/').filter(function (id) {
        return !!id;
      }).pop();
      return parseInt(currentLocationIdString, 10);
    }
  }, {
    key: "handleCollapseAllItems",
    value: function handleCollapseAllItems() {
      var _this6 = this;
      this.items = [];
      this.forceUpdate();
      this.subtree = this.generateInitialSubtree();
      this.saveSubtree();
      (0,_services_content_tree_service__WEBPACK_IMPORTED_MODULE_3__.loadSubtree)(this.getLoadSubtreeParams(), function (loadedSubtree) {
        _this6.setInitialItemsState(loadedSubtree[0]);
      });
    }
  }, {
    key: "getLoadSubtreeParams",
    value: function getLoadSubtreeParams() {
      return {
        token: this.props.restInfo.token,
        siteaccess: this.props.restInfo.siteaccess,
        accessToken: this.props.restInfo.accessToken,
        subtree: this.subtree,
        sortClause: this.props.sort.sortClause,
        sortOrder: this.props.sort.sortOrder
      };
    }
  }, {
    key: "render",
    value: function render() {
      var _this$props6 = this.props,
        onClickItem = _this$props6.onClickItem,
        subitemsLimit = _this$props6.subitemsLimit,
        subitemsLoadLimit = _this$props6.subitemsLoadLimit,
        treeMaxDepth = _this$props6.treeMaxDepth,
        userId = _this$props6.userId,
        resizable = _this$props6.resizable;
      var attrs = {
        items: this.items,
        currentLocationId: this.getCurrentLocationId(),
        subitemsLimit: subitemsLimit,
        subitemsLoadLimit: subitemsLoadLimit,
        treeMaxDepth: treeMaxDepth,
        loadMoreSubitems: this.loadMoreSubitems,
        afterItemToggle: this.updateSubtreeAfterItemToggle,
        onCollapseAllItems: this.handleCollapseAllItems,
        onClickItem: onClickItem,
        userId: userId,
        resizable: resizable
      };
      return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_components_content_tree_content_tree__WEBPACK_IMPORTED_MODULE_2__["default"], attrs);
    }
  }]);
}(react__WEBPACK_IMPORTED_MODULE_0__.Component);

ContentTreeModule.propTypes = {
  rootLocationId: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().number),
  currentLocationPath: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().number).isRequired,
  userId: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().number).isRequired,
  preloadedLocations: prop_types__WEBPACK_IMPORTED_MODULE_1___default().arrayOf((prop_types__WEBPACK_IMPORTED_MODULE_1___default().object)),
  subitemsLimit: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().number),
  subitemsLoadLimit: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().number),
  treeMaxDepth: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().number),
  restInfo: prop_types__WEBPACK_IMPORTED_MODULE_1___default().shape({
    token: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string).isRequired,
    siteaccess: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string).isRequired,
    accessToken: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string)
  }).isRequired,
  onClickItem: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().func),
  readSubtree: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().func),
  afterItemToggle: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().func),
  sort: prop_types__WEBPACK_IMPORTED_MODULE_1___default().shape({
    sortClause: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string),
    sortOrder: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string)
  }),
  resizable: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().bool)
};
ContentTreeModule.defaultProps = {
  preloadedLocations: [],
  rootLocationId: ibexa === null || ibexa === void 0 ? void 0 : ibexa.adminUiConfig.contentTree.treeRootLocationId,
  subitemsLimit: ibexa === null || ibexa === void 0 ? void 0 : ibexa.adminUiConfig.contentTree.childrenLoadMaxLimit,
  subitemsLoadLimit: ibexa === null || ibexa === void 0 ? void 0 : ibexa.adminUiConfig.contentTree.loadMoreLimit,
  treeMaxDepth: ibexa === null || ibexa === void 0 ? void 0 : ibexa.adminUiConfig.contentTree.treeMaxDepth,
  afterItemToggle: function afterItemToggle() {},
  sort: {},
  resizable: true,
  onClickItem: function onClickItem() {},
  readSubtree: null
};

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/content-tree/services/content.tree.service.js":
/*!***************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/content-tree/services/content.tree.service.js ***!
  \***************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   loadLocationItems: function() { return /* binding */ loadLocationItems; },
/* harmony export */   loadSubtree: function() { return /* binding */ loadSubtree; }
/* harmony export */ });
/* harmony import */ var _Resources_public_js_scripts_helpers_request_helper__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ../../../../../Resources/public/js/scripts/helpers/request.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/request.helper.js");
/* harmony import */ var _common_helpers_request_helper__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../../common/helpers/request.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/helpers/request.helper.js");
/* harmony import */ var _common_services_notification_service__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../../common/services/notification.service */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/services/notification.service.js");



var ENDPOINT_LOAD_SUBITEMS = '/api/ibexa/v2/location/tree/load-subitems';
var ENDPOINT_LOAD_SUBTREE = '/api/ibexa/v2/location/tree/load-subtree';
var DEFAULT_INSTANCE_URL = window.location.origin;
var loadLocationItems = function loadLocationItems(_ref, parentLocationId, callback) {
  var siteaccess = _ref.siteaccess,
    accessToken = _ref.accessToken,
    _ref$instanceUrl = _ref.instanceUrl,
    instanceUrl = _ref$instanceUrl === void 0 ? DEFAULT_INSTANCE_URL : _ref$instanceUrl;
  var limit = arguments.length > 3 && arguments[3] !== undefined ? arguments[3] : 50;
  var offset = arguments.length > 4 && arguments[4] !== undefined ? arguments[4] : 0;
  var request = new Request("".concat(ENDPOINT_LOAD_SUBITEMS, "/").concat(parentLocationId, "/").concat(limit, "/").concat(offset), {
    method: 'GET',
    mode: (0,_Resources_public_js_scripts_helpers_request_helper__WEBPACK_IMPORTED_MODULE_0__.getRequestMode)({
      instanceUrl: instanceUrl
    }),
    credentials: 'same-origin',
    headers: (0,_Resources_public_js_scripts_helpers_request_helper__WEBPACK_IMPORTED_MODULE_0__.getRequestHeaders)({
      siteaccess: siteaccess,
      accessToken: accessToken,
      extraHeaders: {
        Accept: 'application/vnd.ibexa.api.ContentTreeNode+json'
      }
    })
  });
  fetch(request).then(_common_helpers_request_helper__WEBPACK_IMPORTED_MODULE_1__.handleRequestResponse).then(function (data) {
    var location = data.ContentTreeNode;
    location.children = location.children.map(mapChildrenToSubitems);
    return mapChildrenToSubitems(location);
  }).then(callback).catch(_common_services_notification_service__WEBPACK_IMPORTED_MODULE_2__.showErrorNotification);
};
var loadSubtree = function loadSubtree(_ref2, callback) {
  var token = _ref2.token,
    siteaccess = _ref2.siteaccess,
    accessToken = _ref2.accessToken,
    subtree = _ref2.subtree,
    sortClause = _ref2.sortClause,
    sortOrder = _ref2.sortOrder,
    _ref2$instanceUrl = _ref2.instanceUrl,
    instanceUrl = _ref2$instanceUrl === void 0 ? DEFAULT_INSTANCE_URL : _ref2$instanceUrl;
  var path = "".concat(instanceUrl).concat(ENDPOINT_LOAD_SUBTREE);
  if (sortClause && sortOrder) {
    path += "?sortClause=".concat(sortClause, "&sortOrder=").concat(sortOrder);
  }
  var request = new Request(path, {
    method: 'POST',
    mode: (0,_Resources_public_js_scripts_helpers_request_helper__WEBPACK_IMPORTED_MODULE_0__.getRequestMode)({
      instanceUrl: instanceUrl
    }),
    credentials: 'same-origin',
    body: JSON.stringify({
      LoadSubtreeRequest: {
        '_media-type': 'application/vnd.ibexa.api.ContentTreeLoadSubtreeRequest',
        nodes: subtree
      }
    }),
    headers: (0,_Resources_public_js_scripts_helpers_request_helper__WEBPACK_IMPORTED_MODULE_0__.getRequestHeaders)({
      token: token,
      siteaccess: siteaccess,
      accessToken: accessToken,
      extraHeaders: {
        Accept: 'application/vnd.ibexa.api.ContentTreeRoot+json',
        'Content-Type': 'application/vnd.ibexa.api.ContentTreeLoadSubtreeRequest+json'
      }
    })
  });
  fetch(request).then(_common_helpers_request_helper__WEBPACK_IMPORTED_MODULE_1__.handleRequestResponse).then(function (data) {
    var loadedSubtree = data.ContentTreeRoot.ContentTreeNodeList;
    return _mapChildrenToSubitemsDeep(loadedSubtree);
  }).then(callback).catch(_common_services_notification_service__WEBPACK_IMPORTED_MODULE_2__.showErrorNotification);
};
var _mapChildrenToSubitemsDeep = function mapChildrenToSubitemsDeep(tree) {
  return tree.map(function (subtree) {
    mapChildrenToSubitems(subtree);
    subtree.subitems = _mapChildrenToSubitemsDeep(subtree.subitems);
    return subtree;
  });
};
var mapChildrenToSubitems = function mapChildrenToSubitems(location) {
  location.totalSubitemsCount = location.totalChildrenCount;
  location.subitems = location.children;
  delete location.totalChildrenCount;
  delete location.children;
  delete location.displayLimit;
  return location;
};

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/bookmarks.tab.module.js":
/*!*************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/bookmarks.tab.module.js ***!
  \*************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   BookmarksTab: function() { return /* binding */ BookmarksTab; }
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _components_tab_tab__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./components/tab/tab */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/tab/tab.js");
/* harmony import */ var _components_bookmarks_list_bookmarks_list__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./components/bookmarks-list/bookmarks.list */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/bookmarks-list/bookmarks.list.js");
/* harmony import */ var _components_grid_view_grid_view__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./components/grid-view/grid.view */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/grid-view/grid.view.js");
/* harmony import */ var _components_finder_finder__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ./components/finder/finder */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/finder/finder.js");
/* harmony import */ var _components_tree_view_tree_view__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ./components/tree-view/tree.view */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/tree-view/tree.view.js");
/* harmony import */ var _universal_discovery_module__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! ./universal.discovery.module */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/universal.discovery.module.js");
/* harmony import */ var _services_universal_discovery_service__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! ./services/universal.discovery.service */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/services/universal.discovery.service.js");
/* harmony import */ var _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_icon_helper__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! @ibexa-admin-ui/src/bundle/Resources/public/js/scripts/helpers/icon.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/icon.helper.js");
/* harmony import */ var _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(/*! @ibexa-admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper.js");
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










var BookmarksTabModule = function BookmarksTabModule() {
  var isMarkedLocationSetByBookmarksRef = (0,react__WEBPACK_IMPORTED_MODULE_0__.useRef)(false);
  var restorationStateRef = (0,react__WEBPACK_IMPORTED_MODULE_0__.useRef)(null);
  var restInfo = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_6__.RestInfoContext);
  var tabsConfig = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_6__.TabsConfigContext);
  var _useContext = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_6__.CurrentViewContext),
    _useContext2 = _slicedToArray(_useContext, 1),
    currentView = _useContext2[0];
  var _useContext3 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_6__.MarkedLocationIdContext),
    _useContext4 = _slicedToArray(_useContext3, 2),
    markedLocationId = _useContext4[0],
    setMarkedLocationId = _useContext4[1];
  var _useContext5 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_6__.SortingContext),
    _useContext6 = _slicedToArray(_useContext5, 1),
    sorting = _useContext6[0];
  var _useContext7 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_6__.SortOrderContext),
    _useContext8 = _slicedToArray(_useContext7, 1),
    sortOrder = _useContext8[0];
  var rootLocationId = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_6__.RootLocationIdContext);
  var _useContext9 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_6__.LoadedLocationsMapContext),
    _useContext0 = _slicedToArray(_useContext9, 2),
    loadedLocationsMap = _useContext0[0],
    dispatchLoadedLocationsAction = _useContext0[1];
  var _useState = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(null),
    _useState2 = _slicedToArray(_useState, 2),
    bookmarkedLocationMarked = _useState2[0],
    setBookmarkedLocationMarked = _useState2[1];
  var views = {
    grid: /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_components_grid_view_grid_view__WEBPACK_IMPORTED_MODULE_3__["default"], {
      itemsPerPage: tabsConfig.bookmarks.itemsPerPage
    }),
    finder: /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_components_finder_finder__WEBPACK_IMPORTED_MODULE_4__["default"], {
      itemsPerPage: tabsConfig.bookmarks.itemsPerPage
    }),
    tree: /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_components_tree_view_tree_view__WEBPACK_IMPORTED_MODULE_5__["default"], {
      itemsPerPage: tabsConfig.bookmarks.itemsPerPage
    })
  };
  var renderBrowseLocations = function renderBrowseLocations() {
    if (!markedLocationId) {
      return null;
    }
    return views[currentView];
  };
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(function () {
    var isCleared = markedLocationId === null && (loadedLocationsMap === null || loadedLocationsMap === void 0 ? void 0 : loadedLocationsMap.length) === 0;
    if (!isCleared && !isMarkedLocationSetByBookmarksRef.current) {
      if (restorationStateRef.current === null) {
        restorationStateRef.current = {
          markedLocationId: markedLocationId,
          loadedLocationsMap: loadedLocationsMap
        };
      }
      setMarkedLocationId(null);
      dispatchLoadedLocationsAction({
        type: 'CLEAR_LOCATIONS'
      });
    }
  }, [setMarkedLocationId, dispatchLoadedLocationsAction, markedLocationId, loadedLocationsMap]);
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(function () {
    return function () {
      if (!isMarkedLocationSetByBookmarksRef.current && restorationStateRef.current) {
        setMarkedLocationId(restorationStateRef.current.markedLocationId);
        dispatchLoadedLocationsAction({
          type: 'SET_LOCATIONS',
          data: restorationStateRef.current.loadedLocationsMap
        });
      }
    };
  }, []);
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(function () {
    if (!bookmarkedLocationMarked) {
      return;
    }
    isMarkedLocationSetByBookmarksRef.current = true;
    setMarkedLocationId(bookmarkedLocationMarked);
    (0,_services_universal_discovery_service__WEBPACK_IMPORTED_MODULE_7__.loadAccordionData)(_objectSpread(_objectSpread({}, restInfo), {}, {
      parentLocationId: bookmarkedLocationMarked,
      sortClause: sorting,
      sortOrder: sortOrder,
      gridView: currentView === 'grid',
      rootLocationId: rootLocationId
    }), function (locationsMap) {
      dispatchLoadedLocationsAction({
        type: 'SET_LOCATIONS',
        data: locationsMap
      });
    });
  }, [bookmarkedLocationMarked, currentView, restInfo, dispatchLoadedLocationsAction, setMarkedLocationId]);
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(function () {
    if (markedLocationId !== bookmarkedLocationMarked) {
      dispatchLoadedLocationsAction({
        type: 'CUT_LOCATIONS',
        locationId: markedLocationId
      });
      setBookmarkedLocationMarked(null);
    }
  }, [markedLocationId, setBookmarkedLocationMarked, bookmarkedLocationMarked, dispatchLoadedLocationsAction]);
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "m-bookmarks-tab"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_components_tab_tab__WEBPACK_IMPORTED_MODULE_1__["default"], null, restorationStateRef.current && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement((react__WEBPACK_IMPORTED_MODULE_0___default().Fragment), null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_components_bookmarks_list_bookmarks_list__WEBPACK_IMPORTED_MODULE_2__["default"], {
    itemsPerPage: tabsConfig.bookmarks.itemsPerPage,
    setBookmarkedLocationMarked: setBookmarkedLocationMarked
  }), renderBrowseLocations())));
};
var BookmarksTab = {
  id: 'bookmarks',
  component: BookmarksTabModule,
  getLabel: function getLabel() {
    var Translator = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_9__.getTranslator)();
    return Translator.trans(/* @Desc("Bookmarks") */'bookmarks.label', {}, 'ibexa_universal_discovery_widget');
  },
  getIcon: function getIcon() {
    return (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_icon_helper__WEBPACK_IMPORTED_MODULE_8__.getIconPath)('bookmark');
  }
};
/* harmony default export */ __webpack_exports__["default"] = (BookmarksTabModule);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/browse.tab.module.js":
/*!**********************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/browse.tab.module.js ***!
  \**********************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   BrowseTab: function() { return /* binding */ BrowseTab; }
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _components_tab_tab__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./components/tab/tab */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/tab/tab.js");
/* harmony import */ var _components_grid_view_grid_view__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./components/grid-view/grid.view */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/grid-view/grid.view.js");
/* harmony import */ var _components_finder_finder__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./components/finder/finder */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/finder/finder.js");
/* harmony import */ var _components_tree_view_tree_view__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ./components/tree-view/tree.view */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/tree-view/tree.view.js");
/* harmony import */ var _universal_discovery_module__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ./universal.discovery.module */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/universal.discovery.module.js");
/* harmony import */ var _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! @ibexa-admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper.js");
/* harmony import */ var _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_icon_helper__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! @ibexa-admin-ui/src/bundle/Resources/public/js/scripts/helpers/icon.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/icon.helper.js");
function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t.return && (u = t.return(), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }








var BrowseTabModule = function BrowseTabModule() {
  var _useContext = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_5__.CurrentViewContext),
    _useContext2 = _slicedToArray(_useContext, 1),
    currentView = _useContext2[0];
  var tabsConfig = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_5__.TabsConfigContext);
  var views = {
    grid: /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_components_grid_view_grid_view__WEBPACK_IMPORTED_MODULE_2__["default"], {
      itemsPerPage: tabsConfig.browse.itemsPerPage
    }),
    finder: /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_components_finder_finder__WEBPACK_IMPORTED_MODULE_3__["default"], {
      itemsPerPage: tabsConfig.browse.itemsPerPage
    }),
    tree: /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_components_tree_view_tree_view__WEBPACK_IMPORTED_MODULE_4__["default"], {
      itemsPerPage: tabsConfig.browse.itemsPerPage
    })
  };
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "m-browse-tab"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_components_tab_tab__WEBPACK_IMPORTED_MODULE_1__["default"], null, views[currentView]));
};
var BrowseTab = {
  id: 'browse',
  component: BrowseTabModule,
  getLabel: function getLabel() {
    var Translator = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_6__.getTranslator)();
    return Translator.trans(/* @Desc("Browse") */'browse.label', {}, 'ibexa_universal_discovery_widget');
  },
  getIcon: function getIcon() {
    return (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_icon_helper__WEBPACK_IMPORTED_MODULE_7__.getIconPath)('browse');
  }
};
/* harmony default export */ __webpack_exports__["default"] = (BrowseTabModule);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/actions-menu/actions.menu.js":
/*!*****************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/actions-menu/actions.menu.js ***!
  \*****************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _universal_discovery_module__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../../universal.discovery.module */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/universal.discovery.module.js");
/* harmony import */ var _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @ibexa-admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper.js");
function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t.return && (u = t.return(), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }



var ActionsMenu = function ActionsMenu() {
  var Translator = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_2__.getTranslator)();
  var onConfirm = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_1__.ConfirmContext);
  var onItemsConfirm = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_1__.ConfirmItemsContext);
  var cancelUDW = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_1__.CancelContext);
  var allowConfirmation = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_1__.AllowConfirmationContext);
  var _useContext = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_1__.SelectedLocationsContext),
    _useContext2 = _slicedToArray(_useContext, 1),
    selectedLocations = _useContext2[0];
  var _useContext3 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_1__.SelectedItemsContext),
    selectedItems = _useContext3.selectedItems;
  var confirmLabel = Translator.trans(/* @Desc("Confirm") */'actions_menu.confirm', {}, 'ibexa_universal_discovery_widget');
  var cancelLabel = Translator.trans(/* @Desc("Discard") */'actions_menu.cancel', {}, 'ibexa_universal_discovery_widget');
  var isConfirmDisabled = selectedLocations.length === 0 && selectedItems.length === 0;
  var handleConfirmBtnClick = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(function () {
    if (selectedLocations.length > 0) {
      onConfirm();
      return;
    }
    onItemsConfirm();
  }, [onConfirm, selectedLocations, onItemsConfirm, selectedItems]);
  var renderActionsContent = function renderActionsContent() {
    if (!allowConfirmation) {
      return null;
    }
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement((react__WEBPACK_IMPORTED_MODULE_0___default().Fragment), null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("span", {
      className: "c-actions-menu__confirm-btn-wrapper"
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("button", {
      className: "c-actions-menu__confirm-btn btn ibexa-btn ibexa-btn--primary",
      type: "button",
      onClick: handleConfirmBtnClick,
      disabled: isConfirmDisabled
    }, confirmLabel)), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("span", {
      className: "c-actions-menu__cancel-btn-wrapper"
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("button", {
      className: "c-actions-menu__cancel-btn btn ibexa-btn ibexa-btn--secondary",
      type: "button",
      onClick: cancelUDW
    }, cancelLabel)));
  };
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "c-actions-menu"
  }, renderActionsContent());
};
/* harmony default export */ __webpack_exports__["default"] = (ActionsMenu);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/bookmarks-list/bookmarks.list.js":
/*!*********************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/bookmarks-list/bookmarks.list.js ***!
  \*********************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! prop-types */ "prop-types");
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(prop_types__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_tooltips_helper__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @ibexa-admin-ui/src/bundle/Resources/public/js/scripts/helpers/tooltips.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/tooltips.helper.js");
/* harmony import */ var _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! @ibexa-admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper.js");
/* harmony import */ var _common_icon_icon__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ../../../common/icon/icon */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/icon/icon.js");
/* harmony import */ var _common_spinner_spinner__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ../../../common/spinner/spinner */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/spinner/spinner.js");
/* harmony import */ var _common_table_empty_table_body_row__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! ../../../common/table/empty.table.body.row */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/table/empty.table.body.row.js");
/* harmony import */ var _common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! ../../../common/helpers/css.class.names */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/helpers/css.class.names.js");
/* harmony import */ var _helpers_locations_helper__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! ../../helpers/locations.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/helpers/locations.helper.js");
/* harmony import */ var _hooks_useLoadBookmarksFetch__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(/*! ../../hooks/useLoadBookmarksFetch */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/hooks/useLoadBookmarksFetch.js");
/* harmony import */ var _universal_discovery_module__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(/*! ../../universal.discovery.module */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/universal.discovery.module.js");
function _toConsumableArray(r) { return _arrayWithoutHoles(r) || _iterableToArray(r) || _unsupportedIterableToArray(r) || _nonIterableSpread(); }
function _nonIterableSpread() { throw new TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _iterableToArray(r) { if ("undefined" != typeof Symbol && null != r[Symbol.iterator] || null != r["@@iterator"]) return Array.from(r); }
function _arrayWithoutHoles(r) { if (Array.isArray(r)) return _arrayLikeToArray(r); }
function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t.return && (u = t.return(), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }











var SCROLL_OFFSET = 200;
var BookmarksList = function BookmarksList(_ref) {
  var setBookmarkedLocationMarked = _ref.setBookmarkedLocationMarked,
    _ref$itemsPerPage = _ref.itemsPerPage,
    itemsPerPage = _ref$itemsPerPage === void 0 ? 50 : _ref$itemsPerPage;
  var Translator = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_3__.getTranslator)();
  var refBookmarksList = (0,react__WEBPACK_IMPORTED_MODULE_0__.useRef)(null);
  var _useState = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(0),
    _useState2 = _slicedToArray(_useState, 2),
    offset = _useState2[0],
    setOffset = _useState2[1];
  var _useState3 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)([]),
    _useState4 = _slicedToArray(_useState3, 2),
    bookmarks = _useState4[0],
    setBookmarks = _useState4[1];
  var _useContext = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_10__.MarkedLocationIdContext),
    _useContext2 = _slicedToArray(_useContext, 2),
    markedLocationId = _useContext2[0],
    setMarkedLocationId = _useContext2[1];
  var _useContext3 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_10__.LoadedLocationsMapContext),
    _useContext4 = _slicedToArray(_useContext3, 2),
    loadedLocationsMap = _useContext4[0],
    dispatchLoadedLocationsAction = _useContext4[1];
  var _useContext5 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_10__.SelectedLocationsContext),
    _useContext6 = _slicedToArray(_useContext5, 2),
    dispatchSelectedLocationsAction = _useContext6[1];
  var _useContext7 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_10__.MultipleConfigContext),
    _useContext8 = _slicedToArray(_useContext7, 1),
    multiple = _useContext8[0];
  var allowedContentTypes = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_10__.AllowedContentTypesContext);
  var contentTypesMap = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_10__.ContentTypesMapContext);
  var containersOnly = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_10__.ContainersOnlyContext);
  var markedLocationData = (0,react__WEBPACK_IMPORTED_MODULE_0__.useMemo)(function () {
    return (0,_helpers_locations_helper__WEBPACK_IMPORTED_MODULE_8__.findMarkedLocation)(loadedLocationsMap, markedLocationId);
  }, [markedLocationId, loadedLocationsMap]);
  var _useLoadBookmarksFetc = (0,_hooks_useLoadBookmarksFetch__WEBPACK_IMPORTED_MODULE_9__.useLoadBookmarksFetch)(itemsPerPage, offset),
    _useLoadBookmarksFetc2 = _slicedToArray(_useLoadBookmarksFetc, 3),
    data = _useLoadBookmarksFetc2[0],
    isLoading = _useLoadBookmarksFetc2[1],
    reloadBookmarks = _useLoadBookmarksFetc2[2];
  var areSomeBookmarksAdded = bookmarks.length === 0;
  var containerClassName = (0,_common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_7__.createCssClassNames)({
    'c-bookmarks-list': true,
    'c-bookmarks-list--no-items': areSomeBookmarksAdded
  });
  var noBookmarksInfoText = Translator.trans(/*@Desc("You have no bookmarks yet")*/'bookmarks_tab.no_items.info_text', {}, 'ibexa_universal_discovery_widget');
  var noBookmarksActionText = Translator.trans(/*@Desc("Your bookmarks will show up here.")*/'bookmarks_tab.no_items.action_text', {}, 'ibexa_universal_discovery_widget');
  var loadMore = function loadMore(_ref2) {
    var target = _ref2.target;
    var areAllItemsLoaded = bookmarks.length >= data.count;
    var isOffsetReached = target.scrollHeight - target.clientHeight - target.scrollTop < SCROLL_OFFSET;
    if (areAllItemsLoaded || !isOffsetReached || isLoading) {
      return;
    }
    setOffset(offset + itemsPerPage);
  };
  var renderLoadingSpinner = function renderLoadingSpinner() {
    if (!isLoading) {
      return null;
    }
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
      className: "c-bookmarks-list__spinner-wrapper"
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_common_spinner_spinner__WEBPACK_IMPORTED_MODULE_5__["default"], null));
  };
  var renderNoBookmarksContent = function renderNoBookmarksContent() {
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("table", null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("tbody", null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_common_table_empty_table_body_row__WEBPACK_IMPORTED_MODULE_6__["default"], {
      infoText: noBookmarksInfoText,
      actionText: noBookmarksActionText
    })));
  };
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(function () {
    if (isLoading) {
      return;
    }
    setBookmarks(function (prevState) {
      return [].concat(_toConsumableArray(prevState), _toConsumableArray(data.items));
    });
  }, [data.items, isLoading]);
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(function () {
    (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_tooltips_helper__WEBPACK_IMPORTED_MODULE_2__.parse)(refBookmarksList.current);
  }, [bookmarks]);
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(function () {
    var isBookmarkMarked = bookmarks.some(function (_ref3) {
      var id = _ref3.id;
      return id === markedLocationId;
    });
    if (isBookmarkMarked && markedLocationData.bookmarked === false) {
      reloadBookmarks();
      setBookmarks([]);
      setMarkedLocationId(null);
    } else if (!isBookmarkMarked && markedLocationData.bookmarked) {
      reloadBookmarks();
      setBookmarks([]);
    }
  }, [markedLocationData.bookmarked]);
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: containerClassName,
    onScroll: loadMore,
    ref: refBookmarksList
  }, !isLoading && areSomeBookmarksAdded && renderNoBookmarksContent(), bookmarks.map(function (bookmark) {
    var isMarked = bookmark.id === markedLocationId;
    var contentTypeInfo = contentTypesMap[bookmark.ContentInfo.Content.ContentType._href];
    var isContainer = contentTypeInfo.isContainer;
    var isNotSelectable = containersOnly && !isContainer || allowedContentTypes && !allowedContentTypes.includes(contentTypeInfo.identifier);
    var className = (0,_common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_7__.createCssClassNames)({
      'c-bookmarks-list__item': true,
      'c-bookmarks-list__item--marked': isMarked,
      'c-bookmarks-list__item--not-selectable': isNotSelectable
    });
    var markLocation = function markLocation() {
      if (isMarked) {
        return;
      }
      dispatchLoadedLocationsAction({
        type: 'CLEAR_LOCATIONS'
      });
      setBookmarkedLocationMarked(bookmark.id);
      if (!multiple) {
        dispatchSelectedLocationsAction({
          type: 'CLEAR_SELECTED_LOCATIONS'
        });
        if (!isNotSelectable) {
          dispatchSelectedLocationsAction({
            type: 'ADD_SELECTED_LOCATION',
            location: bookmark
          });
        }
      }
    };
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
      key: bookmark.id,
      className: className,
      onClick: markLocation
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_common_icon_icon__WEBPACK_IMPORTED_MODULE_4__["default"], {
      extraClasses: "ibexa-icon--small-medium",
      customPath: contentTypeInfo.thumbnail
    }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("span", {
      title: bookmark.ContentInfo.Content.TranslatedName,
      "data-tooltip-container-selector": ".c-bookmarks-list",
      className: "c-bookmarks-list__item-name"
    }, bookmark.ContentInfo.Content.TranslatedName));
  }), renderLoadingSpinner());
};
BookmarksList.propTypes = {
  setBookmarkedLocationMarked: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().func).isRequired,
  itemsPerPage: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().number)
};
/* harmony default export */ __webpack_exports__["default"] = (BookmarksList);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/breadcrumbs/breadcrumbs.helpers.js":
/*!***********************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/breadcrumbs/breadcrumbs.helpers.js ***!
  \***********************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   getLoadedLocationsLimitedMap: function() { return /* binding */ getLoadedLocationsLimitedMap; }
/* harmony export */ });
var getLoadedLocationsLimitedMap = function getLoadedLocationsLimitedMap(loadedLocationsFullMap, activeLocationId) {
  var itemIndex = loadedLocationsFullMap.findIndex(function (_ref) {
    var parentLocationId = _ref.parentLocationId;
    return parentLocationId === activeLocationId;
  });
  if (itemIndex === -1) {
    return [];
  }
  return loadedLocationsFullMap.slice(0, itemIndex + 1);
};

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/breadcrumbs/breadcrumbs.js":
/*!***************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/breadcrumbs/breadcrumbs.js ***!
  \***************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _common_icon_icon__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../../../common/icon/icon */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/icon/icon.js");
/* harmony import */ var _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @ibexa-admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper.js");
/* harmony import */ var _common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../../../common/helpers/css.class.names */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/helpers/css.class.names.js");
/* harmony import */ var _breadcrumbs_helpers__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ./breadcrumbs.helpers */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/breadcrumbs/breadcrumbs.helpers.js");
/* harmony import */ var _universal_discovery_module__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ../../universal.discovery.module */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/universal.discovery.module.js");
var _this = undefined;
function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t.return && (u = t.return(), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }






var Breadcrumbs = function Breadcrumbs() {
  var Translator = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_2__.getTranslator)();
  var hiddenListWrapperRef = (0,react__WEBPACK_IMPORTED_MODULE_0__.useRef)();
  var _useContext = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_5__.MarkedLocationIdContext),
    _useContext2 = _slicedToArray(_useContext, 2),
    setMarkedLocationId = _useContext2[1];
  var _useContext3 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_5__.GridActiveLocationIdContext),
    _useContext4 = _slicedToArray(_useContext3, 2),
    gridActiveLocationId = _useContext4[0],
    setGridActiveLocationId = _useContext4[1];
  var _useContext5 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_5__.LoadedLocationsMapContext),
    _useContext6 = _slicedToArray(_useContext5, 2),
    loadedLocationsFullMap = _useContext6[0],
    dispatchLoadedLocationsAction = _useContext6[1];
  var loadedLocationsMap = (0,_breadcrumbs_helpers__WEBPACK_IMPORTED_MODULE_4__.getLoadedLocationsLimitedMap)(loadedLocationsFullMap, gridActiveLocationId);
  var _useState = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(false),
    _useState2 = _slicedToArray(_useState, 2),
    hiddenListVisible = _useState2[0],
    setHiddenListVisible = _useState2[1];
  var _useMemo = (0,react__WEBPACK_IMPORTED_MODULE_0__.useMemo)(function () {
      return loadedLocationsMap.reduce(function (splittedItems, loadedLocation, index) {
        if (loadedLocationsMap.length - 3 <= index) {
          splittedItems.visibleItems.push(loadedLocation);
        } else {
          splittedItems.hiddenItems.push(loadedLocation);
        }
        return splittedItems;
      }, {
        visibleItems: [],
        hiddenItems: []
      });
    }, [loadedLocationsMap]),
    visibleItems = _useMemo.visibleItems,
    hiddenItems = _useMemo.hiddenItems;
  var goToLocation = function goToLocation(locationId) {
    var itemIndex = loadedLocationsMap.findIndex(function (data) {
      return data.parentLocationId === locationId;
    });
    var updatedLoadedLocations = loadedLocationsMap.slice(0, itemIndex + 1);
    updatedLoadedLocations[updatedLoadedLocations.length - 1].subitems = [];
    dispatchLoadedLocationsAction({
      type: 'SET_LOCATIONS',
      data: updatedLoadedLocations
    });
    setMarkedLocationId(locationId);
    setGridActiveLocationId(locationId);
  };
  var toggleHiddenListVisible = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(function () {
    setHiddenListVisible(!hiddenListVisible);
  }, [setHiddenListVisible, hiddenListVisible]);
  var handleTogglerClick = function handleTogglerClick(event) {
    event.stopPropagation();
    toggleHiddenListVisible();
  };
  var renderHiddenList = function renderHiddenList() {
    if (!hiddenItems.length) {
      return null;
    }
    var hiddenListClassNames = (0,_common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_3__.createCssClassNames)({
      'c-breadcrumbs__hidden-list': true,
      'c-breadcrumbs__hidden-list--visible': hiddenListVisible
    });
    var toggleClassNames = (0,_common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_3__.createCssClassNames)({
      'c-breadcrumbs__hidden-list-toggler': true,
      'c-breadcrumbs__hidden-list-toggler--active': hiddenListVisible
    });
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
      ref: hiddenListWrapperRef,
      className: "c-breadcrumbs__hidden-list-wrapper"
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("button", {
      className: toggleClassNames,
      onClick: handleTogglerClick,
      type: "button"
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_common_icon_icon__WEBPACK_IMPORTED_MODULE_1__["default"], {
      name: "options",
      extraClasses: "ibexa-icon--small-medium"
    })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("ul", {
      className: hiddenListClassNames
    }, hiddenItems.map(function (item) {
      var locationId = item.parentLocationId;
      var locationName = locationId === _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_2__.SYSTEM_ROOT_LOCATION_ID ? Translator.trans(/* @Desc("Root Location") */'breadcrumbs.root_location', {}, 'ibexa_universal_discovery_widget') : item.location.ContentInfo.Content.TranslatedName;
      var onClickHandler = goToLocation.bind(_this, locationId);
      return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("li", {
        key: locationId,
        onClick: onClickHandler,
        className: "c-breadcrumbs__hidden-list-item"
      }, locationName);
    })));
  };
  var renderSeparator = function renderSeparator() {
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("span", {
      className: "c-breadcrumbs__list-item-separator"
    }, "/");
  };
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(function () {
    if (!hiddenListVisible) {
      return;
    }
    var hideHiddenMenuOnClickOutside = function hideHiddenMenuOnClickOutside(event) {
      var _hiddenListWrapperRef, _hiddenListWrapperRef2;
      var target = event.target;
      if ((_hiddenListWrapperRef = (_hiddenListWrapperRef2 = hiddenListWrapperRef.current) === null || _hiddenListWrapperRef2 === void 0 ? void 0 : _hiddenListWrapperRef2.contains(target)) !== null && _hiddenListWrapperRef !== void 0 ? _hiddenListWrapperRef : false) {
        return;
      }
      setHiddenListVisible(false);
    };
    window.document.body.addEventListener('click', hideHiddenMenuOnClickOutside, false);
    return function () {
      return window.document.body.removeEventListener('click', hideHiddenMenuOnClickOutside, false);
    };
  }, [hiddenListVisible, setHiddenListVisible, hiddenListWrapperRef]);
  if (loadedLocationsMap.some(function (loadedLocation) {
    return loadedLocation.parentLocationId !== 1 && !loadedLocation.location;
  })) {
    return null;
  }
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "c-breadcrumbs"
  }, renderHiddenList(), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "c-breadcrumbs__list-wrapper"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("ul", {
    className: "c-breadcrumbs__list"
  }, visibleItems.map(function (item, index) {
    var locationId = item.parentLocationId;
    var locationName = locationId === _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_2__.SYSTEM_ROOT_LOCATION_ID ? Translator.trans(/* @Desc("Root Location") */'breadcrumbs.root_location', {}, 'ibexa_universal_discovery_widget') : item.location.ContentInfo.Content.TranslatedName;
    var isLast = index === visibleItems.length - 1;
    var onClickHandler = goToLocation.bind(_this, locationId);
    var className = (0,_common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_3__.createCssClassNames)({
      'c-breadcrumbs__list-item': true,
      'c-breadcrumbs__list-item--last': isLast
    });
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("li", {
      key: locationId,
      onClick: onClickHandler,
      className: className
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("span", {
      className: "c-breadcrumbs__list-item-text"
    }, locationName), !isLast && renderSeparator());
  }))));
};
/* harmony default export */ __webpack_exports__["default"] = (Breadcrumbs);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/collapsible/collapsible.js":
/*!***************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/collapsible/collapsible.js ***!
  \***************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! prop-types */ "prop-types");
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(prop_types__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../../../common/helpers/css.class.names */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/helpers/css.class.names.js");
/* harmony import */ var _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_tooltips_helper__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! @ibexa-admin-ui/src/bundle/Resources/public/js/scripts/helpers/tooltips.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/tooltips.helper.js");
function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t.return && (u = t.return(), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }




var Collapsible = function Collapsible(_ref) {
  var _ref$isInitiallyExpan = _ref.isInitiallyExpanded,
    isInitiallyExpanded = _ref$isInitiallyExpan === void 0 ? false : _ref$isInitiallyExpan,
    title = _ref.title,
    children = _ref.children;
  var _useState = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(isInitiallyExpanded),
    _useState2 = _slicedToArray(_useState, 2),
    isExpanded = _useState2[0],
    setIsExpanded = _useState2[1];
  var className = (0,_common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_2__.createCssClassNames)({
    'c-collapsible': true,
    'c-collapsible--hidden': !isExpanded
  });
  var toggleCollapsed = function toggleCollapsed() {
    return setIsExpanded(function (prevState) {
      return !prevState;
    });
  };
  var initTooltipsRef = function initTooltipsRef(node) {
    (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_tooltips_helper__WEBPACK_IMPORTED_MODULE_3__.parse)(node);
  };
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: className,
    ref: initTooltipsRef
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "c-collapsible__title",
    onClick: toggleCollapsed
  }, title), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "c-collapsible__content"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "c-collapsible__content-wrapper"
  }, children)));
};
Collapsible.propTypes = {
  title: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().node).isRequired,
  children: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().node).isRequired,
  isInitiallyExpanded: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().bool)
};
/* harmony default export */ __webpack_exports__["default"] = (Collapsible);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/content-create-button/content.create.button.js":
/*!***********************************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/content-create-button/content.create.button.js ***!
  \***********************************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   ContentCreateButtonMenuItem: function() { return /* binding */ ContentCreateButtonMenuItem; }
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! prop-types */ "prop-types");
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(prop_types__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @ibexa-admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper.js");
/* harmony import */ var _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_tooltips_helper__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! @ibexa-admin-ui/src/bundle/Resources/public/js/scripts/helpers/tooltips.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/tooltips.helper.js");
/* harmony import */ var _common_icon_icon__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ../../../common/icon/icon */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/icon/icon.js");
/* harmony import */ var _universal_discovery_module__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ../../universal.discovery.module */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/universal.discovery.module.js");
function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t.return && (u = t.return(), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }






var ContentCreateButton = function ContentCreateButton(_ref) {
  var _selectedLocation, _contentTypeInfo$isCo;
  var _ref$isDisabled = _ref.isDisabled,
    isDisabled = _ref$isDisabled === void 0 ? false : _ref$isDisabled;
  var Translator = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_2__.getTranslator)();
  var _useContext = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_5__.MarkedLocationIdContext),
    _useContext2 = _slicedToArray(_useContext, 1),
    markedLocationId = _useContext2[0];
  var _useContext3 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_5__.LoadedLocationsMapContext),
    _useContext4 = _slicedToArray(_useContext3, 1),
    loadedLocationsMap = _useContext4[0];
  var _useContext5 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_5__.CreateContentWidgetContext),
    _useContext6 = _slicedToArray(_useContext5, 2),
    setCreateContentVisible = _useContext6[1];
  var _useContext7 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_5__.SelectedLocationsContext),
    _useContext8 = _slicedToArray(_useContext7, 1),
    selectedLocations = _useContext8[0];
  var _useContext9 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_5__.MultipleConfigContext),
    _useContext0 = _slicedToArray(_useContext9, 2),
    multiple = _useContext0[0],
    multipleItemsLimit = _useContext0[1];
  var _useContext1 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_5__.ContentOnTheFlyConfigContext),
    hidden = _useContext1.hidden,
    allowedLocations = _useContext1.allowedLocations;
  var contentTypesMap = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_5__.ContentTypesMapContext);
  var createLabel = Translator.trans(/* @Desc("Create") */'create_content.create', {}, 'ibexa_universal_discovery_widget');
  var toggleContentCreateVisibility = function toggleContentCreateVisibility() {
    (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_tooltips_helper__WEBPACK_IMPORTED_MODULE_3__.hideAll)();
    setCreateContentVisible(function (prevState) {
      return !prevState;
    });
  };
  var selectedLocation = loadedLocationsMap.find(function (loadedLocation) {
    return loadedLocation.parentLocationId === markedLocationId;
  });
  if (!selectedLocation && loadedLocationsMap.length) {
    selectedLocation = loadedLocationsMap[loadedLocationsMap.length - 1].subitems.find(function (subitem) {
      return subitem.location.id === markedLocationId;
    });
  }
  var contentTypeInfo = contentTypesMap[(_selectedLocation = selectedLocation) === null || _selectedLocation === void 0 || (_selectedLocation = _selectedLocation.location) === null || _selectedLocation === void 0 ? void 0 : _selectedLocation.ContentInfo.Content.ContentType._href];
  var isAllowedLocation = selectedLocation && (!allowedLocations || allowedLocations.includes(selectedLocation.parentLocationId));
  var hasAccess = !selectedLocation || !selectedLocation.permissions || selectedLocation.permissions && selectedLocation.permissions.create.hasAccess;
  var isLimitReached = multiple && multipleItemsLimit !== 0 && selectedLocations.length >= multipleItemsLimit;
  var isContainer = (_contentTypeInfo$isCo = contentTypeInfo === null || contentTypeInfo === void 0 ? void 0 : contentTypeInfo.isContainer) !== null && _contentTypeInfo$isCo !== void 0 ? _contentTypeInfo$isCo : true;
  if (hidden) {
    return null;
  }
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "c-content-create-button"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("button", {
    className: "c-content-create-button__btn btn ibexa-btn ibexa-btn--dark",
    disabled: isDisabled || !hasAccess || !isAllowedLocation || isLimitReached || !isContainer,
    onClick: toggleContentCreateVisibility,
    type: "button"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_common_icon_icon__WEBPACK_IMPORTED_MODULE_4__["default"], {
    name: "create",
    extraClasses: "ibexa-icon--small-medium"
  }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("span", {
    className: "ibexa-btn__label"
  }, createLabel)));
};
ContentCreateButton.propTypes = {
  isDisabled: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().bool)
};
var ContentCreateButtonMenuItem = {
  id: 'content-create-button',
  priority: 30,
  component: ContentCreateButton
};
/* harmony default export */ __webpack_exports__["default"] = (ContentCreateButton);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/content-create-widget/content.create.widget.js":
/*!***********************************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/content-create-widget/content.create.widget.js ***!
  \***********************************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../../../common/helpers/css.class.names */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/helpers/css.class.names.js");
/* harmony import */ var _common_icon_icon__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../../../common/icon/icon */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/icon/icon.js");
/* harmony import */ var _common_dropdown_dropdown__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../../../common/dropdown/dropdown */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/dropdown/dropdown.js");
/* harmony import */ var _universal_discovery_module__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ../../universal.discovery.module */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/universal.discovery.module.js");
/* harmony import */ var _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_tooltips_helper__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! @ibexa-admin-ui/src/bundle/Resources/public/js/scripts/helpers/tooltips.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/tooltips.helper.js");
/* harmony import */ var _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! @ibexa-admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper.js");
function _toConsumableArray(r) { return _arrayWithoutHoles(r) || _iterableToArray(r) || _unsupportedIterableToArray(r) || _nonIterableSpread(); }
function _nonIterableSpread() { throw new TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _iterableToArray(r) { if ("undefined" != typeof Symbol && null != r[Symbol.iterator] || null != r["@@iterator"]) return Array.from(r); }
function _arrayWithoutHoles(r) { if (Array.isArray(r)) return _arrayLikeToArray(r); }
function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t.return && (u = t.return(), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }







var MINIMUM_ITEMS_COUNT_FOR_SEARCH_TO_APPEAR = 10;
var ContentCreateWidget = function ContentCreateWidget() {
  var _selectedLocation$loc, _suggestionsStorage$s;
  var Translator = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_6__.getTranslator)();
  var adminUiConfig = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_6__.getAdminUiConfig)();
  var refContentTree = (0,react__WEBPACK_IMPORTED_MODULE_0__.useRef)(null);
  var dropdownListRef = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_4__.DropdownPortalRefContext);
  var _useContext = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_4__.MarkedLocationIdContext),
    _useContext2 = _slicedToArray(_useContext, 1),
    markedLocationId = _useContext2[0];
  var _useContext3 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_4__.LoadedLocationsMapContext),
    _useContext4 = _slicedToArray(_useContext3, 1),
    loadedLocationsMap = _useContext4[0];
  var _useContext5 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_4__.ContentOnTheFlyConfigContext),
    allowedLanguages = _useContext5.allowedLanguages,
    preselectedLanguage = _useContext5.preselectedLanguage,
    preselectedContentType = _useContext5.preselectedContentType;
  var allowedContentTypes = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_4__.AllowedContentTypesContext);
  var _useContext6 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_4__.SuggestionsStorageContext),
    _useContext7 = _slicedToArray(_useContext6, 1),
    suggestionsStorage = _useContext7[0];
  var languages = adminUiConfig.languages,
    contentTypes = adminUiConfig.contentTypes;
  var selectedLocation = loadedLocationsMap.find(function (loadedLocation) {
    return loadedLocation.parentLocationId === markedLocationId;
  });
  var mappedLanguages = languages.priority.map(function (languageCode) {
    return languages.mappings[languageCode];
  });
  var filteredLanguages = mappedLanguages.filter(function (language) {
    var userHasPermission = !selectedLocation || !selectedLocation.permissions || !selectedLocation.permissions.create.restrictedLanguageCodes.length || selectedLocation.permissions.create.restrictedLanguageCodes.includes(language.languageCode);
    var isAllowedLanguage = !allowedLanguages || allowedLanguages.includes(language.languageCode);
    return userHasPermission && isAllowedLanguage && language.enabled;
  });
  var _useState = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(''),
    _useState2 = _slicedToArray(_useState, 2),
    filterQuery = _useState2[0],
    setFilterQuery = _useState2[1];
  var firstLanguageCode = filteredLanguages.length ? filteredLanguages[0].languageCode : '';
  var _useState3 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(preselectedLanguage || firstLanguageCode),
    _useState4 = _slicedToArray(_useState3, 2),
    selectedLanguage = _useState4[0],
    setSelectedLanguage = _useState4[1];
  var _useState5 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(preselectedContentType),
    _useState6 = _slicedToArray(_useState5, 2),
    selectedContentType = _useState6[0],
    setSelectedContentType = _useState6[1];
  var _useState7 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(false),
    _useState8 = _slicedToArray(_useState7, 2),
    isSelectedSuggestion = _useState8[0],
    setIsSelectedSuggestion = _useState8[1];
  var _useContext8 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_4__.ActiveTabContext),
    _useContext9 = _slicedToArray(_useContext8, 2),
    setActiveTab = _useContext9[1];
  var _useContext0 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_4__.CreateContentWidgetContext),
    _useContext1 = _slicedToArray(_useContext0, 2),
    createContentVisible = _useContext1[0],
    setCreateContentVisible = _useContext1[1];
  var _useContext10 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_4__.ContentOnTheFlyDataContext),
    _useContext11 = _slicedToArray(_useContext10, 2),
    setContentOnTheFlyData = _useContext11[1];
  var close = function close() {
    setCreateContentVisible(false);
  };
  var updateFilterQuery = function updateFilterQuery(event) {
    var query = event.target.value.toLowerCase();
    setFilterQuery(query);
  };
  var updateSelectedLanguage = function updateSelectedLanguage(value) {
    return setSelectedLanguage(value);
  };
  var isConfirmDisabled = !selectedContentType || !selectedLanguage || markedLocationId === _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_6__.SYSTEM_ROOT_LOCATION_ID;
  var createContent = function createContent() {
    setContentOnTheFlyData({
      locationId: markedLocationId,
      languageCode: selectedLanguage,
      contentTypeIdentifier: selectedContentType
    });
    setActiveTab('content-create');
  };
  var createContentLabel = Translator.trans(/* @Desc("Create content") */'create_content.label', {}, 'ibexa_universal_discovery_widget');
  var selectLanguageLabel = Translator.trans(/* @Desc("Select a language") */'create_content.select_language', {}, 'ibexa_universal_discovery_widget');
  var createLabel = Translator.trans(/* @Desc("Create") */'create_content.create', {}, 'ibexa_universal_discovery_widget');
  var cancelLabel = Translator.trans(/* @Desc("Discard") */'content_create.cancel.label', {}, 'ibexa_universal_discovery_widget');
  var placeholder = Translator.trans(/* @Desc("Search by content type") */'content_create.placeholder', {}, 'ibexa_universal_discovery_widget');
  var filtersDescLabel = Translator.trans(/* @Desc("Select a content type from list") */'content.create.filters.desc', {}, 'ibexa_universal_discovery_widget');
  var createUnderLabel = Translator.trans(/* @Desc("Location: %location%") */'content.create.editing_details', {
    location: selectedLocation === null || selectedLocation === void 0 || (_selectedLocation$loc = selectedLocation.location) === null || _selectedLocation$loc === void 0 ? void 0 : _selectedLocation$loc.ContentInfo.Content.TranslatedName
  }, 'ibexa_universal_discovery_widget');
  var widgetClassName = (0,_common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_1__.createCssClassNames)({
    'ibexa-extra-actions': true,
    'ibexa-extra-actions--create': true,
    'ibexa-extra-actions--hidden': !createContentVisible,
    'c-content-create': true
  });
  var languageOptions = mappedLanguages.filter(function (language) {
    return language.enabled;
  }).map(function (language) {
    return {
      value: language.languageCode,
      label: language.name
    };
  });
  var contentTypesWithSuggestions = Object.entries(contentTypes);
  var suggestions = (_suggestionsStorage$s = suggestionsStorage[selectedLocation === null || selectedLocation === void 0 ? void 0 : selectedLocation.parentLocationId]) !== null && _suggestionsStorage$s !== void 0 ? _suggestionsStorage$s : [];
  if (suggestions) {
    contentTypesWithSuggestions.unshift(['Suggestions', suggestions.map(function (_ref) {
      var data = _ref.data;
      return data;
    })]);
  }
  var _useMemo = (0,react__WEBPACK_IMPORTED_MODULE_0__.useMemo)(function () {
      return contentTypesWithSuggestions.reduce(function (_ref2, _ref3) {
        var _selectedLocation$per, _selectedLocation$per2;
        var contentTypesToShowPrevious = _ref2.contentTypesToShow,
          allGroupsItemsCountPrevious = _ref2.allGroupsItemsCount;
        var _ref4 = _slicedToArray(_ref3, 2),
          groupName = _ref4[0],
          groupItems = _ref4[1];
        var restrictedContentTypeIds = (_selectedLocation$per = selectedLocation === null || selectedLocation === void 0 || (_selectedLocation$per2 = selectedLocation.permissions) === null || _selectedLocation$per2 === void 0 ? void 0 : _selectedLocation$per2.create.restrictedContentTypeIds) !== null && _selectedLocation$per !== void 0 ? _selectedLocation$per : [];
        var groupFilteredItems = _toConsumableArray(groupItems).filter(function (groupItem) {
          var hasNotPermission = restrictedContentTypeIds.length && !restrictedContentTypeIds.includes(groupItem.id.toString());
          var isNotAllowedContentType = allowedContentTypes && !allowedContentTypes.includes(groupItem.identifier);
          var isHiddenByConfig = groupItem.isHidden;
          return !hasNotPermission && !isNotAllowedContentType && !isHiddenByConfig;
        });
        var hasAnyItems = !!groupFilteredItems.length;
        if (!hasAnyItems) {
          return {
            contentTypesToShow: contentTypesToShowPrevious,
            allGroupsItemsCount: allGroupsItemsCountPrevious
          };
        }
        return {
          contentTypesToShow: [].concat(_toConsumableArray(contentTypesToShowPrevious), [[groupName, groupFilteredItems]]),
          allGroupsItemsCount: allGroupsItemsCountPrevious + groupFilteredItems.length
        };
      }, {
        contentTypesToShow: [],
        allGroupsItemsCount: 0
      });
    }, [contentTypesWithSuggestions, selectedLocation, allowedContentTypes]),
    contentTypesToShow = _useMemo.contentTypesToShow,
    allGroupsItemsCount = _useMemo.allGroupsItemsCount;
  var instantFilterInputWrapperClassName = (0,_common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_1__.createCssClassNames)({
    'ibexa-instant-filter__input-wrapper': true,
    'ibexa-instant-filter__input-wrapper--hidden': allGroupsItemsCount <= MINIMUM_ITEMS_COUNT_FOR_SEARCH_TO_APPEAR
  });
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(function () {
    setSelectedLanguage(preselectedLanguage || firstLanguageCode);
  }, [preselectedLanguage, firstLanguageCode]);
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(function () {
    if (!createContentVisible) {
      return;
    }
    setSelectedLanguage(preselectedLanguage !== null && preselectedLanguage !== void 0 ? preselectedLanguage : firstLanguageCode);
    setSelectedContentType(preselectedContentType);
    setIsSelectedSuggestion(false);
    setFilterQuery('');
  }, [createContentVisible]);
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(function () {
    (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_tooltips_helper__WEBPACK_IMPORTED_MODULE_5__.parse)(refContentTree.current);
  }, []);
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "ibexa-extra-actions-container"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "ibexa-extra-actions-container__backdrop",
    hidden: !createContentVisible,
    onClick: close
  }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: widgetClassName,
    ref: refContentTree
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "ibexa-extra-actions__header"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("h3", null, createContentLabel), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "ibexa-extra-actions__header-subtitle"
  }, createUnderLabel)), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "ibexa-extra-actions__content"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("label", {
    className: "ibexa-label ibexa-extra-actions__section-header"
  }, selectLanguageLabel), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "ibexa-extra-actions__section-content"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_common_dropdown_dropdown__WEBPACK_IMPORTED_MODULE_3__["default"], {
    dropdownListRef: dropdownListRef,
    onChange: updateSelectedLanguage,
    single: true,
    value: selectedLanguage,
    options: languageOptions,
    extraClasses: "c-udw-dropdown"
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "ibexa-extra-actions__section-content ibexa-extra-actions__section-content--content-type"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "ibexa-instant-filter"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: instantFilterInputWrapperClassName
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("input", {
    value: filterQuery,
    autoFocus: true,
    className: "ibexa-instant-filter__input ibexa-input ibexa-input--text form-control",
    type: "text",
    placeholder: placeholder,
    onChange: updateFilterQuery
  }))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "ibexa-instant-filter__desc"
  }, filtersDescLabel), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "ibexa-instant-filter__items"
  }, contentTypesToShow.map(function (_ref5, index) {
    var _ref6 = _slicedToArray(_ref5, 2),
      groupName = _ref6[0],
      groupItems = _ref6[1];
    var isSuggestionGroup = !!suggestions.length && index === 0;
    var visibleGroupItems = groupItems.filter(function (groupItem) {
      var isSearchedName = !filterQuery || groupItem.name.toLowerCase().includes(filterQuery);
      return isSearchedName;
    });
    if (visibleGroupItems.length === 0) {
      return null;
    }
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
      className: "ibexa-instant-filter__group",
      key: groupName
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
      className: "ibexa-instant-filter__group-name"
    }, groupName), visibleGroupItems.map(function (_ref7) {
      var name = _ref7.name,
        thumbnail = _ref7.thumbnail,
        identifier = _ref7.identifier;
      var className = (0,_common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_1__.createCssClassNames)({
        'ibexa-instant-filter__group-item': true,
        'ibexa-instant-filter__group-item--selected': identifier === selectedContentType && isSuggestionGroup === isSelectedSuggestion
      });
      var updateSelectedContentType = function updateSelectedContentType() {
        setSelectedContentType(identifier);
        setIsSelectedSuggestion(isSuggestionGroup);
      };
      return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
        key: identifier,
        className: className,
        onClick: updateSelectedContentType
      }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_common_icon_icon__WEBPACK_IMPORTED_MODULE_2__["default"], {
        customPath: thumbnail,
        extraClasses: "ibexa-icon--small-medium"
      }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
        className: "form-check"
      }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
        className: "ibexa-label ibexa-label--checkbox-radio form-check-label"
      }, name)));
    }));
  })))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "c-content-create__confirm-wrapper"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("button", {
    className: "c-content-create__confirm-button btn ibexa-btn ibexa-btn--primary",
    onClick: createContent,
    disabled: isConfirmDisabled,
    type: "button"
  }, createLabel), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("button", {
    className: "btn ibexa-btn ibexa-btn--secondary",
    onClick: close,
    type: "button"
  }, cancelLabel))));
};
/* harmony default export */ __webpack_exports__["default"] = (ContentCreateWidget);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/content-edit-button/content.edit.button.js":
/*!*******************************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/content-edit-button/content.edit.button.js ***!
  \*******************************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! prop-types */ "prop-types");
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(prop_types__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _common_icon_icon__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../../../common/icon/icon */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/icon/icon.js");
/* harmony import */ var _common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../../../common/helpers/css.class.names */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/helpers/css.class.names.js");
/* harmony import */ var _translation_selector_translation_selector__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ../translation-selector/translation.selector */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/translation-selector/translation.selector.js");
/* harmony import */ var _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! @ibexa-admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper.js");
/* harmony import */ var _services_universal_discovery_service__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! ../../services/universal.discovery.service */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/services/universal.discovery.service.js");
/* harmony import */ var _universal_discovery_module__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! ../..//universal.discovery.module */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/universal.discovery.module.js");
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








var ContentEditButton = function ContentEditButton(_ref) {
  var version = _ref.version,
    location = _ref.location,
    isDisabled = _ref.isDisabled,
    _ref$label = _ref.label,
    label = _ref$label === void 0 ? null : _ref$label;
  var Routing = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_5__.getRouting)();
  var adminUiConfig = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_5__.getAdminUiConfig)();
  var restInfo = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_7__.RestInfoContext);
  var allowRedirects = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_7__.AllowRedirectsContext);
  var _useContext = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_7__.EditOnTheFlyDataContext),
    _useContext2 = _slicedToArray(_useContext, 2),
    setEditOnTheFlyData = _useContext2[1];
  var _useContext3 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_7__.ActiveTabContext),
    _useContext4 = _slicedToArray(_useContext3, 2),
    setActiveTab = _useContext4[1];
  var contentTypesMap = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_7__.ContentTypesMapContext);
  var _useState = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(false),
    _useState2 = _slicedToArray(_useState, 2),
    isTranslationSelectorVisible = _useState2[0],
    setIsTranslationSelectorVisible = _useState2[1];
  var contentTypeInfo = contentTypesMap[location.ContentInfo.Content.ContentType._href];
  var isUserContentType = adminUiConfig.userContentTypes.includes(contentTypeInfo.identifier);
  var btnClassName = (0,_common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_3__.createCssClassNames)({
    'c-content-edit-button__btn btn ibexa-btn ibexa-btn--ghost': true,
    'ibexa-btn--no-text': label !== null
  });
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(function () {
    setIsTranslationSelectorVisible(false);
  }, [version]);
  var hideTranslationSelector = function hideTranslationSelector() {
    setIsTranslationSelectorVisible(false);
  };
  var toggleTranslationSelectorVisibility = function toggleTranslationSelectorVisibility() {
    var languageCodes = version.VersionInfo.languageCodes.split(',');
    if (languageCodes.length === 1) {
      editContent(languageCodes[0]);
    } else {
      setIsTranslationSelectorVisible(true);
    }
  };
  var redirectToContentEdit = function redirectToContentEdit(contentId, versionNo, language, locationId) {
    if (allowRedirects) {
      var href = isUserContentType ? Routing.generate('ibexa.user.update', {
        contentId: contentId,
        versionNo: versionNo,
        language: language
      }, true) : Routing.generate('ibexa.content.draft.edit', {
        contentId: contentId,
        versionNo: versionNo,
        language: language,
        locationId: locationId
      }, true);
      window.location.href = href;
      return;
    }
    setEditOnTheFlyData({
      contentId: contentId,
      versionNo: versionNo,
      languageCode: language,
      locationId: locationId
    });
    setActiveTab('content-edit');
  };
  var editContent = function editContent(languageCode) {
    var contentId = location.ContentInfo.Content._id;
    if (isUserContentType) {
      redirectToContentEdit(contentId, version.VersionInfo.versionNo, languageCode, location.id);
      return;
    }
    (0,_services_universal_discovery_service__WEBPACK_IMPORTED_MODULE_6__.createDraft)(_objectSpread(_objectSpread({}, restInfo), {}, {
      contentId: contentId
    }), function (response) {
      return redirectToContentEdit(contentId, response.Version.VersionInfo.versionNo, languageCode, location.id);
    });
  };
  var renderTranslationSelector = function renderTranslationSelector() {
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_translation_selector_translation_selector__WEBPACK_IMPORTED_MODULE_4__["default"], {
      hideTranslationSelector: hideTranslationSelector,
      selectTranslation: editContent,
      version: version,
      isOpen: isTranslationSelectorVisible && version
    });
  };
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "c-content-edit-button"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("button", {
    className: btnClassName,
    disabled: !version || isDisabled,
    onClick: toggleTranslationSelectorVisibility,
    "data-tooltip-container-selector": ".c-udw-tab",
    type: "button"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_common_icon_icon__WEBPACK_IMPORTED_MODULE_2__["default"], {
    name: "edit",
    extraClasses: "ibexa-icon--small-medium"
  }), label), renderTranslationSelector());
};
ContentEditButton.propTypes = {
  location: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().object).isRequired,
  version: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().object).isRequired,
  isDisabled: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().bool).isRequired,
  label: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().node)
};
/* harmony default export */ __webpack_exports__["default"] = (ContentEditButton);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/content-edit-button/selected.item.edit.button.js":
/*!*************************************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/content-edit-button/selected.item.edit.button.js ***!
  \*************************************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   SelectedItemEditMenuButton: function() { return /* binding */ SelectedItemEditMenuButton; }
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! prop-types */ "prop-types");
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(prop_types__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _content_edit_button_content_edit_button__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../content-edit-button/content.edit.button */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/content-edit-button/content.edit.button.js");



var SelectedItemEditButton = function SelectedItemEditButton(_ref) {
  var location = _ref.location,
    permissions = _ref.permissions;
  var hasAccess = permissions && permissions.edit.hasAccess;
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "c-selected-item-edit-button"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_content_edit_button_content_edit_button__WEBPACK_IMPORTED_MODULE_2__["default"], {
    version: location.ContentInfo.Content.CurrentVersion.Version,
    location: location,
    isDisabled: !hasAccess
  }));
};
SelectedItemEditButton.propTypes = {
  location: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().object).isRequired,
  permissions: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().object).isRequired
};
var SelectedItemEditMenuButton = {
  id: 'content-edit-button',
  priority: 30,
  component: SelectedItemEditButton
};
/* harmony default export */ __webpack_exports__["default"] = (SelectedItemEditButton);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/content-table/content.table.item.js":
/*!************************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/content-table/content.table.item.js ***!
  \************************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! prop-types */ "prop-types");
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(prop_types__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _toggle_selection_toggle_selection__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../toggle-selection/toggle.selection */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/toggle-selection/toggle.selection.js");
/* harmony import */ var _common_icon_icon__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../../../common/icon/icon */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/icon/icon.js");
/* harmony import */ var _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_timezone_helper__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! @ibexa-admin-ui/src/bundle/Resources/public/js/scripts/helpers/timezone.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/timezone.helper.js");
/* harmony import */ var _common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ../../../common/helpers/css.class.names */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/helpers/css.class.names.js");
/* harmony import */ var _services_universal_discovery_service__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! ../../services/universal.discovery.service */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/services/universal.discovery.service.js");
/* harmony import */ var _hooks_useSelectedLocationsHelpers__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! ../../hooks/useSelectedLocationsHelpers */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/hooks/useSelectedLocationsHelpers.js");
/* harmony import */ var _universal_discovery_module__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! ../../universal.discovery.module */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/universal.discovery.module.js");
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









var ContentTableItem = function ContentTableItem(_ref) {
  var location = _ref.location;
  var restInfo = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_8__.RestInfoContext);
  var _useContext = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_8__.CurrentViewContext),
    _useContext2 = _slicedToArray(_useContext, 1),
    currentView = _useContext2[0];
  var _useContext3 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_8__.SortingContext),
    _useContext4 = _slicedToArray(_useContext3, 1),
    sorting = _useContext4[0];
  var _useContext5 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_8__.SortOrderContext),
    _useContext6 = _slicedToArray(_useContext5, 1),
    sortOrder = _useContext6[0];
  var _useContext7 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_8__.LoadedLocationsMapContext),
    _useContext8 = _slicedToArray(_useContext7, 2),
    dispatchLoadedLocationsAction = _useContext8[1];
  var _useContext9 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_8__.MarkedLocationIdContext),
    _useContext0 = _slicedToArray(_useContext9, 2),
    markedLocationId = _useContext0[0],
    setMarkedLocationId = _useContext0[1];
  var contentTypesMap = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_8__.ContentTypesMapContext);
  var _useContext1 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_8__.SelectedLocationsContext),
    _useContext10 = _slicedToArray(_useContext1, 2),
    dispatchSelectedLocationsAction = _useContext10[1];
  var _useContext11 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_8__.MultipleConfigContext),
    _useContext12 = _slicedToArray(_useContext11, 1),
    multiple = _useContext12[0];
  var rootLocationId = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_8__.RootLocationIdContext);
  var contentTypeInfo = contentTypesMap[location.ContentInfo.Content.ContentType._href];
  var _useSelectedLocations = (0,_hooks_useSelectedLocationsHelpers__WEBPACK_IMPORTED_MODULE_7__.useSelectedLocationsHelpers)(),
    checkIsSelectable = _useSelectedLocations.checkIsSelectable,
    checkIsSelectionBlocked = _useSelectedLocations.checkIsSelectionBlocked,
    checkIsDeselectionBlocked = _useSelectedLocations.checkIsDeselectionBlocked;
  var isNotSelectable = !checkIsSelectable(location);
  var isSelectionBlocked = checkIsSelectionBlocked(location);
  var isDeselectionBlocked = checkIsDeselectionBlocked(location);
  var className = (0,_common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_5__.createCssClassNames)({
    'ibexa-table__row c-content-table-item': true,
    'c-content-table-item--marked': markedLocationId === location.id,
    'c-content-table-item--not-selectable': isNotSelectable
  });
  var markLocation = function markLocation(_ref2) {
    var nativeEvent = _ref2.nativeEvent;
    var isSelectionButtonClicked = nativeEvent.target.closest('.c-udw-toggle-selection');
    if (isSelectionButtonClicked) {
      return;
    }
    dispatchLoadedLocationsAction({
      type: 'SET_LOCATIONS',
      data: [{
        parentLocationId: null,
        count: 1,
        subitems: [{
          location: location
        }]
      }]
    });
    setMarkedLocationId(location.id);
    (0,_services_universal_discovery_service__WEBPACK_IMPORTED_MODULE_6__.loadAccordionData)(_objectSpread(_objectSpread({}, restInfo), {}, {
      parentLocationId: location.id,
      sortClause: sorting,
      sortOrder: sortOrder,
      gridView: currentView === 'grid',
      rootLocationId: rootLocationId
    }), function (locationsMap) {
      dispatchLoadedLocationsAction({
        type: 'SET_LOCATIONS',
        data: locationsMap
      });
    });
    if (!multiple) {
      dispatchSelectedLocationsAction({
        type: 'CLEAR_SELECTED_LOCATIONS'
      });
      if (!isNotSelectable) {
        dispatchSelectedLocationsAction({
          type: 'ADD_SELECTED_LOCATION',
          location: location
        });
      }
    }
  };
  var renderToggleSelection = function renderToggleSelection() {
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_toggle_selection_toggle_selection__WEBPACK_IMPORTED_MODULE_2__["default"], {
      location: location,
      multiple: multiple,
      isDisabled: isSelectionBlocked || isDeselectionBlocked,
      isHidden: isNotSelectable
    });
  };
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("tr", {
    className: className,
    onClick: markLocation
  }, multiple && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("td", {
    className: "ibexa-table__cell ibexa-table__cell--has-checkbox"
  }, renderToggleSelection()), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("td", {
    className: "ibexa-table__cell c-content-table-item__icon-wrapper"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_common_icon_icon__WEBPACK_IMPORTED_MODULE_3__["default"], {
    extraClasses: "ibexa-icon--small-medium",
    customPath: contentTypeInfo.thumbnail
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("td", {
    className: "ibexa-table__cell"
  }, location.ContentInfo.Content.TranslatedName), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("td", {
    className: "ibexa-table__cell"
  }, (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_timezone_helper__WEBPACK_IMPORTED_MODULE_4__.formatShortDateTime)(new Date(location.ContentInfo.Content.lastModificationDate))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("td", {
    className: "ibexa-table__cell"
  }, contentTypeInfo.name));
};
ContentTableItem.propTypes = {
  location: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().object).isRequired
};
/* harmony default export */ __webpack_exports__["default"] = (ContentTableItem);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/content-table/content.table.js":
/*!*******************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/content-table/content.table.js ***!
  \*******************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! prop-types */ "prop-types");
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(prop_types__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _content_table_item__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./content.table.item */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/content-table/content.table.item.js");
/* harmony import */ var _common_pagination_pagination__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../../../common/pagination/pagination */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/pagination/pagination.js");
/* harmony import */ var _universal_discovery_module__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ../../universal.discovery.module */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/universal.discovery.module.js");
/* harmony import */ var _Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ../../../../../../Resources/public/js/scripts/helpers/context.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper.js");
/* harmony import */ var _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_tooltips_helper__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! @ibexa-admin-ui/src/bundle/Resources/public/js/scripts/helpers/tooltips.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/tooltips.helper.js");
function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t.return && (u = t.return(), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }







var ContentTable = function ContentTable(_ref) {
  var count = _ref.count,
    itemsPerPage = _ref.itemsPerPage,
    items = _ref.items,
    activePageIndex = _ref.activePageIndex,
    _ref$title = _ref.title,
    title = _ref$title === void 0 ? '' : _ref$title,
    onPageChange = _ref.onPageChange,
    _ref$renderCustomHead = _ref.renderCustomHeader,
    renderCustomHeader = _ref$renderCustomHead === void 0 ? null : _ref$renderCustomHead;
  var Translator = (0,_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_5__.getTranslator)();
  var _useContext = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_4__.MultipleConfigContext),
    _useContext2 = _slicedToArray(_useContext, 1),
    multiple = _useContext2[0];
  var refContentTable = (0,react__WEBPACK_IMPORTED_MODULE_0__.useRef)(null);
  var nameLabel = Translator.trans(/* @Desc("Name") */'content_table.name', {}, 'ibexa_universal_discovery_widget');
  var modifiedLabel = Translator.trans(/* @Desc("Modified") */'content_table.modified', {}, 'ibexa_universal_discovery_widget');
  var contentTypeLabel = Translator.trans(/* @Desc("Content type") */'content_table.content_type', {}, 'ibexa_universal_discovery_widget');
  var renderHeaderCell = function renderHeaderCell(label) {
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("th", {
      className: "ibexa-table__header-cell"
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("span", {
      className: "ibexa-table__header-cell-text-wrapper"
    }, label));
  };
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(function () {
    (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_tooltips_helper__WEBPACK_IMPORTED_MODULE_6__.parse)(refContentTable.current);
  }, []);
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "c-content-table",
    ref: refContentTable
  }, renderCustomHeader ? renderCustomHeader() : /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "ibexa-table-header"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "ibexa-table-header__headline"
  }, title)), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "ibexa-scrollable-wrapper"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("table", {
    className: "ibexa-table table"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("thead", null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("tr", {
    className: "ibexa-table__head-row"
  }, multiple && renderHeaderCell(), renderHeaderCell(), renderHeaderCell(nameLabel), renderHeaderCell(modifiedLabel), renderHeaderCell(contentTypeLabel))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("tbody", {
    className: "ibexa-table__body"
  }, items.map(function (item) {
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_content_table_item__WEBPACK_IMPORTED_MODULE_2__["default"], {
      key: item.id,
      location: item
    });
  })))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "c-content-table__pagination"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_common_pagination_pagination__WEBPACK_IMPORTED_MODULE_3__["default"], {
    proximity: 1,
    itemsPerPage: itemsPerPage,
    activePageIndex: activePageIndex,
    totalCount: count,
    onPageChange: onPageChange,
    disabled: false
  })));
};
ContentTable.propTypes = {
  count: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().number).isRequired,
  itemsPerPage: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().number).isRequired,
  activePageIndex: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().number).isRequired,
  items: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().array).isRequired,
  title: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string),
  onPageChange: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().func).isRequired,
  renderCustomHeader: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().func)
};
/* harmony default export */ __webpack_exports__["default"] = (ContentTable);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/content-type-selector/content.type.selector.js":
/*!***********************************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/content-type-selector/content.type.selector.js ***!
  \***********************************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _search_search__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../search/search */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/search/search.js");
/* harmony import */ var _universal_discovery_module__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../../universal.discovery.module */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/universal.discovery.module.js");
/* harmony import */ var _collapsible_collapsible__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../collapsible/collapsible */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/collapsible/collapsible.js");
/* harmony import */ var _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! @ibexa-admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper.js");
function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t.return && (u = t.return(), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }





var ContentTypeSelector = function ContentTypeSelector() {
  var adminUiConfig = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_4__.getAdminUiConfig)();
  var contentTypesMap = adminUiConfig.contentTypes;
  var allowedContentTypes = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_2__.AllowedContentTypesContext);
  var _useContext = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_search_search__WEBPACK_IMPORTED_MODULE_1__.SelectedContentTypesContext),
    _useContext2 = _slicedToArray(_useContext, 2),
    selectedContentTypes = _useContext2[0],
    dispatchSelectedContentTypesAction = _useContext2[1];
  var getContentTypeGroupTitle = function getContentTypeGroupTitle(contentTypeGroup) {
    return "".concat(contentTypeGroup.charAt(0).toUpperCase()).concat(contentTypeGroup.slice(1));
  };
  var handleContentTypeSelect = function handleContentTypeSelect(_ref) {
    var nativeEvent = _ref.nativeEvent;
    var contentTypeIdentifier = nativeEvent.target.dataset.contentTypeIdentifier;
    var action = {
      contentTypeIdentifier: contentTypeIdentifier
    };
    action.type = selectedContentTypes.includes(contentTypeIdentifier) ? 'REMOVE_CONTENT_TYPE' : 'ADD_CONTENT_TYPE';
    dispatchSelectedContentTypesAction(action);
  };
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement((react__WEBPACK_IMPORTED_MODULE_0___default().Fragment), null, Object.entries(contentTypesMap).map(function (_ref2) {
    var _ref3 = _slicedToArray(_ref2, 2),
      contentTypeGroup = _ref3[0],
      contentTypes = _ref3[1];
    var isHiddenGroup = contentTypes.every(function (contentType) {
      return allowedContentTypes && !allowedContentTypes.includes(contentType.identifier);
    });
    if (isHiddenGroup) {
      return null;
    }
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_collapsible_collapsible__WEBPACK_IMPORTED_MODULE_3__["default"], {
      key: contentTypeGroup,
      title: getContentTypeGroupTitle(contentTypeGroup)
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("ul", {
      className: "c-content-type-selector-list"
    }, contentTypes.map(function (contentType) {
      var isHidden = allowedContentTypes && !allowedContentTypes.includes(contentType.identifier);
      if (isHidden) {
        return null;
      }
      return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("li", {
        key: contentType.identifier,
        className: "c-content-type-selector-list__item"
      }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
        className: "form-check form-check-inline"
      }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("input", {
        type: "checkbox",
        id: "ibexa-search-content-type-".concat(contentType.identifier),
        className: "ibexa-input ibexa-input--checkbox form-check-input",
        value: contentType.identifier,
        "data-content-type-identifier": contentType.identifier,
        onChange: handleContentTypeSelect,
        checked: selectedContentTypes.includes(contentType.identifier)
      }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("label", {
        className: "checkbox-inline form-check-label",
        htmlFor: "ibexa-search-content-type-".concat(contentType.identifier),
        title: contentType.name,
        "data-tooltip-container-selector": ".c-udw-tab"
      }, contentType.name)));
    })));
  }));
};
/* harmony default export */ __webpack_exports__["default"] = (ContentTypeSelector);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/filters/filters.js":
/*!*******************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/filters/filters.js ***!
  \*******************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var react_dom__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! react-dom */ "react-dom");
/* harmony import */ var react_dom__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(react_dom__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! prop-types */ "prop-types");
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_2___default = /*#__PURE__*/__webpack_require__.n(prop_types__WEBPACK_IMPORTED_MODULE_2__);
/* harmony import */ var _filters_panel__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./filters.panel */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/filters/filters.panel.js");
/* harmony import */ var _filters_row__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ./filters.row */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/filters/filters.row.js");
/* harmony import */ var _search_search__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ../search/search */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/search/search.js");
/* harmony import */ var _universal_discovery_module__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! ../../universal.discovery.module */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/universal.discovery.module.js");
/* harmony import */ var _common_dropdown_dropdown__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! ../../../common/dropdown/dropdown */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/dropdown/dropdown.js");
/* harmony import */ var _content_type_selector_content_type_selector__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! ../content-type-selector/content.type.selector */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/content-type-selector/content.type.selector.js");
/* harmony import */ var _common_icon_icon__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(/*! ../../../common/icon/icon */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/icon/icon.js");
/* harmony import */ var _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_location_helper__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(/*! @ibexa-admin-ui/src/bundle/Resources/public/js/scripts/helpers/location.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/location.helper.js");
/* harmony import */ var _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__(/*! @ibexa-admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper.js");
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












var Filters = function Filters(_ref) {
  var search = _ref.search;
  var Translator = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_11__.getTranslator)();
  var adminUiConfig = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_11__.getAdminUiConfig)();
  var _useContext = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_search_search__WEBPACK_IMPORTED_MODULE_5__.SelectedContentTypesContext),
    _useContext2 = _slicedToArray(_useContext, 2),
    selectedContentTypes = _useContext2[0],
    dispatchSelectedContentTypesAction = _useContext2[1];
  var _useContext3 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_search_search__WEBPACK_IMPORTED_MODULE_5__.SelectedSectionContext),
    _useContext4 = _slicedToArray(_useContext3, 2),
    selectedSection = _useContext4[0],
    setSelectedSection = _useContext4[1];
  var _useContext5 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_search_search__WEBPACK_IMPORTED_MODULE_5__.SelectedSubtreeContext),
    _useContext6 = _slicedToArray(_useContext5, 2),
    selectedSubtree = _useContext6[0],
    setSelectedSubtree = _useContext6[1];
  var _useContext7 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_search_search__WEBPACK_IMPORTED_MODULE_5__.SelectedLanguageContext),
    _useContext8 = _slicedToArray(_useContext7, 2),
    selectedLanguage = _useContext8[0],
    setSelectedLanguage = _useContext8[1];
  var _useContext9 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_search_search__WEBPACK_IMPORTED_MODULE_5__.SelectedSubtreeBreadcrumbsContext),
    _useContext0 = _slicedToArray(_useContext9, 2),
    selectedSubtreeBreadcrumbs = _useContext0[0],
    setSelectedSubtreeBreadcrumbs = _useContext0[1];
  var prevSelectedLanguage = (0,react__WEBPACK_IMPORTED_MODULE_0__.useRef)(selectedLanguage);
  var dropdownListRef = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_6__.DropdownPortalRefContext);
  var _useState = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(false),
    _useState2 = _slicedToArray(_useState, 2),
    filtersCleared = _useState2[0],
    setFiltersCleared = _useState2[1];
  var _useState3 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(false),
    _useState4 = _slicedToArray(_useState3, 2),
    isNestedUdwOpened = _useState4[0],
    setIsNestedUdwOpened = _useState4[1];
  var filterSubtreeUdwConfig = JSON.parse(window.document.querySelector('#react-udw').dataset.filterSubtreeUdwConfig);
  var handleNestedUdwConfirm = function handleNestedUdwConfirm(items) {
    var _items = _slicedToArray(items, 1),
      pathString = _items[0].pathString;
    (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_location_helper__WEBPACK_IMPORTED_MODULE_10__.findLocationsByIds)((0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_location_helper__WEBPACK_IMPORTED_MODULE_10__.removeRootFromPathString)(pathString), function (locations) {
      return setSelectedSubtreeBreadcrumbs((0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_location_helper__WEBPACK_IMPORTED_MODULE_10__.buildLocationsBreadcrumbs)(locations), pathString);
    });
    setSelectedSubtree(pathString);
    setIsNestedUdwOpened(false);
  };
  var nestedUdwConfig = _objectSpread({
    onConfirm: handleNestedUdwConfirm,
    onCancel: function onCancel() {
      return setIsNestedUdwOpened(false);
    },
    tabs: adminUiConfig.universalDiscoveryWidget.tabs,
    title: 'Browsing content'
  }, filterSubtreeUdwConfig);
  var nestedUdwContainer = (0,react__WEBPACK_IMPORTED_MODULE_0__.useRef)(window.document.createElement('div'));
  var updateSelectedLanguage = function updateSelectedLanguage(value) {
    return setSelectedLanguage(value);
  };
  var clearFilters = function clearFilters() {
    dispatchSelectedContentTypesAction({
      type: 'CLEAR_CONTENT_TYPES'
    });
    setSelectedSection('');
    clearSelectedSubtree();
    setFiltersCleared(true);
  };
  var clearSelectedSubtree = function clearSelectedSubtree() {
    setSelectedSubtree('');
    setSelectedSubtreeBreadcrumbs('');
  };
  var updateSection = function updateSection(value) {
    return setSelectedSection(value);
  };
  var makeSearch = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(function () {
    prevSelectedLanguage.current = selectedLanguage;
    search();
  }, [search, selectedLanguage]);
  var isApplyButtonEnabled = !!selectedContentTypes.length || !!selectedSection || !!selectedSubtree || prevSelectedLanguage.current !== selectedLanguage;
  var renderSubtreeBreadcrumbs = function renderSubtreeBreadcrumbs() {
    if (!selectedSubtreeBreadcrumbs) {
      return null;
    }
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
      className: "ibexa-tag-view-select__selected-list"
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
      className: "ibexa-tag-view-select__selected-item-tag"
    }, selectedSubtreeBreadcrumbs, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("button", {
      type: "button",
      className: "btn ibexa-tag-view-select__selected-item-tag-remove-btn",
      onClick: clearSelectedSubtree
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_common_icon_icon__WEBPACK_IMPORTED_MODULE_9__["default"], {
      name: "discard",
      extraClasses: "ibexa-icon--tiny"
    }))));
  };
  var renderSelectContentButton = function renderSelectContentButton() {
    var selectLabel = Translator.trans(/* @Desc("Select content") */'filters.tag_view_select.select', {}, 'ibexa_universal_discovery_widget');
    var changeLabel = Translator.trans(/* @Desc("Change content") */'filters.tag_view_change.select', {}, 'ibexa_universal_discovery_widget');
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("button", {
      className: "ibexa-tag-view-select__btn-select-path btn ibexa-btn ibexa-btn--secondary ibexa-btn--small",
      type: "button",
      onClick: function onClick() {
        return setIsNestedUdwOpened(true);
      }
    }, selectedSubtree ? changeLabel : selectLabel);
  };
  var languageLabel = Translator.trans(/* @Desc("Language") */'filters.language', {}, 'ibexa_universal_discovery_widget');
  var sectionLabel = Translator.trans(/* @Desc("Section") */'filters.section', {}, 'ibexa_universal_discovery_widget');
  var subtreeLabel = Translator.trans(/* @Desc("Subtree") */'filters.subtree', {}, 'ibexa_universal_discovery_widget');
  var languageOptions = Object.values(adminUiConfig.languages.mappings).filter(function (language) {
    return language.enabled;
  }).map(function (language) {
    return {
      value: language.languageCode,
      label: language.name
    };
  });
  var sectionOptions = Object.entries(adminUiConfig.sections).map(function (_ref2) {
    var _ref3 = _slicedToArray(_ref2, 2),
      sectionIdentifier = _ref3[0],
      sectionName = _ref3[1];
    return {
      value: sectionIdentifier,
      label: sectionName
    };
  });
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(function () {
    if (filtersCleared) {
      setFiltersCleared(false);
      makeSearch();
    }
  }, [filtersCleared, makeSearch]);
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(function () {
    window.document.body.append(nestedUdwContainer.current);
    return function () {
      nestedUdwContainer.current.remove();
    };
  });
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement((react__WEBPACK_IMPORTED_MODULE_0___default().Fragment), null, isNestedUdwOpened && /*#__PURE__*/react_dom__WEBPACK_IMPORTED_MODULE_1___default().createPortal(/*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_6__["default"], nestedUdwConfig), nestedUdwContainer.current), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_filters_panel__WEBPACK_IMPORTED_MODULE_3__["default"], {
    isApplyButtonEnabled: isApplyButtonEnabled,
    makeSearch: makeSearch,
    clearFilters: clearFilters
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_filters_row__WEBPACK_IMPORTED_MODULE_4__["default"], {
    title: languageLabel,
    extraClasses: "c-filters-row--language"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_common_dropdown_dropdown__WEBPACK_IMPORTED_MODULE_7__["default"], {
    dropdownListRef: dropdownListRef,
    single: true,
    onChange: updateSelectedLanguage,
    value: selectedLanguage,
    options: languageOptions,
    extraClasses: "ibexa-dropdown--small c-udw-dropdown"
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_content_type_selector_content_type_selector__WEBPACK_IMPORTED_MODULE_8__["default"], null), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_filters_row__WEBPACK_IMPORTED_MODULE_4__["default"], {
    title: sectionLabel
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_common_dropdown_dropdown__WEBPACK_IMPORTED_MODULE_7__["default"], {
    dropdownListRef: dropdownListRef,
    single: true,
    onChange: updateSection,
    value: selectedSection,
    options: sectionOptions,
    extraClasses: "ibexa-dropdown--small c-udw-dropdown"
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_filters_row__WEBPACK_IMPORTED_MODULE_4__["default"], {
    title: subtreeLabel
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "ibexa-tag-view-select"
  }, renderSubtreeBreadcrumbs(), renderSelectContentButton()))));
};
Filters.propTypes = {
  search: (prop_types__WEBPACK_IMPORTED_MODULE_2___default().func).isRequired
};
/* harmony default export */ __webpack_exports__["default"] = (Filters);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/filters/filters.panel.js":
/*!*************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/filters/filters.panel.js ***!
  \*************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! prop-types */ "prop-types");
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(prop_types__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @ibexa-admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper.js");



var FiltersPanel = function FiltersPanel(_ref) {
  var _ref$children = _ref.children,
    children = _ref$children === void 0 ? null : _ref$children,
    isApplyButtonEnabled = _ref.isApplyButtonEnabled,
    makeSearch = _ref.makeSearch,
    clearFilters = _ref.clearFilters,
    _ref$containerRef = _ref.containerRef,
    containerRef = _ref$containerRef === void 0 ? null : _ref$containerRef;
  var Translator = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_2__.getTranslator)();
  var filtersLabel = Translator.trans(/* @Desc("Filters") */'filters.title', {}, 'ibexa_universal_discovery_widget');
  var clearLabel = Translator.trans(/* @Desc("Clear") */'filters.clear', {}, 'ibexa_universal_discovery_widget');
  var applyLabel = Translator.trans(/* @Desc("Apply") */'filters.apply', {}, 'ibexa_universal_discovery_widget');
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "c-filters-panel",
    ref: containerRef
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "c-filters-panel__header"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "c-filters-panel__header-content"
  }, filtersLabel), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "c-filters-panel__header-actions"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("button", {
    className: "btn ibexa-btn ibexa-btn--ghost ibexa-btn--small",
    type: "button",
    onClick: clearFilters
  }, clearLabel), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("button", {
    type: "button",
    className: "btn ibexa-btn ibexa-btn--secondary ibexa-btn--small ibexa-btn--apply",
    onClick: makeSearch,
    disabled: !isApplyButtonEnabled
  }, applyLabel))), children);
};
FiltersPanel.propTypes = {
  children: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().node),
  isApplyButtonEnabled: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().bool).isRequired,
  makeSearch: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().func).isRequired,
  clearFilters: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().func).isRequired,
  containerRef: prop_types__WEBPACK_IMPORTED_MODULE_1___default().shape({
    current: prop_types__WEBPACK_IMPORTED_MODULE_1___default().instanceOf(Element)
  })
};
/* harmony default export */ __webpack_exports__["default"] = (FiltersPanel);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/filters/filters.row.js":
/*!***********************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/filters/filters.row.js ***!
  \***********************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! prop-types */ "prop-types");
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(prop_types__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../../../common/helpers/css.class.names */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/helpers/css.class.names.js");
function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function _defineProperty(e, r, t) { return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, { value: t, enumerable: !0, configurable: !0, writable: !0 }) : e[r] = t, e; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == _typeof(i) ? i : i + ""; }
function _toPrimitive(t, r) { if ("object" != _typeof(t) || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r || "default"); if ("object" != _typeof(i)) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }



var FiltersRow = function FiltersRow(_ref) {
  var children = _ref.children,
    title = _ref.title,
    _ref$extraClasses = _ref.extraClasses,
    extraClasses = _ref$extraClasses === void 0 ? '' : _ref$extraClasses;
  var className = (0,_common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_2__.createCssClassNames)(_defineProperty({
    'c-filters-row': true
  }, extraClasses, true));
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: className
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "c-filters-row__title"
  }, title), children);
};
FiltersRow.propTypes = {
  children: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().node).isRequired,
  title: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string).isRequired,
  extraClasses: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string)
};
/* harmony default export */ __webpack_exports__["default"] = (FiltersRow);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/finder/finder.branch.js":
/*!************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/finder/finder.branch.js ***!
  \************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! prop-types */ "prop-types");
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(prop_types__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _finder_leaf__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./finder.leaf */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/finder/finder.leaf.js");
/* harmony import */ var _common_icon_icon__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../../../common/icon/icon */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/icon/icon.js");
/* harmony import */ var _common_spinner_spinner__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ../../../common/spinner/spinner */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/spinner/spinner.js");
/* harmony import */ var _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_icon_helper_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! @ibexa-admin-ui/src/bundle/Resources/public/js/scripts/helpers/icon.helper.js */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/icon.helper.js");
/* harmony import */ var _common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! ../../../common/helpers/css.class.names */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/helpers/css.class.names.js");
/* harmony import */ var _hooks_useFindLocationsByParentLocationIdFetch__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! ../../hooks/useFindLocationsByParentLocationIdFetch */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/hooks/useFindLocationsByParentLocationIdFetch.js");
/* harmony import */ var _universal_discovery_module__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! ../../universal.discovery.module */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/universal.discovery.module.js");
function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function _toConsumableArray(r) { return _arrayWithoutHoles(r) || _iterableToArray(r) || _unsupportedIterableToArray(r) || _nonIterableSpread(); }
function _nonIterableSpread() { throw new TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _iterableToArray(r) { if ("undefined" != typeof Symbol && null != r[Symbol.iterator] || null != r["@@iterator"]) return Array.from(r); }
function _arrayWithoutHoles(r) { if (Array.isArray(r)) return _arrayLikeToArray(r); }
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









var CLASS_IS_BRANCH_RESIZING = 'ibexa-is-branch-resizing';
var SCROLL_OFFSET = 200;
var FinderBranch = function FinderBranch(_ref) {
  var locationData = _ref.locationData,
    _ref$itemsPerPage = _ref.itemsPerPage,
    itemsPerPage = _ref$itemsPerPage === void 0 ? 50 : _ref$itemsPerPage;
  var _useState = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(0),
    _useState2 = _slicedToArray(_useState, 2),
    offset = _useState2[0],
    setOffset = _useState2[1];
  var _useState3 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(0),
    _useState4 = _slicedToArray(_useState3, 2),
    branchWidth = _useState4[0],
    setBranchWidth = _useState4[1];
  var _useContext = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_8__.LoadedLocationsMapContext),
    _useContext2 = _slicedToArray(_useContext, 2),
    loadedLocationsMap = _useContext2[0],
    dispatchLoadedLocationsAction = _useContext2[1];
  var _useContext3 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_8__.SortingContext),
    _useContext4 = _slicedToArray(_useContext3, 1),
    sorting = _useContext4[0];
  var _useContext5 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_8__.SortOrderContext),
    _useContext6 = _slicedToArray(_useContext5, 1),
    sortOrder = _useContext6[0];
  var contentTypesMap = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_8__.ContentTypesMapContext);
  var _useContext7 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_8__.MarkedLocationIdContext),
    _useContext8 = _slicedToArray(_useContext7, 1),
    markedLocationId = _useContext8[0];
  var branchRef = (0,react__WEBPACK_IMPORTED_MODULE_0__.useRef)(null);
  var sortingOptions = _universal_discovery_module__WEBPACK_IMPORTED_MODULE_8__.SORTING_OPTIONS.find(function (option) {
    return option.sortClause === sorting;
  });
  var _useFindLocationsByPa = (0,_hooks_useFindLocationsByParentLocationIdFetch__WEBPACK_IMPORTED_MODULE_7__.useFindLocationsByParentLocationIdFetch)(locationData, {
      sortClause: sortingOptions.sortClause,
      sortOrder: sortOrder
    }, itemsPerPage, offset),
    _useFindLocationsByPa2 = _slicedToArray(_useFindLocationsByPa, 2),
    loadedLocations = _useFindLocationsByPa2[0],
    isLoading = _useFindLocationsByPa2[1];
  var subitems = locationData.subitems,
    collapsed = locationData.collapsed;
  var resizeStartPositionX = 0;
  var branchCurrentWidth = 0;
  var loadMore = function loadMore(_ref2) {
    var target = _ref2.target;
    var areAllItemsLoaded = locationData.subitems.length >= locationData.totalCount;
    var isOffsetReached = target.scrollHeight - target.clientHeight - target.scrollTop < SCROLL_OFFSET;
    if (areAllItemsLoaded || !isOffsetReached || isLoading) {
      return;
    }
    setOffset(Math.min(offset + itemsPerPage, locationData.totalCount));
  };
  var expandBranch = function expandBranch() {
    dispatchLoadedLocationsAction({
      type: 'UPDATE_LOCATIONS',
      data: _objectSpread(_objectSpread({}, locationData), {}, {
        collapsed: false
      })
    });
  };
  var changeBranchWidth = function changeBranchWidth(_ref3) {
    var clientX = _ref3.clientX;
    var newBranchWidth = branchCurrentWidth + (clientX - resizeStartPositionX);
    if (newBranchWidth < 50) {
      dispatchLoadedLocationsAction({
        type: 'UPDATE_LOCATIONS',
        data: _objectSpread(_objectSpread({}, locationData), {}, {
          collapsed: true
        })
      });
      newBranchWidth = 0;
      _removeResizeListeners();
    }
    setBranchWidth(newBranchWidth);
  };
  var _removeResizeListeners = function removeResizeListeners() {
    window.document.removeEventListener('mousemove', changeBranchWidth);
    window.document.removeEventListener('mouseup', _removeResizeListeners);
    window.document.body.classList.remove(CLASS_IS_BRANCH_RESIZING);
  };
  var addResizeListeners = function addResizeListeners(_ref4) {
    var nativeEvent = _ref4.nativeEvent;
    resizeStartPositionX = nativeEvent.clientX;
    branchCurrentWidth = branchRef.current.getBoundingClientRect().width;
    window.document.addEventListener('mousemove', changeBranchWidth, false);
    window.document.addEventListener('mouseup', _removeResizeListeners, false);
    window.document.body.classList.add(CLASS_IS_BRANCH_RESIZING);
  };
  var renderCollapsedBranch = function renderCollapsedBranch() {
    if (!collapsed) {
      return null;
    }
    var selectedLocation = subitems.find(function (subitem) {
      return loadedLocationsMap.find(function (loadedLocation) {
        return loadedLocation.parentLocationId === subitem.location.id;
      }) || subitem.location.id === markedLocationId;
    });
    var contentName = selectedLocation ? selectedLocation.location.ContentInfo.Content.TranslatedName : '';
    var iconPath = locationData.location ? contentTypesMap[locationData.location.ContentInfo.Content.ContentType._href].thumbnail : (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_icon_helper_js__WEBPACK_IMPORTED_MODULE_5__.getIconPath)('folder');
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
      className: "c-finder-branch__info-wrapper"
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("span", {
      className: "c-finder-branch__icon-wrapper"
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_common_icon_icon__WEBPACK_IMPORTED_MODULE_3__["default"], {
      extraClasses: "ibexa-icon--small-medium",
      customPath: iconPath
    })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("span", {
      className: "c-finder-branch__name"
    }, contentName));
  };
  var renderDragHandler = function renderDragHandler() {
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
      className: "c-finder-branch__resize-handler",
      onMouseDown: addResizeListeners
    });
  };
  var renderSubitems = function renderSubitems() {
    if (collapsed) {
      return null;
    }
    var width = branchWidth ? branchWidth : null;
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(react__WEBPACK_IMPORTED_MODULE_0__.Fragment, null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
      className: "c-finder-branch__items-wrapper",
      onScroll: loadMore,
      style: {
        width: width
      }
    }, subitems.map(function (_ref5) {
      var location = _ref5.location;
      return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_finder_leaf__WEBPACK_IMPORTED_MODULE_2__["default"], {
        key: location.id,
        location: location
      });
    }), renderLoadingSpinner()), renderDragHandler());
  };
  var renderLoadingSpinner = function renderLoadingSpinner() {
    if (!isLoading) {
      return;
    }
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
      className: "c-finder-branch__loading-spinner-wrapper"
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_common_spinner_spinner__WEBPACK_IMPORTED_MODULE_4__["default"], null));
  };
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(function () {
    setOffset(0);
  }, [sortingOptions.sortClause, sortOrder]);
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(function () {
    if (loadedLocations.subitems) {
      var data = _objectSpread(_objectSpread(_objectSpread({}, locationData), loadedLocations), {}, {
        subitems: [].concat(_toConsumableArray(locationData.subitems), _toConsumableArray(loadedLocations.subitems))
      });
      dispatchLoadedLocationsAction({
        type: 'UPDATE_LOCATIONS',
        data: data
      });
    }
  }, [loadedLocations, dispatchLoadedLocationsAction, isLoading]);
  if (!subitems.length && !collapsed && !isLoading) {
    return null;
  }
  var className = (0,_common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_6__.createCssClassNames)({
    'c-finder-branch': true,
    'c-finder-branch--collapsed': collapsed
  });
  var onClick = collapsed ? expandBranch : null;
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: className,
    onClick: onClick,
    ref: branchRef
  }, renderCollapsedBranch(), renderSubitems());
};
FinderBranch.propTypes = {
  locationData: prop_types__WEBPACK_IMPORTED_MODULE_1___default().shape({
    parentLocationId: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().number).isRequired,
    subitems: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().array).isRequired,
    location: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().object).isRequired,
    totalCount: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().number).isRequired,
    collapsed: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().bool)
  }).isRequired,
  itemsPerPage: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().number)
};
/* harmony default export */ __webpack_exports__["default"] = (FinderBranch);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/finder/finder.js":
/*!*****************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/finder/finder.js ***!
  \*****************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! prop-types */ "prop-types");
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(prop_types__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _finder_branch__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./finder.branch */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/finder/finder.branch.js");
/* harmony import */ var _universal_discovery_module__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../../universal.discovery.module */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/universal.discovery.module.js");
function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t.return && (u = t.return(), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }




var Finder = function Finder(_ref) {
  var _ref$itemsPerPage = _ref.itemsPerPage,
    itemsPerPage = _ref$itemsPerPage === void 0 ? 50 : _ref$itemsPerPage;
  var _useContext = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_3__.LoadedLocationsMapContext),
    _useContext2 = _slicedToArray(_useContext, 1),
    loadedLocationsMap = _useContext2[0];
  var finderRef = (0,react__WEBPACK_IMPORTED_MODULE_0__.useRef)(null);
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(function () {
    var container = finderRef.current;
    container.scrollLeft = container.scrollWidth - container.clientWidth;
  });
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "c-finder",
    ref: finderRef
  }, loadedLocationsMap.map(function (loadedLocation) {
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_finder_branch__WEBPACK_IMPORTED_MODULE_2__["default"], {
      key: loadedLocation.parentLocationId,
      itemsPerPage: itemsPerPage,
      locationData: loadedLocation
    });
  }));
};
Finder.propTypes = {
  itemsPerPage: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().number)
};
/* harmony default export */ __webpack_exports__["default"] = (Finder);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/finder/finder.leaf.js":
/*!**********************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/finder/finder.leaf.js ***!
  \**********************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! prop-types */ "prop-types");
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(prop_types__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_tooltips_helper__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @ibexa-admin-ui/src/bundle/Resources/public/js/scripts/helpers/tooltips.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/tooltips.helper.js");
/* harmony import */ var _toggle_selection_toggle_selection__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../toggle-selection/toggle.selection */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/toggle-selection/toggle.selection.js");
/* harmony import */ var _common_icon_icon__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ../../../common/icon/icon */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/icon/icon.js");
/* harmony import */ var _common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ../../../common/helpers/css.class.names */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/helpers/css.class.names.js");
/* harmony import */ var _hooks_useSelectedLocationsHelpers__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! ../../hooks/useSelectedLocationsHelpers */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/hooks/useSelectedLocationsHelpers.js");
/* harmony import */ var _universal_discovery_module__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! ../../universal.discovery.module */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/universal.discovery.module.js");
function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t.return && (u = t.return(), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }








var _window = window,
  document = _window.document;
var FinderLeaf = function FinderLeaf(_ref) {
  var location = _ref.location;
  var _useContext = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_7__.MarkedLocationIdContext),
    _useContext2 = _slicedToArray(_useContext, 2),
    markedLocationId = _useContext2[0],
    setMarkedLocationId = _useContext2[1];
  var _useContext3 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_7__.LoadedLocationsMapContext),
    _useContext4 = _slicedToArray(_useContext3, 2),
    loadedLocationsMap = _useContext4[0],
    dispatchLoadedLocationsAction = _useContext4[1];
  var contentTypesMap = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_7__.ContentTypesMapContext);
  var _useContext5 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_7__.SelectedLocationsContext),
    _useContext6 = _slicedToArray(_useContext5, 2),
    dispatchSelectedLocationsAction = _useContext6[1];
  var _useContext7 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_7__.MultipleConfigContext),
    _useContext8 = _slicedToArray(_useContext7, 1),
    multiple = _useContext8[0];
  var _useSelectedLocations = (0,_hooks_useSelectedLocationsHelpers__WEBPACK_IMPORTED_MODULE_6__.useSelectedLocationsHelpers)(),
    checkIsSelectable = _useSelectedLocations.checkIsSelectable,
    checkIsSelected = _useSelectedLocations.checkIsSelected,
    checkIsSelectionBlocked = _useSelectedLocations.checkIsSelectionBlocked,
    checkIsDeselectionBlocked = _useSelectedLocations.checkIsDeselectionBlocked;
  var isSelected = checkIsSelected(location);
  var isNotSelectable = !checkIsSelectable(location);
  var isSelectionBlocked = checkIsSelectionBlocked(location);
  var isDeselectionBlocked = checkIsDeselectionBlocked(location);
  var markLocation = function markLocation(_ref2) {
    var nativeEvent = _ref2.nativeEvent;
    var isSelectionButtonClicked = nativeEvent.target.closest('.c-udw-toggle-selection');
    var isMarkedLocationClicked = location.id === markedLocationId;
    if (isSelectionButtonClicked || isMarkedLocationClicked) {
      return;
    }
    setMarkedLocationId(location.id);
    dispatchLoadedLocationsAction({
      type: 'CUT_LOCATIONS',
      locationId: location.id
    });
    dispatchLoadedLocationsAction({
      type: 'UPDATE_LOCATIONS',
      data: {
        parentLocationId: location.id,
        subitems: []
      }
    });
    if (!multiple) {
      dispatchSelectedLocationsAction({
        type: 'CLEAR_SELECTED_LOCATIONS'
      });
      if (!isNotSelectable) {
        dispatchSelectedLocationsAction({
          type: 'ADD_SELECTED_LOCATION',
          location: location
        });
      }
    }
  };
  var renderToggleSelection = function renderToggleSelection() {
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_toggle_selection_toggle_selection__WEBPACK_IMPORTED_MODULE_3__["default"], {
      location: location,
      multiple: multiple,
      isDisabled: isSelectionBlocked || isDeselectionBlocked,
      isHidden: isNotSelectable
    });
  };
  var className = (0,_common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_5__.createCssClassNames)({
    'c-finder-leaf': true,
    'c-finder-leaf--marked': !!loadedLocationsMap.find(function (loadedLocation) {
      return loadedLocation.parentLocationId === location.id;
    }),
    'c-finder-leaf--has-children': !!location.childCount,
    'c-finder-leaf--not-selectable': isNotSelectable,
    'c-finder-leaf--selected': isSelected && !multiple,
    'c-finder-leaf--hidden': location.hidden
  });
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(function () {
    (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_tooltips_helper__WEBPACK_IMPORTED_MODULE_2__.parse)(document.querySelector('.c-udw-tab'));
  }, []);
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: className,
    onClick: markLocation
  }, renderToggleSelection(), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("span", {
    className: "c-finder-leaf__name",
    title: location.ContentInfo.Content.TranslatedName,
    "data-tooltip-container-selector": ".c-udw-tab"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("span", {
    className: "c-finder-leaf__icon-wrapper"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_common_icon_icon__WEBPACK_IMPORTED_MODULE_4__["default"], {
    extraClasses: "ibexa-icon--small-medium ibexa-icon--base-dark",
    customPath: contentTypesMap[location.ContentInfo.Content.ContentType._href].thumbnail
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("span", {
    className: "c-finder-leaf__name-content"
  }, location.ContentInfo.Content.TranslatedName), location.hidden && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_common_icon_icon__WEBPACK_IMPORTED_MODULE_4__["default"], {
    name: "view-hide",
    extraClasses: "ibexa-icon--small-medium c-finder-leaf__hidden-icon"
  })));
};
FinderLeaf.propTypes = {
  location: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().object).isRequired
};
/* harmony default export */ __webpack_exports__["default"] = (FinderLeaf);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/grid-view/grid.view.item.js":
/*!****************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/grid-view/grid.view.item.js ***!
  \****************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! prop-types */ "prop-types");
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(prop_types__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _toggle_selection_toggle_selection__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../toggle-selection/toggle.selection */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/toggle-selection/toggle.selection.js");
/* harmony import */ var _common_thumbnail_thumbnail__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../../../common/thumbnail/thumbnail */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/thumbnail/thumbnail.tsx");
/* harmony import */ var _common_thumbnail_thumbnail__WEBPACK_IMPORTED_MODULE_3___default = /*#__PURE__*/__webpack_require__.n(_common_thumbnail_thumbnail__WEBPACK_IMPORTED_MODULE_3__);
/* harmony import */ var _common_icon_icon__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ../../../common/icon/icon */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/icon/icon.js");
/* harmony import */ var _common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ../../../common/helpers/css.class.names */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/helpers/css.class.names.js");
/* harmony import */ var _hooks_useSelectedLocationsHelpers__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! ../../hooks/useSelectedLocationsHelpers */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/hooks/useSelectedLocationsHelpers.js");
/* harmony import */ var _universal_discovery_module__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! ../../universal.discovery.module */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/universal.discovery.module.js");
function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t.return && (u = t.return(), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }








var isSelectionButtonClicked = function isSelectionButtonClicked(event) {
  return event.target.closest('.c-udw-toggle-selection');
};
var GridViewItem = function GridViewItem(_ref) {
  var location = _ref.location,
    _ref$version = _ref.version,
    version = _ref$version === void 0 ? {} : _ref$version;
  var _useContext = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_7__.GridActiveLocationIdContext),
    _useContext2 = _slicedToArray(_useContext, 2),
    setGridActiveLocationId = _useContext2[1];
  var _useContext3 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_7__.MarkedLocationIdContext),
    _useContext4 = _slicedToArray(_useContext3, 2),
    markedLocationId = _useContext4[0],
    setMarkedLocationId = _useContext4[1];
  var _useContext5 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_7__.LoadedLocationsMapContext),
    _useContext6 = _slicedToArray(_useContext5, 2),
    dispatchLoadedLocationsAction = _useContext6[1];
  var contentTypesMap = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_7__.ContentTypesMapContext);
  var _useContext7 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_7__.SelectedLocationsContext),
    _useContext8 = _slicedToArray(_useContext7, 2),
    dispatchSelectedLocationsAction = _useContext8[1];
  var _useContext9 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_7__.MultipleConfigContext),
    _useContext0 = _slicedToArray(_useContext9, 1),
    multiple = _useContext0[0];
  var containersOnly = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_7__.ContainersOnlyContext);
  var contentTypeInfo = contentTypesMap[location.ContentInfo.Content.ContentType._href];
  var isContainer = contentTypeInfo.isContainer;
  var _useSelectedLocations = (0,_hooks_useSelectedLocationsHelpers__WEBPACK_IMPORTED_MODULE_6__.useSelectedLocationsHelpers)(),
    checkIsSelectable = _useSelectedLocations.checkIsSelectable,
    checkIsSelected = _useSelectedLocations.checkIsSelected,
    checkIsSelectionBlocked = _useSelectedLocations.checkIsSelectionBlocked,
    checkIsDeselectionBlocked = _useSelectedLocations.checkIsDeselectionBlocked;
  var isSelected = checkIsSelected(location);
  var isNotSelectable = !checkIsSelectable(location);
  var isSelectionBlocked = checkIsSelectionBlocked(location);
  var isDeselectionBlocked = checkIsDeselectionBlocked(location);
  var className = (0,_common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_5__.createCssClassNames)({
    'ibexa-grid-view-item': true,
    'ibexa-grid-view-item--marked': markedLocationId === location.id,
    'ibexa-grid-view-item--not-selectable': isNotSelectable,
    'ibexa-grid-view-item--selected': isSelected && !multiple,
    'ibexa-grid-view-item--hidden': location.hidden
  });
  var markLocation = function markLocation(_ref2) {
    var nativeEvent = _ref2.nativeEvent;
    if (isSelectionButtonClicked(nativeEvent)) {
      return;
    }
    setMarkedLocationId(location.id);
    dispatchLoadedLocationsAction({
      type: 'CUT_LOCATIONS',
      locationId: location.id
    });
    dispatchLoadedLocationsAction({
      type: 'UPDATE_LOCATIONS',
      data: {
        parentLocationId: location.id,
        subitems: []
      }
    });
    if (!multiple) {
      dispatchSelectedLocationsAction({
        type: 'CLEAR_SELECTED_LOCATIONS'
      });
      if (!isNotSelectable) {
        dispatchSelectedLocationsAction({
          type: 'ADD_SELECTED_LOCATION',
          location: location
        });
      }
    }
  };
  var loadLocation = function loadLocation(_ref3) {
    var nativeEvent = _ref3.nativeEvent;
    if (isSelectionButtonClicked(nativeEvent) || containersOnly && !isContainer) {
      return;
    }
    dispatchLoadedLocationsAction({
      type: 'UPDATE_LOCATIONS',
      data: {
        parentLocationId: location.id,
        subitems: []
      }
    });
    setGridActiveLocationId(location.id);
  };
  var renderToggleSelection = function renderToggleSelection() {
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
      className: "ibexa-grid-view-item__checkbox"
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_toggle_selection_toggle_selection__WEBPACK_IMPORTED_MODULE_2__["default"], {
      location: location,
      multiple: multiple,
      isDisabled: isSelectionBlocked || isDeselectionBlocked,
      isHidden: isNotSelectable
    }));
  };
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: className,
    onClick: markLocation,
    onDoubleClick: loadLocation
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "ibexa-grid-view-item__image-wrapper"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement((_common_thumbnail_thumbnail__WEBPACK_IMPORTED_MODULE_3___default()), {
    thumbnailData: version.Thumbnail,
    iconExtraClasses: "ibexa-icon--extra-large",
    contentTypeIconPath: contentTypesMap[location.ContentInfo.Content.ContentType._href].thumbnail
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "ibexa-grid-view-item__footer"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "ibexa-grid-view-item__title",
    title: location.ContentInfo.Content.TranslatedName
  }, location.ContentInfo.Content.TranslatedName, location.hidden && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_common_icon_icon__WEBPACK_IMPORTED_MODULE_4__["default"], {
    name: "view-hide",
    extraClasses: "ibexa-icon--small-medium ibexa-grid-view-item__hidden-icon"
  }))), renderToggleSelection());
};
GridViewItem.propTypes = {
  location: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().object).isRequired,
  version: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().object)
};
/* harmony default export */ __webpack_exports__["default"] = (GridViewItem);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/grid-view/grid.view.js":
/*!***********************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/grid-view/grid.view.js ***!
  \***********************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! prop-types */ "prop-types");
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(prop_types__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _grid_view_item__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./grid.view.item */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/grid-view/grid.view.item.js");
/* harmony import */ var _breadcrumbs_breadcrumbs__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../breadcrumbs/breadcrumbs */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/breadcrumbs/breadcrumbs.js");
/* harmony import */ var _hooks_useFindLocationsByParentLocationIdFetch__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ../../hooks/useFindLocationsByParentLocationIdFetch */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/hooks/useFindLocationsByParentLocationIdFetch.js");
/* harmony import */ var _universal_discovery_module__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ../../universal.discovery.module */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/universal.discovery.module.js");
function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function _toConsumableArray(r) { return _arrayWithoutHoles(r) || _iterableToArray(r) || _unsupportedIterableToArray(r) || _nonIterableSpread(); }
function _nonIterableSpread() { throw new TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _iterableToArray(r) { if ("undefined" != typeof Symbol && null != r[Symbol.iterator] || null != r["@@iterator"]) return Array.from(r); }
function _arrayWithoutHoles(r) { if (Array.isArray(r)) return _arrayLikeToArray(r); }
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






var SCROLL_OFFSET = 200;
var GridView = function GridView(_ref) {
  var _ref$itemsPerPage = _ref.itemsPerPage,
    itemsPerPage = _ref$itemsPerPage === void 0 ? 50 : _ref$itemsPerPage;
  var _useState = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(0),
    _useState2 = _slicedToArray(_useState, 2),
    offset = _useState2[0],
    setOffset = _useState2[1];
  var _useContext = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_5__.LoadedLocationsMapContext),
    _useContext2 = _slicedToArray(_useContext, 2),
    loadedLocationsMap = _useContext2[0],
    dispatchLoadedLocationsAction = _useContext2[1];
  var _useContext3 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_5__.SortingContext),
    _useContext4 = _slicedToArray(_useContext3, 1),
    sorting = _useContext4[0];
  var _useContext5 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_5__.SortOrderContext),
    _useContext6 = _slicedToArray(_useContext5, 1),
    sortOrder = _useContext6[0];
  var _useContext7 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_5__.GridActiveLocationIdContext),
    _useContext8 = _slicedToArray(_useContext7, 1),
    gridActiveLocationId = _useContext8[0];
  var sortingOptions = _universal_discovery_module__WEBPACK_IMPORTED_MODULE_5__.SORTING_OPTIONS.find(function (option) {
    return option.sortClause === sorting;
  });
  var locationData = loadedLocationsMap.find(function (_ref2) {
    var parentLocationId = _ref2.parentLocationId;
    return parentLocationId === gridActiveLocationId;
  });
  var locationDataToLoad = loadedLocationsMap.length ? loadedLocationsMap[loadedLocationsMap.length - 1] : {
    subitems: []
  };
  var _useFindLocationsByPa = (0,_hooks_useFindLocationsByParentLocationIdFetch__WEBPACK_IMPORTED_MODULE_4__.useFindLocationsByParentLocationIdFetch)(locationDataToLoad, {
      sortClause: sortingOptions.sortClause,
      sortOrder: sortOrder
    }, itemsPerPage, offset, true),
    _useFindLocationsByPa2 = _slicedToArray(_useFindLocationsByPa, 2),
    loadedLocations = _useFindLocationsByPa2[0],
    isLoading = _useFindLocationsByPa2[1];
  var loadMore = function loadMore(_ref3) {
    var target = _ref3.target;
    var areAllItemsLoaded = locationData.subitems.length >= loadedLocations.totalCount;
    var isOffsetReached = target.scrollHeight - target.clientHeight - target.scrollTop < SCROLL_OFFSET;
    if (areAllItemsLoaded || !isOffsetReached || isLoading) {
      return;
    }
    setOffset(offset + itemsPerPage);
  };
  var renderItem = function renderItem(itemData) {
    if (!itemData.version) {
      return null;
    }
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_grid_view_item__WEBPACK_IMPORTED_MODULE_2__["default"], {
      key: itemData.location.id,
      location: itemData.location,
      version: itemData.version
    });
  };
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(function () {
    if (isLoading || !loadedLocations.subitems) {
      return;
    }
    var data = _objectSpread(_objectSpread(_objectSpread({}, locationData), loadedLocations), {}, {
      subitems: [].concat(_toConsumableArray(locationData.subitems), _toConsumableArray(loadedLocations.subitems))
    });
    setOffset(0);
    dispatchLoadedLocationsAction({
      type: 'UPDATE_LOCATIONS',
      data: data
    });
  }, [loadedLocations, dispatchLoadedLocationsAction, isLoading]);
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "c-grid"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_breadcrumbs_breadcrumbs__WEBPACK_IMPORTED_MODULE_3__["default"], null), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "ibexa-grid-view c-grid__items-wrapper",
    onScroll: loadMore
  }, locationData === null || locationData === void 0 ? void 0 : locationData.subitems.map(renderItem)));
};
GridView.propTypes = {
  itemsPerPage: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().number)
};
/* harmony default export */ __webpack_exports__["default"] = (GridView);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/search/search.js":
/*!*****************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/search/search.js ***!
  \*****************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   SelectedContentTypesContext: function() { return /* binding */ SelectedContentTypesContext; },
/* harmony export */   SelectedLanguageContext: function() { return /* binding */ SelectedLanguageContext; },
/* harmony export */   SelectedSectionContext: function() { return /* binding */ SelectedSectionContext; },
/* harmony export */   SelectedSubtreeBreadcrumbsContext: function() { return /* binding */ SelectedSubtreeBreadcrumbsContext; },
/* harmony export */   SelectedSubtreeContext: function() { return /* binding */ SelectedSubtreeContext; }
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! prop-types */ "prop-types");
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(prop_types__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _common_spinner_spinner__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../../../common/spinner/spinner */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/spinner/spinner.js");
/* harmony import */ var _content_table_content_table__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../content-table/content.table */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/content-table/content.table.js");
/* harmony import */ var _filters_filters__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ../filters/filters */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/filters/filters.js");
/* harmony import */ var _content_meta_preview_module__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ../../content.meta.preview.module */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/content.meta.preview.module.js");
/* harmony import */ var _search_tags__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! ./search.tags */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/search/search.tags.js");
/* harmony import */ var _hooks_useSearchByQueryFetch__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! ../../hooks/useSearchByQueryFetch */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/hooks/useSearchByQueryFetch.js");
/* harmony import */ var _universal_discovery_module__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! ../../universal.discovery.module */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/universal.discovery.module.js");
/* harmony import */ var _common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(/*! ../../../common/helpers/css.class.names */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/helpers/css.class.names.js");
/* harmony import */ var _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(/*! @ibexa-admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper.js");
/* harmony import */ var _search_no_results__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__(/*! ./search.no.results */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/search/search.no.results.js");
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


var SelectedLanguageContext = /*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.createContext)();
var SelectedContentTypesContext = /*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.createContext)();
var SelectedSectionContext = /*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.createContext)();
var SelectedSubtreeContext = /*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.createContext)();
var SelectedSubtreeBreadcrumbsContext = /*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.createContext)();










var selectedContentTypesReducer = function selectedContentTypesReducer(state, action) {
  switch (action.type) {
    case 'ADD_CONTENT_TYPE':
      return [].concat(_toConsumableArray(state), [action.contentTypeIdentifier]);
    case 'REMOVE_CONTENT_TYPE':
      return state.filter(function (contentTypeIdentifier) {
        return contentTypeIdentifier !== action.contentTypeIdentifier;
      });
    case 'CLEAR_CONTENT_TYPES':
      return [];
    default:
      throw new Error();
  }
};
var Search = function Search(_ref) {
  var _ref$itemsPerPage = _ref.itemsPerPage,
    itemsPerPage = _ref$itemsPerPage === void 0 ? 50 : _ref$itemsPerPage;
  var Translator = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_10__.getTranslator)();
  var adminUiConfig = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_10__.getAdminUiConfig)();
  var allowedContentTypes = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_8__.AllowedContentTypesContext);
  var _useContext = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_8__.MarkedLocationIdContext),
    _useContext2 = _slicedToArray(_useContext, 2),
    setMarkedLocationId = _useContext2[1];
  var _useContext3 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_8__.ActiveTabContext),
    _useContext4 = _slicedToArray(_useContext3, 4),
    setActiveTab = _useContext4[1],
    previousActiveTab = _useContext4[2],
    initialActiveTab = _useContext4[3];
  var _useContext5 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_8__.SearchTextContext),
    _useContext6 = _slicedToArray(_useContext5, 2),
    searchText = _useContext6[0],
    setSearchText = _useContext6[1];
  var _useState = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(0),
    _useState2 = _slicedToArray(_useState, 2),
    offset = _useState2[0],
    setOffset = _useState2[1];
  var _useReducer = (0,react__WEBPACK_IMPORTED_MODULE_0__.useReducer)(selectedContentTypesReducer, []),
    _useReducer2 = _slicedToArray(_useReducer, 2),
    selectedContentTypes = _useReducer2[0],
    dispatchSelectedContentTypesAction = _useReducer2[1];
  var _useState3 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(''),
    _useState4 = _slicedToArray(_useState3, 2),
    selectedSection = _useState4[0],
    setSelectedSection = _useState4[1];
  var _useState5 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(''),
    _useState6 = _slicedToArray(_useState5, 2),
    selectedSubtree = _useState6[0],
    setSelectedSubtree = _useState6[1];
  var _useState7 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(''),
    _useState8 = _slicedToArray(_useState7, 2),
    selectedSubtreeBreadcrumbs = _useState8[0],
    setSelectedSubtreeBreadcrumbs = _useState8[1];
  var languages = adminUiConfig.languages;
  var mappedLanguages = languages.priority.map(function (value) {
    return languages.mappings[value];
  });
  var firstLanguageCode = mappedLanguages.length ? mappedLanguages[0].languageCode : '';
  var _useState9 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(firstLanguageCode),
    _useState0 = _slicedToArray(_useState9, 2),
    selectedLanguage = _useState0[0],
    setSelectedLanguage = _useState0[1];
  var prevSearchText = (0,react__WEBPACK_IMPORTED_MODULE_0__.useRef)(null);
  var _useSearchByQueryFetc = (0,_hooks_useSearchByQueryFetch__WEBPACK_IMPORTED_MODULE_7__.useSearchByQueryFetch)(),
    _useSearchByQueryFetc2 = _slicedToArray(_useSearchByQueryFetc, 3),
    isLoading = _useSearchByQueryFetc2[0],
    data = _useSearchByQueryFetc2[1],
    searchByQuery = _useSearchByQueryFetc2[2];
  var search = function search() {
    var shouldResetOffset = prevSearchText.current !== searchText && offset !== 0;
    prevSearchText.current = searchText;
    if (shouldResetOffset) {
      setOffset(0);
      return;
    }
    var contentTypes = !!selectedContentTypes.length ? _toConsumableArray(selectedContentTypes) : allowedContentTypes;
    setMarkedLocationId(null);
    searchByQuery(searchText, contentTypes, selectedSection, selectedSubtree, itemsPerPage, offset, selectedLanguage);
  };
  var changePage = function changePage(pageIndex) {
    return setOffset(pageIndex * itemsPerPage);
  };
  var handleResultsClear = function handleResultsClear() {
    var activeTabNew = previousActiveTab !== null && previousActiveTab !== void 0 ? previousActiveTab : initialActiveTab;
    setActiveTab(activeTabNew);
    setSearchText('');
  };
  var renderCustomTableHeader = function renderCustomTableHeader() {
    var selectedLanguageName = languages.mappings[selectedLanguage].name;
    var searchResultsTitle = Translator.trans(/* @Desc("Results for “%search_phrase%” (%total%)") */'search.search_results', {
      search_phrase: searchText,
      total: data.count
    }, 'ibexa_universal_discovery_widget');
    var searchResultsSubtitle = Translator.trans(/* @Desc("in %search_language%") */'search.search_results.in_language', {
      search_language: selectedLanguageName
    }, 'ibexa_universal_discovery_widget');
    var searchResultsClearBtnLabel = Translator.trans(/* @Desc("Clear results") */'search.search_results.clear_btn.label', {}, 'ibexa_universal_discovery_widget');
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement((react__WEBPACK_IMPORTED_MODULE_0___default().Fragment), null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
      className: "ibexa-table-header c-search__table-header"
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
      className: "ibexa-table-header__headline c-search__table-title"
    }, searchResultsTitle), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("button", {
      type: "button",
      className: "btn ibexa-btn ibexa-btn--secondary ibexa-btn--small c-search__clear-results-btn",
      onClick: handleResultsClear
    }, searchResultsClearBtnLabel), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
      className: "c-search__table-subtitle"
    }, searchResultsSubtitle), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
      className: "c-search__search-tags"
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_search_tags__WEBPACK_IMPORTED_MODULE_6__["default"], null))));
  };
  var renderSearchResults = function renderSearchResults() {
    if (data.count) {
      return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_content_table_content_table__WEBPACK_IMPORTED_MODULE_3__["default"], {
        count: data.count,
        items: data.items,
        itemsPerPage: itemsPerPage,
        activePageIndex: offset ? offset / itemsPerPage : 0,
        onPageChange: changePage,
        renderCustomHeader: renderCustomTableHeader
      });
    } else if (!!data.items) {
      return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement((react__WEBPACK_IMPORTED_MODULE_0___default().Fragment), null, renderCustomTableHeader(), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_search_no_results__WEBPACK_IMPORTED_MODULE_11__["default"], {
        searchText: searchText
      }));
    }
  };
  var spinnerWrapperClassName = (0,_common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_9__.createCssClassNames)({
    'c-search__spinner-wrapper': true,
    'c-search__spinner-wrapper--show': isLoading
  });
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(search, [searchText, offset]);
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "c-search"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(SelectedContentTypesContext.Provider, {
    value: [selectedContentTypes, dispatchSelectedContentTypesAction]
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(SelectedSectionContext.Provider, {
    value: [selectedSection, setSelectedSection]
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(SelectedSubtreeContext.Provider, {
    value: [selectedSubtree, setSelectedSubtree]
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(SelectedSubtreeBreadcrumbsContext.Provider, {
    value: [selectedSubtreeBreadcrumbs, setSelectedSubtreeBreadcrumbs]
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(SelectedLanguageContext.Provider, {
    value: [selectedLanguage, setSelectedLanguage]
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "c-search__main"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "c-search__content"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: spinnerWrapperClassName
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_common_spinner_spinner__WEBPACK_IMPORTED_MODULE_2__["default"], null)), renderSearchResults()), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "c-search__content-meta-preview"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_content_meta_preview_module__WEBPACK_IMPORTED_MODULE_5__["default"], null)), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "c-search__filters"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_filters_filters__WEBPACK_IMPORTED_MODULE_4__["default"], {
    isCollapsed: false,
    search: search
  })))))))));
};
Search.propTypes = {
  itemsPerPage: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().number)
};
/* harmony default export */ __webpack_exports__["default"] = (Search);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/search/search.no.results.js":
/*!****************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/search/search.no.results.js ***!
  \****************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! prop-types */ "prop-types");
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(prop_types__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _common_icon_icon__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../../../common/icon/icon */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/icon/icon.js");
/* harmony import */ var _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! @ibexa-admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper.js");
/* harmony import */ var _ibexa_admin_ui_src_bundle_ui_dev_src_modules_common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! @ibexa-admin-ui/src/bundle/ui-dev/src/modules/common/helpers/css.class.names */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/helpers/css.class.names.js");
function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function _defineProperty(e, r, t) { return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, { value: t, enumerable: !0, configurable: !0, writable: !0 }) : e[r] = t, e; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == _typeof(i) ? i : i + ""; }
function _toPrimitive(t, r) { if ("object" != _typeof(t) || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r || "default"); if ("object" != _typeof(i)) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }





var SearchNoResults = function SearchNoResults(_ref) {
  var searchText = _ref.searchText,
    noResultsHintsCustom = _ref.noResultsHints,
    extraClasses = _ref.extraClasses;
  var Translator = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_3__.getTranslator)();
  var className = (0,_ibexa_admin_ui_src_bundle_ui_dev_src_modules_common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_4__.createCssClassNames)(_defineProperty({
    'c-search-no-results': true
  }, extraClasses, true));
  var noResultsLabel = searchText ? Translator.trans(/* @Desc("No results found for %query%") */'search.no_results', {
    query: searchText
  }, 'ibexa_universal_discovery_widget') : Translator.trans(/* @Desc("No results found") */'search.no_results_without_query', {}, 'ibexa_universal_discovery_widget');
  var noResultsHints = noResultsHintsCustom ? noResultsHintsCustom : [Translator.trans(/* @Desc("Check the spelling of keywords.") */'search.no_results.hint.check_spelling', {}, 'ibexa_universal_discovery_widget'), Translator.trans(/* @Desc("Try more general keywords.") */'search.no_results.hint.more_general', {}, 'ibexa_universal_discovery_widget'), Translator.trans(/* @Desc("Try different keywords.") */'search.no_results.hint.different_kewords', {}, 'ibexa_universal_discovery_widget'), Translator.trans(/* @Desc("Try fewer keywords. Reducing keywords results in more matches.") */'search.no_results.hint.fewer_keywords', {}, 'ibexa_universal_discovery_widget')];
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: className
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("img", {
    src: "/bundles/ibexaadminui/img/no-results.svg"
  }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("h2", {
    className: "c-search-no-results__no-results-title"
  }, noResultsLabel), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "c-search-no-results__no-results-subtitle"
  }, noResultsHints.map(function (hint, key) {
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
      key: key // eslint-disable-line react/no-array-index-key
      ,
      className: "c-search-no-results__no-results-hint"
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
      className: "c-search-no-results__no-results-hint-icon-wrapper"
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_common_icon_icon__WEBPACK_IMPORTED_MODULE_2__["default"], {
      name: "approved",
      extraClasses: "ibexa-icon--small-medium"
    })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
      className: "c-search-no-results__no-results-hint-text"
    }, hint));
  })));
};
SearchNoResults.propTypes = {
  extraClasses: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string),
  searchText: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string),
  noResultsHints: prop_types__WEBPACK_IMPORTED_MODULE_1___default().arrayOf((prop_types__WEBPACK_IMPORTED_MODULE_1___default().string))
};
SearchNoResults.defaultProps = {
  extraClasses: '',
  searchText: null,
  noResultsHints: null
};
/* harmony default export */ __webpack_exports__["default"] = (SearchNoResults);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/search/search.tags.js":
/*!**********************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/search/search.tags.js ***!
  \**********************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _search_search__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../search/search */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/search/search.js");
/* harmony import */ var _common_tag_tag__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../../../common/tag/tag */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/tag/tag.js");
/* harmony import */ var _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! @ibexa-admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper.js");
function _createForOfIteratorHelper(r, e) { var t = "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (!t) { if (Array.isArray(r) || (t = _unsupportedIterableToArray(r)) || e && r && "number" == typeof r.length) { t && (r = t); var _n = 0, F = function F() {}; return { s: F, n: function n() { return _n >= r.length ? { done: !0 } : { done: !1, value: r[_n++] }; }, e: function e(r) { throw r; }, f: F }; } throw new TypeError("Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); } var o, a = !0, u = !1; return { s: function s() { t = t.call(r); }, n: function n() { var r = t.next(); return a = r.done, r; }, e: function e(r) { u = !0, o = r; }, f: function f() { try { a || null == t.return || t.return(); } finally { if (u) throw o; } } }; }
function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t.return && (u = t.return(), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }




var SearchTags = function SearchTags() {
  var adminUiConfig = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_3__.getAdminUiConfig)();
  var _useContext = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_search_search__WEBPACK_IMPORTED_MODULE_1__.SelectedContentTypesContext),
    _useContext2 = _slicedToArray(_useContext, 2),
    selectedContentTypes = _useContext2[0],
    dispatchSelectedContentTypesAction = _useContext2[1];
  var _useContext3 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_search_search__WEBPACK_IMPORTED_MODULE_1__.SelectedSectionContext),
    _useContext4 = _slicedToArray(_useContext3, 2),
    selectedSection = _useContext4[0],
    setSelectedSection = _useContext4[1];
  var _useContext5 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_search_search__WEBPACK_IMPORTED_MODULE_1__.SelectedSubtreeContext),
    _useContext6 = _slicedToArray(_useContext5, 2),
    setSelectedSubtree = _useContext6[1];
  var _useContext7 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_search_search__WEBPACK_IMPORTED_MODULE_1__.SelectedSubtreeBreadcrumbsContext),
    _useContext8 = _slicedToArray(_useContext7, 2),
    selectedSubtreeBreadcrumbs = _useContext8[0],
    setSelectedSubtreeBreadcrumbs = _useContext8[1];
  var clearSelectedSubtree = function clearSelectedSubtree() {
    setSelectedSubtree('');
    setSelectedSubtreeBreadcrumbs('');
  };
  var contentTypesMap = Object.values(adminUiConfig.contentTypes).reduce(function (contentTypeDataMap, contentTypeGroup) {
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
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "c-search-tags"
  }, selectedContentTypes.map(function (contentTypeIdentifier) {
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_common_tag_tag__WEBPACK_IMPORTED_MODULE_2__["default"], {
      key: contentTypeIdentifier,
      content: contentTypesMap[contentTypeIdentifier].name,
      onRemove: function onRemove() {
        return dispatchSelectedContentTypesAction({
          contentTypeIdentifier: contentTypeIdentifier,
          type: 'REMOVE_CONTENT_TYPE'
        });
      },
      extraClasses: "c-search-tags__tag"
    });
  }), !!selectedSection && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_common_tag_tag__WEBPACK_IMPORTED_MODULE_2__["default"], {
    content: selectedSection,
    onRemove: function onRemove() {
      return setSelectedSection('');
    },
    extraClasses: "c-search-tags__tag"
  }), !!selectedSubtreeBreadcrumbs && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_common_tag_tag__WEBPACK_IMPORTED_MODULE_2__["default"], {
    content: selectedSubtreeBreadcrumbs,
    onRemove: function onRemove() {
      return clearSelectedSubtree();
    },
    extraClasses: "c-search-tags__tag"
  }));
};
SearchTags.propTypes = {};
/* harmony default export */ __webpack_exports__["default"] = (SearchTags);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/selected-items/selected.items.panel.js":
/*!***************************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/selected-items/selected.items.panel.js ***!
  \***************************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_tooltips_helper__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @ibexa-admin-ui/src/bundle/Resources/public/js/scripts/helpers/tooltips.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/tooltips.helper.js");
/* harmony import */ var _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @ibexa-admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper.js");
/* harmony import */ var _common_icon_icon__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../../../common/icon/icon */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/icon/icon.js");
/* harmony import */ var _common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ../../../common/helpers/css.class.names */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/helpers/css.class.names.js");
/* harmony import */ var _universal_discovery_module__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ../../universal.discovery.module */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/universal.discovery.module.js");
/* harmony import */ var _hooks_useSelectedItemsReducer__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! ../../hooks/useSelectedItemsReducer */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/hooks/useSelectedItemsReducer.js");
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







var SelectedItemsPanel = function SelectedItemsPanel() {
  var Translator = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_2__.getTranslator)();
  var adminUiConfig = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_2__.getAdminUiConfig)();
  var itemsComponentsMap = (0,react__WEBPACK_IMPORTED_MODULE_0__.useMemo)(function () {
    var universalSelectItemsComponentsConfigs = adminUiConfig.universalDiscoveryWidget.universalSelectItemsComponentsConfigs;
    var configsArray = universalSelectItemsComponentsConfigs ? _toConsumableArray(universalSelectItemsComponentsConfigs) : [];
    return configsArray.reduce(function (configsMap, config) {
      configsMap[config.itemType] = config;
      return configsMap;
    }, {});
  }, [adminUiConfig]);
  var refSelectedLocations = (0,react__WEBPACK_IMPORTED_MODULE_0__.useRef)(null);
  var _useContext = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_5__.SelectedItemsContext),
    selectedItems = _useContext.selectedItems,
    dispatchSelectedItemsAction = _useContext.dispatchSelectedItemsAction;
  var allowConfirmation = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_5__.AllowConfirmationContext);
  var _useState = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(false),
    _useState2 = _slicedToArray(_useState, 2),
    isExpanded = _useState2[0],
    setIsExpanded = _useState2[1];
  var className = (0,_common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_4__.createCssClassNames)({
    'c-selected-items-panel': true,
    'c-selected-items-panel--expanded': isExpanded
  });
  var expandLabel = Translator.trans(/* @Desc("Expand sidebar") */'selected_items.expand.sidebar', {}, 'ibexa_universal_discovery_widget');
  var collapseLabel = Translator.trans(/* @Desc("Collapse sidebar") */'selected_items.collapse.sidebar', {}, 'ibexa_universal_discovery_widget');
  var togglerLabel = isExpanded ? collapseLabel : expandLabel;
  var clearSelection = function clearSelection() {
    (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_tooltips_helper__WEBPACK_IMPORTED_MODULE_1__.hideAll)(refSelectedLocations.current);
    dispatchSelectedItemsAction({
      type: _hooks_useSelectedItemsReducer__WEBPACK_IMPORTED_MODULE_6__.CLEAR_SELECTED_ITEMS
    });
  };
  var toggleExpanded = function toggleExpanded() {
    setIsExpanded(!isExpanded);
  };
  var renderSelectionCounter = function renderSelectionCounter() {
    var selectedLabel = Translator.transChoice(/* @Desc("{1}%count% selected item|[2,Inf]%count% selected items") */'selected_items.selection_info', selectedItems.length, {
      count: selectedItems.length
    }, 'ibexa_universal_discovery_widget');
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
      className: "c-selected-items-panel__selection-counter"
    }, selectedLabel);
  };
  var renderToggleBtn = function renderToggleBtn() {
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("button", {
      type: "button",
      className: "c-selected-items-panel__toggle-button btn ibexa-btn ibexa-btn--tertiary ibexa-btn--small ibexa-btn--no-text",
      onClick: toggleExpanded,
      title: togglerLabel,
      "data-tooltip-container-selector": ".c-udw-tab"
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_common_icon_icon__WEBPACK_IMPORTED_MODULE_3__["default"], {
      name: "expand-left",
      extraClasses: "c-selected-items-panel__toggle-button-icon ibexa-icon--tiny-small"
    }));
  };
  var renderActionBtns = function renderActionBtns() {
    var removeLabel = Translator.transChoice(/* @Desc("{1}Deselect|[2,Inf]Deselect all") */'selected_items.deselect_all', selectedItems.length, {}, 'ibexa_universal_discovery_widget');
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
      className: "c-selected-items-panel__actions"
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("button", {
      type: "button",
      className: "c-selected-items-panel__clear-selection-button btn ibexa-btn ibexa-btn--small ibexa-btn--secondary",
      onClick: clearSelection
    }, removeLabel));
  };
  var renderLocationsList = function renderLocationsList() {
    if (!isExpanded) {
      return null;
    }
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
      className: "c-selected-items-panel__items-wrapper"
    }, renderActionBtns(), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
      className: "c-selected-items-panel__items-list"
    }, selectedItems.map(function (selectedItem) {
      var ItemComponent = itemsComponentsMap[selectedItem.type].component;
      if (!ItemComponent) {
        throw new Error("SelectedItemsPanel: component for ".concat(selectedItem.type, " not provided in configuration."));
      }
      return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(ItemComponent, {
        key: "".concat(selectedItem.type, "-").concat(selectedItem.id),
        item: selectedItem
      });
    })));
  };
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(function () {
    if (!allowConfirmation) {
      return;
    }
    (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_tooltips_helper__WEBPACK_IMPORTED_MODULE_1__.parse)(refSelectedLocations.current);
    (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_tooltips_helper__WEBPACK_IMPORTED_MODULE_1__.hideAll)();
    var bootstrap = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_2__.getBootstrap)();
    var toggleBtnTooltip = bootstrap.Tooltip.getOrCreateInstance('.c-selected-items-panel__toggle-button');
    toggleBtnTooltip.setContent({
      '.tooltip-inner': togglerLabel
    });
  }, [isExpanded]);
  if (!allowConfirmation) {
    return null;
  }
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: className,
    ref: refSelectedLocations
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "c-selected-items-panel__header"
  }, renderToggleBtn(), renderSelectionCounter()), renderLocationsList());
};
/* harmony default export */ __webpack_exports__["default"] = (SelectedItemsPanel);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/selected-locations/selected.locations.item.js":
/*!**********************************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/selected-locations/selected.locations.item.js ***!
  \**********************************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! prop-types */ "prop-types");
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(prop_types__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_tooltips_helper__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @ibexa-admin-ui/src/bundle/Resources/public/js/scripts/helpers/tooltips.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/tooltips.helper.js");
/* harmony import */ var _common_icon_icon__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../../../common/icon/icon */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/icon/icon.js");
/* harmony import */ var _common_thumbnail_thumbnail__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ../../../common/thumbnail/thumbnail */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/thumbnail/thumbnail.tsx");
/* harmony import */ var _common_thumbnail_thumbnail__WEBPACK_IMPORTED_MODULE_4___default = /*#__PURE__*/__webpack_require__.n(_common_thumbnail_thumbnail__WEBPACK_IMPORTED_MODULE_4__);
/* harmony import */ var _universal_discovery_module__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ../../universal.discovery.module */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/universal.discovery.module.js");
/* harmony import */ var _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! @ibexa-admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper.js");
/* harmony import */ var _hooks_useSelectedLocationsHelpers__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! ../../hooks/useSelectedLocationsHelpers */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/hooks/useSelectedLocationsHelpers.js");
function _toConsumableArray(r) { return _arrayWithoutHoles(r) || _iterableToArray(r) || _unsupportedIterableToArray(r) || _nonIterableSpread(); }
function _nonIterableSpread() { throw new TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _iterableToArray(r) { if ("undefined" != typeof Symbol && null != r[Symbol.iterator] || null != r["@@iterator"]) return Array.from(r); }
function _arrayWithoutHoles(r) { if (Array.isArray(r)) return _arrayLikeToArray(r); }
function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t.return && (u = t.return(), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }








var SelectedLocationsItem = function SelectedLocationsItem(_ref) {
  var location = _ref.location,
    permissions = _ref.permissions;
  var adminUiConfig = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_6__.getAdminUiConfig)();
  var Translator = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_6__.getTranslator)();
  var refSelectedLocationsItem = (0,react__WEBPACK_IMPORTED_MODULE_0__.useRef)(null);
  var _useContext = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_5__.SelectedLocationsContext),
    _useContext2 = _slicedToArray(_useContext, 2),
    dispatchSelectedLocationsAction = _useContext2[1];
  var _useSelectedLocations = (0,_hooks_useSelectedLocationsHelpers__WEBPACK_IMPORTED_MODULE_7__.useSelectedLocationsHelpers)(),
    checkIsDeselectionBlocked = _useSelectedLocations.checkIsDeselectionBlocked;
  var isDeselectionBlocked = checkIsDeselectionBlocked(location);
  var contentTypesMap = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_5__.ContentTypesMapContext);
  var clearLabel = Translator.trans(/* @Desc("Clear selection") */'selected_locations.clear_selection', {}, 'ibexa_universal_discovery_widget');
  var removeFromSelection = function removeFromSelection() {
    (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_tooltips_helper__WEBPACK_IMPORTED_MODULE_2__.hideAll)(refSelectedLocationsItem.current);
    dispatchSelectedLocationsAction({
      type: 'REMOVE_SELECTED_LOCATION',
      id: location.id
    });
  };
  var sortedActions = (0,react__WEBPACK_IMPORTED_MODULE_0__.useMemo)(function () {
    var selectedItemActions = adminUiConfig.universalDiscoveryWidget.selectedItemActions;
    var actions = selectedItemActions ? _toConsumableArray(selectedItemActions) : [];
    return actions.sort(function (actionA, actionB) {
      return actionB.priority - actionA.priority;
    });
  }, []);
  var version = location.ContentInfo.Content.CurrentVersion.Version;
  var thumbnailData = version ? version.Thumbnail : {};
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "c-selected-locations-item",
    ref: function ref(node) {
      refSelectedLocationsItem.current = node;
      (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_tooltips_helper__WEBPACK_IMPORTED_MODULE_2__.parse)(node);
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "c-selected-locations-item__image-wrapper"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement((_common_thumbnail_thumbnail__WEBPACK_IMPORTED_MODULE_4___default()), {
    thumbnailData: thumbnailData,
    iconExtraClasses: "ibexa-icon--small-medium"
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "c-selected-locations-item__info"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("span", {
    className: "c-selected-locations-item__info-name"
  }, location.ContentInfo.Content.TranslatedName), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("span", {
    className: "c-selected-locations-item__info-description"
  }, contentTypesMap[location.ContentInfo.Content.ContentType._href].name)), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "c-selected-locations-item__actions-wrapper"
  }, sortedActions.map(function (action) {
    var Component = action.component;
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(Component, {
      key: action.id,
      location: location,
      permissions: permissions
    });
  }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("button", {
    type: "button",
    className: "c-selected-locations-item__remove-button btn ibexa-btn ibexa-btn--ghost ibexa-btn--no-text",
    onClick: removeFromSelection,
    title: clearLabel,
    "data-tooltip-container-selector": ".c-udw-tab",
    disabled: isDeselectionBlocked
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_common_icon_icon__WEBPACK_IMPORTED_MODULE_3__["default"], {
    name: "discard",
    extraClasses: "ibexa-icon--tiny-small"
  }))));
};
SelectedLocationsItem.propTypes = {
  location: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().object).isRequired,
  permissions: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().object).isRequired
};
/* harmony default export */ __webpack_exports__["default"] = (SelectedLocationsItem);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/selected-locations/selected.locations.js":
/*!*****************************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/selected-locations/selected.locations.js ***!
  \*****************************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_tooltips_helper__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @ibexa-admin-ui/src/bundle/Resources/public/js/scripts/helpers/tooltips.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/tooltips.helper.js");
/* harmony import */ var _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @ibexa-admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper.js");
/* harmony import */ var _common_icon_icon__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../../../common/icon/icon */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/icon/icon.js");
/* harmony import */ var _selected_locations_item__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ./selected.locations.item */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/selected-locations/selected.locations.item.js");
/* harmony import */ var _common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ../../../common/helpers/css.class.names */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/helpers/css.class.names.js");
/* harmony import */ var _universal_discovery_module__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! ../../universal.discovery.module */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/universal.discovery.module.js");
function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t.return && (u = t.return(), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }







var SelectedLocations = function SelectedLocations() {
  var Translator = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_2__.getTranslator)();
  var refSelectedLocations = (0,react__WEBPACK_IMPORTED_MODULE_0__.useRef)(null);
  var _useContext = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_6__.SelectionConfigContext),
    isInitLocationsDeselectionBlocked = _useContext.isInitLocationsDeselectionBlocked,
    initSelectedLocationsIds = _useContext.initSelectedLocationsIds;
  var _useContext2 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_6__.SelectedLocationsContext),
    _useContext3 = _slicedToArray(_useContext2, 2),
    selectedLocations = _useContext3[0],
    dispatchSelectedLocationsAction = _useContext3[1];
  var allowConfirmation = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_6__.AllowConfirmationContext);
  var _useState = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(true),
    _useState2 = _slicedToArray(_useState, 2),
    isComponentHidden = _useState2[0],
    setIsComponentHidden = _useState2[1];
  var _useState3 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)([]),
    _useState4 = _slicedToArray(_useState3, 2),
    initSelectedLocations = _useState4[0],
    setInitSelectedLocations = _useState4[1];
  var _useState5 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)([]),
    _useState6 = _slicedToArray(_useState5, 2),
    selectedLocationsWithoutInit = _useState6[0],
    setSelectedLocationsWithoutInit = _useState6[1];
  var _useState7 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(false),
    _useState8 = _slicedToArray(_useState7, 2),
    isExpanded = _useState8[0],
    setIsExpanded = _useState8[1];
  var className = (0,_common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_5__.createCssClassNames)({
    'c-selected-locations': true,
    'c-selected-locations--expanded': isExpanded
  });
  var expandLabel = Translator.trans(/* @Desc("Expand sidebar") */'selected_locations.expand.sidebar', {}, 'ibexa_universal_discovery_widget');
  var collapseLabel = Translator.trans(/* @Desc("Collapse sidebar") */'selected_locations.collapse.sidebar', {}, 'ibexa_universal_discovery_widget');
  var togglerLabel = isExpanded ? collapseLabel : expandLabel;
  var clearSelection = function clearSelection() {
    (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_tooltips_helper__WEBPACK_IMPORTED_MODULE_1__.hideAll)(refSelectedLocations.current);
    if (isInitLocationsDeselectionBlocked) {
      dispatchSelectedLocationsAction({
        type: 'REPLACE_SELECTED_LOCATIONS',
        locations: initSelectedLocations
      });
      return;
    }
    dispatchSelectedLocationsAction({
      type: 'CLEAR_SELECTED_LOCATIONS'
    });
  };
  var toggleExpanded = function toggleExpanded() {
    setIsExpanded(!isExpanded);
  };
  var renderSelectionCounter = function renderSelectionCounter() {
    var selectedLocationsCount = isInitLocationsDeselectionBlocked ? selectedLocationsWithoutInit.length : selectedLocations.length;
    var selectedLabel = Translator.transChoice(/* @Desc("{1}%count% selected item|[2,Inf]%count% selected items") */'selected_locations.selected_items', selectedLocations.length, {
      count: selectedLocationsCount
    }, 'ibexa_universal_discovery_widget');
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
      className: "c-selected-locations__selection-counter"
    }, selectedLabel);
  };
  var renderToggleButton = function renderToggleButton() {
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("button", {
      type: "button",
      className: "c-selected-locations__toggle-button btn ibexa-btn ibexa-btn--tertiary ibexa-btn--small ibexa-btn--no-text",
      onClick: toggleExpanded,
      title: togglerLabel,
      "data-tooltip-container-selector": ".c-udw-tab"
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_common_icon_icon__WEBPACK_IMPORTED_MODULE_3__["default"], {
      name: "expand-left",
      extraClasses: "c-selected-locations__toggle-button-icon ibexa-icon--tiny-small"
    }));
  };
  var renderActionButtons = function renderActionButtons() {
    var removeLabel = Translator.transChoice(/* @Desc("{1}Deselect|[2,Inf]Deselect all") */'selected_locations.deselect_all', selectedLocations.length, {}, 'ibexa_universal_discovery_widget');
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
      className: "c-selected-locations__actions"
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("button", {
      type: "button",
      className: "c-selected-locations__clear-selection-button btn ibexa-btn ibexa-btn--small ibexa-btn--secondary",
      onClick: clearSelection
    }, removeLabel));
  };
  var renderLocationsList = function renderLocationsList() {
    if (!isExpanded) {
      return null;
    }
    var selectedLocationsToIterate = isInitLocationsDeselectionBlocked ? selectedLocationsWithoutInit : selectedLocations;
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
      className: "c-selected-locations__items-wrapper"
    }, renderActionButtons(), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
      className: "c-selected-locations__items-list"
    }, selectedLocationsToIterate.map(function (selectedLocation) {
      return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_selected_locations_item__WEBPACK_IMPORTED_MODULE_4__["default"], {
        key: selectedLocation.location.id,
        location: selectedLocation.location,
        permissions: selectedLocation.permissions
      });
    })));
  };
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(function () {
    if (isComponentHidden) {
      return;
    }
    (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_tooltips_helper__WEBPACK_IMPORTED_MODULE_1__.parse)(refSelectedLocations.current);
    (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_tooltips_helper__WEBPACK_IMPORTED_MODULE_1__.hideAll)();
    var bootstrap = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_2__.getBootstrap)();
    var toggleButtonTooltip = bootstrap.Tooltip.getOrCreateInstance('.c-selected-locations__toggle-button');
    toggleButtonTooltip.setContent({
      '.tooltip-inner': togglerLabel
    });
  }, [isExpanded]);
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(function () {
    if (isInitLocationsDeselectionBlocked) {
      var initSelectedLocationsTemp = [];
      var selectedLocationsWithoutInitTemp = [];
      selectedLocations.forEach(function (selectedLocation) {
        if (initSelectedLocationsIds.includes(selectedLocation.location.id)) {
          initSelectedLocationsTemp.push(selectedLocation);
        } else {
          selectedLocationsWithoutInitTemp.push(selectedLocation);
        }
      });
      setInitSelectedLocations(initSelectedLocationsTemp);
      setSelectedLocationsWithoutInit(selectedLocationsWithoutInitTemp);
    }
    var onlyInitSelectedLocationsAreSelected = initSelectedLocationsIds.length === selectedLocations.length;
    setIsComponentHidden(!allowConfirmation || onlyInitSelectedLocationsAreSelected && isInitLocationsDeselectionBlocked);
  }, [selectedLocations, isInitLocationsDeselectionBlocked, allowConfirmation]);
  if (isComponentHidden) {
    return null;
  }
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: className,
    ref: refSelectedLocations
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "c-selected-locations__header"
  }, renderToggleButton(), renderSelectionCounter()), renderLocationsList());
};
/* harmony default export */ __webpack_exports__["default"] = (SelectedLocations);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/sort-switcher/sort.switcher.js":
/*!*******************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/sort-switcher/sort.switcher.js ***!
  \*******************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   SortSwitcherMenuButton: function() { return /* binding */ SortSwitcherMenuButton; }
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! prop-types */ "prop-types");
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(prop_types__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_tooltips_helper__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @ibexa-admin-ui/src/bundle/Resources/public/js/scripts/helpers/tooltips.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/tooltips.helper.js");
/* harmony import */ var _common_simple_dropdown_simple_dropdown__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../../../common/simple-dropdown/simple.dropdown */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/simple-dropdown/simple.dropdown.js");
/* harmony import */ var _universal_discovery_module__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ../../universal.discovery.module */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/universal.discovery.module.js");
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t.return && (u = t.return(), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }





var SortSwitcher = function SortSwitcher(_ref) {
  var _ref$isDisabled = _ref.isDisabled,
    isDisabled = _ref$isDisabled === void 0 ? false : _ref$isDisabled,
    _ref$disabledConfig = _ref.disabledConfig,
    disabledConfig = _ref$disabledConfig === void 0 ? null : _ref$disabledConfig;
  var _useContext = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_4__.SortingContext),
    _useContext2 = _slicedToArray(_useContext, 2),
    sorting = _useContext2[0],
    setSorting = _useContext2[1];
  var _useContext3 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_4__.SortOrderContext),
    _useContext4 = _slicedToArray(_useContext3, 2),
    sortOrder = _useContext4[0],
    setSortOrder = _useContext4[1];
  var selectedOption = _universal_discovery_module__WEBPACK_IMPORTED_MODULE_4__.SORTING_OPTIONS.find(function (option) {
    return option.sortClause === sorting && option.sortOrder === sortOrder;
  });
  var onOptionClick = function onOptionClick(option) {
    setSorting(option.sortClause);
    setSortOrder(option.sortOrder);
  };
  var disabledParams = {};
  if (isDisabled && disabledConfig) {
    disabledParams.title = disabledConfig.disabledInfoTooltipLabel;
  }
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", _extends({
    ref: function ref(node) {
      return (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_tooltips_helper__WEBPACK_IMPORTED_MODULE_2__.parse)(node);
    },
    className: "c-sort-switcher",
    "data-tooltip-container-selector": ".c-udw-tab"
  }, disabledParams), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_common_simple_dropdown_simple_dropdown__WEBPACK_IMPORTED_MODULE_3__["default"], {
    options: _universal_discovery_module__WEBPACK_IMPORTED_MODULE_4__.SORTING_OPTIONS,
    selectedOption: selectedOption,
    onOptionClick: onOptionClick,
    isDisabled: isDisabled,
    isSwitcher: true
  }));
};
SortSwitcher.propTypes = {
  isDisabled: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().bool),
  disabledConfig: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().object)
};
var SortSwitcherMenuButton = {
  id: 'sort-switcher',
  priority: 20,
  component: SortSwitcher
};
/* harmony default export */ __webpack_exports__["default"] = (SortSwitcher);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/tab-selector/tab.selector.js":
/*!*****************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/tab-selector/tab.selector.js ***!
  \*****************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _common_icon_icon__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../../../common/icon/icon */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/icon/icon.js");
/* harmony import */ var _common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../../../common/helpers/css.class.names */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/helpers/css.class.names.js");
/* harmony import */ var _universal_discovery_module__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../../universal.discovery.module */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/universal.discovery.module.js");
function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t.return && (u = t.return(), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }




var TabSelector = function TabSelector() {
  var tabs = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_3__.TabsContext);
  var tabsConfig = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_3__.TabsConfigContext);
  var _useContext = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_3__.ActiveTabContext),
    _useContext2 = _slicedToArray(_useContext, 2),
    activeTab = _useContext2[0],
    setActiveTab = _useContext2[1];
  var sortedTabs = (0,react__WEBPACK_IMPORTED_MODULE_0__.useMemo)(function () {
    return tabs.sort(function (tabA, tabB) {
      if (!tabsConfig[tabB.id] || !tabsConfig[tabA.id]) {
        return 0;
      }
      return tabsConfig[tabB.id].priority - tabsConfig[tabA.id].priority;
    });
  }, [tabs, tabsConfig]);
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "c-tab-selector"
  }, sortedTabs.map(function (tab) {
    if (tab.isHiddenOnList || tabsConfig[tab.id] && tabsConfig[tab.id].hidden) {
      return null;
    }
    var onClick = function onClick() {
      return setActiveTab(tab.id);
    };
    var className = (0,_common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_2__.createCssClassNames)({
      'c-tab-selector__item': true,
      'c-tab-selector__item--selected': tab.id === activeTab
    });
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
      className: className,
      key: tab.id,
      onClick: onClick,
      title: tab.getLabel(),
      "data-tooltip-container-selector": ".c-udw-tab"
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_common_icon_icon__WEBPACK_IMPORTED_MODULE_1__["default"], {
      customPath: tab.getIcon(),
      extraClasses: "ibexa-icon--small-medium"
    }));
  }));
};
/* harmony default export */ __webpack_exports__["default"] = (TabSelector);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/tab/tab.js":
/*!***********************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/tab/tab.js ***!
  \***********************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! prop-types */ "prop-types");
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(prop_types__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _top_menu_top_menu__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../top-menu/top.menu */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/top-menu/top.menu.js");
/* harmony import */ var _actions_menu_actions_menu__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../actions-menu/actions.menu */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/actions-menu/actions.menu.js");
/* harmony import */ var _tab_selector_tab_selector__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ../tab-selector/tab.selector */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/tab-selector/tab.selector.js");
/* harmony import */ var _selected_locations_selected_locations__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ../selected-locations/selected.locations */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/selected-locations/selected.locations.js");
/* harmony import */ var _content_create_widget_content_create_widget__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! ../content-create-widget/content.create.widget */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/content-create-widget/content.create.widget.js");
/* harmony import */ var _content_meta_preview_module__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! ../../content.meta.preview.module */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/content.meta.preview.module.js");
/* harmony import */ var _common_alert_alert__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! ../../../common/alert/alert */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/alert/alert.js");
/* harmony import */ var _common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(/*! ../../../common/helpers/css.class.names */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/helpers/css.class.names.js");
/* harmony import */ var _universal_discovery_module__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(/*! ../../universal.discovery.module */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/universal.discovery.module.js");
/* harmony import */ var _selected_items_selected_items_panel__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__(/*! ../selected-items/selected.items.panel */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/selected-items/selected.items.panel.js");
function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t.return && (u = t.return(), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }












var Tab = function Tab(_ref) {
  var children = _ref.children,
    _ref$actionsDisabledM = _ref.actionsDisabledMap,
    actionsDisabledMap = _ref$actionsDisabledM === void 0 ? {
      'content-create-button': false,
      'sort-switcher': false,
      'view-switcher': false
    } : _ref$actionsDisabledM,
    _ref$isRightSidebarHi = _ref.isRightSidebarHidden,
    isRightSidebarHidden = _ref$isRightSidebarHi === void 0 ? false : _ref$isRightSidebarHi;
  var topBarRef = (0,react__WEBPACK_IMPORTED_MODULE_0__.useRef)();
  var bottomBarRef = (0,react__WEBPACK_IMPORTED_MODULE_0__.useRef)();
  var _useState = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)('100%'),
    _useState2 = _slicedToArray(_useState, 2),
    contentHeight = _useState2[0],
    setContentHeight = _useState2[1];
  var _useContext = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_10__.SelectionConfigContext),
    isInitLocationsDeselectionBlocked = _useContext.isInitLocationsDeselectionBlocked,
    initSelectedLocationsIds = _useContext.initSelectedLocationsIds,
    deselectAlertTitle = _useContext.deselectAlertTitle;
  var _useContext2 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_10__.SelectedLocationsContext),
    _useContext3 = _slicedToArray(_useContext2, 1),
    selectedLocations = _useContext3[0];
  var _useContext4 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_10__.SelectedItemsContext),
    selectedItems = _useContext4.selectedItems;
  var dropdownPortalRef = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_10__.DropdownPortalRefContext);
  var contentStyles = {
    height: contentHeight
  };
  var showInitLocationsDeselectAlert = isInitLocationsDeselectionBlocked && initSelectedLocationsIds.length;
  var udwTabMainClassName = (0,_common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_9__.createCssClassNames)({
    'c-udw-tab__main': true,
    'c-udw-tab__main--init-locations-alert-visible': showInitLocationsDeselectAlert
  });
  var renderInitLocationsAlert = function renderInitLocationsAlert() {
    if (!showInitLocationsDeselectAlert) {
      return null;
    }
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
      className: "c-udw-tab__init-locations-alert-container"
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_common_alert_alert__WEBPACK_IMPORTED_MODULE_8__["default"], {
      type: "warning",
      title: deselectAlertTitle
    }));
  };
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useLayoutEffect)(function () {
    if (topBarRef.current && bottomBarRef.current) {
      var height = "calc(100% - ".concat(topBarRef.current.offsetHeight + bottomBarRef.current.offsetHeight, "px)");
      setContentHeight(height);
    }
  });
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "c-udw-tab"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "c-udw-tab__top-bar",
    ref: topBarRef
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_top_menu_top_menu__WEBPACK_IMPORTED_MODULE_2__["default"], {
    actionsDisabledMap: actionsDisabledMap
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "c-udw-tab__content",
    style: contentStyles
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "c-udw-tab__left-sidebar"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_content_create_widget_content_create_widget__WEBPACK_IMPORTED_MODULE_6__["default"], null), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_tab_selector_tab_selector__WEBPACK_IMPORTED_MODULE_4__["default"], null)), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: udwTabMainClassName
  }, renderInitLocationsAlert(), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "c-udw-tab__main-children"
  }, children)), !isRightSidebarHidden && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "c-udw-tab__right-sidebar"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_content_meta_preview_module__WEBPACK_IMPORTED_MODULE_7__["default"], null))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "c-udw-tab__bottom-bar",
    ref: bottomBarRef
  }, !!selectedLocations.length && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_selected_locations_selected_locations__WEBPACK_IMPORTED_MODULE_5__["default"], null), !!selectedItems.length && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_selected_items_selected_items_panel__WEBPACK_IMPORTED_MODULE_11__["default"], null), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_actions_menu_actions_menu__WEBPACK_IMPORTED_MODULE_3__["default"], null)), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "c-udw-tab__dropdown-portal",
    ref: dropdownPortalRef
  }));
};
Tab.propTypes = {
  children: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().any).isRequired,
  actionsDisabledMap: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().object),
  isRightSidebarHidden: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().bool)
};
/* harmony default export */ __webpack_exports__["default"] = (Tab);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/toggle-selection/toggle.selection.js":
/*!*************************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/toggle-selection/toggle.selection.js ***!
  \*************************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! prop-types */ "prop-types");
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(prop_types__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../../../common/helpers/css.class.names */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/helpers/css.class.names.js");
/* harmony import */ var _universal_discovery_module__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../../universal.discovery.module */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/universal.discovery.module.js");
function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t.return && (u = t.return(), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }




var ToggleSelection = function ToggleSelection(_ref) {
  var multiple = _ref.multiple,
    location = _ref.location,
    _ref$isDisabled = _ref.isDisabled,
    isDisabled = _ref$isDisabled === void 0 ? false : _ref$isDisabled,
    _ref$isHidden = _ref.isHidden,
    isHidden = _ref$isHidden === void 0 ? false : _ref$isHidden;
  var _useContext = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_3__.SelectedLocationsContext),
    _useContext2 = _slicedToArray(_useContext, 2),
    selectedLocations = _useContext2[0],
    dispatchSelectedLocationsAction = _useContext2[1];
  var isSelected = selectedLocations.some(function (selectedItem) {
    return selectedItem.location.id === location.id;
  });
  var className = (0,_common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_2__.createCssClassNames)({
    'c-udw-toggle-selection ibexa-input': true,
    'ibexa-input--checkbox': multiple,
    'c-udw-toggle-selection--hidden': isHidden
  });
  var toggleSelection = function toggleSelection() {
    var action = isSelected ? {
      type: 'REMOVE_SELECTED_LOCATION',
      id: location.id
    } : {
      type: 'ADD_SELECTED_LOCATION',
      location: location
    };
    dispatchSelectedLocationsAction(action);
  };
  if (!multiple) {
    return null;
  }
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("input", {
    type: "checkbox",
    className: className,
    checked: isSelected,
    disabled: isDisabled || isHidden,
    onChange: toggleSelection
  });
};
ToggleSelection.propTypes = {
  location: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().object).isRequired,
  multiple: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().bool).isRequired,
  isHidden: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().bool),
  isDisabled: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().bool)
};
/* harmony default export */ __webpack_exports__["default"] = (ToggleSelection);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/top-menu/top.menu.js":
/*!*********************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/top-menu/top.menu.js ***!
  \*********************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! prop-types */ "prop-types");
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(prop_types__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _top_menu_search_input__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./top.menu.search.input */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/top-menu/top.menu.search.input.js");
/* harmony import */ var _common_icon_icon__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../../../common/icon/icon */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/icon/icon.js");
/* harmony import */ var _universal_discovery_module__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ../../universal.discovery.module */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/universal.discovery.module.js");
/* harmony import */ var _common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ../../../common/helpers/css.class.names */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/helpers/css.class.names.js");
/* harmony import */ var _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! @ibexa-admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper.js");
function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t.return && (u = t.return(), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }







var TopMenu = function TopMenu(_ref) {
  var _ref$actionsDisabledM = _ref.actionsDisabledMap,
    actionsDisabledMap = _ref$actionsDisabledM === void 0 ? {
      'content-create-button': false,
      'sort-switcher': false,
      'view-switcher': false
    } : _ref$actionsDisabledM;
  var Translator = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_6__.getTranslator)();
  var adminUiConfig = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_6__.getAdminUiConfig)();
  var topMenuActions = adminUiConfig.universalDiscoveryWidget.topMenuActions;
  var title = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_4__.TitleContext);
  var cancelUDW = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_4__.CancelContext);
  var _useState = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(false),
    _useState2 = _slicedToArray(_useState, 2),
    isSearchOpened = _useState2[0],
    setIsSearchOpened = _useState2[1];
  var sortedActions = (0,react__WEBPACK_IMPORTED_MODULE_0__.useMemo)(function () {
    var actions = topMenuActions;
    return actions.sort(function (actionA, actionB) {
      return actionB.priority - actionA.priority;
    });
  }, []);
  var backTitle = Translator.trans(/* @Desc("Close") */'close.label', {}, 'ibexa_universal_discovery_widget');
  var className = (0,_common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_5__.createCssClassNames)({
    'c-top-menu': true,
    'c-top-menu--search-opened': isSearchOpened
  });
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: className
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("h2", {
    className: "c-top-menu__title-wrapper",
    "data-tooltip-container-selector": ".c-udw-tab",
    title: title
  }, title), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "c-top-menu__actions-wrapper"
  }, sortedActions.map(function (action) {
    var Component = action.component;
    var disabledData = actionsDisabledMap[action.id];
    var hasDisabledConfig = disabledData instanceof Object;
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(Component, {
      key: action.id,
      isDisabled: !!disabledData,
      disabledConfig: hasDisabledConfig ? disabledData : null
    });
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_top_menu_search_input__WEBPACK_IMPORTED_MODULE_2__["default"], {
    isSearchOpened: isSearchOpened,
    setIsSearchOpened: setIsSearchOpened
  }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("span", {
    className: "c-top-menu__cancel-btn-wrapper"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("button", {
    className: "c-top-menu__cancel-btn btn ibexa-btn ibexa-btn--ghost ibexa-btn--no-text",
    type: "button",
    onClick: cancelUDW,
    title: backTitle,
    "data-tooltip-container-selector": ".c-top-menu__cancel-btn-wrapper"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_common_icon_icon__WEBPACK_IMPORTED_MODULE_3__["default"], {
    name: "discard",
    extraClasses: "ibexa-icon--medium"
  }))));
};
TopMenu.propTypes = {
  actionsDisabledMap: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().object)
};
/* harmony default export */ __webpack_exports__["default"] = (TopMenu);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/top-menu/top.menu.search.input.js":
/*!**********************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/top-menu/top.menu.search.input.js ***!
  \**********************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! prop-types */ "prop-types");
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(prop_types__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../../../common/helpers/css.class.names */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/helpers/css.class.names.js");
/* harmony import */ var _common_icon_icon__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../../../common/icon/icon */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/icon/icon.js");
/* harmony import */ var _universal_discovery_module__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ../../universal.discovery.module */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/universal.discovery.module.js");
function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t.return && (u = t.return(), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }





var ENTER_CHAR_CODE = 13;
var TopMenuSearchInput = function TopMenuSearchInput(_ref) {
  var isSearchOpened = _ref.isSearchOpened,
    setIsSearchOpened = _ref.setIsSearchOpened;
  var _useContext = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_4__.SearchTextContext),
    _useContext2 = _slicedToArray(_useContext, 3),
    searchText = _useContext2[0],
    makeSearch = _useContext2[2];
  var _useState = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(searchText),
    _useState2 = _slicedToArray(_useState, 2),
    inputValue = _useState2[0],
    setInputValue = _useState2[1];
  var inputRef = (0,react__WEBPACK_IMPORTED_MODULE_0__.useRef)();
  var className = (0,_common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_2__.createCssClassNames)({
    'c-top-menu-search-input': true,
    'c-top-menu-search-input--search-opened': isSearchOpened
  });
  var searchBtnClassName = (0,_common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_2__.createCssClassNames)({
    'c-top-menu-search-input__search-btn btn ibexa-btn ibexa-btn--no-text': true,
    'ibexa-btn--primary': isSearchOpened,
    'ibexa-btn--tertiary': !isSearchOpened
  });
  var updateInputValue = function updateInputValue(_ref2) {
    var value = _ref2.target.value;
    return setInputValue(value);
  };
  var handleSearchBtnClick = function handleSearchBtnClick() {
    if (isSearchOpened) {
      makeSearch(inputValue);
      setIsSearchOpened(false);
    } else {
      setIsSearchOpened(true);
    }
  };
  var handleKeyPressed = function handleKeyPressed(_ref3) {
    var charCode = _ref3.charCode;
    if (charCode === ENTER_CHAR_CODE) {
      makeSearch(inputValue);
    }
  };
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(function () {
    if (isSearchOpened) {
      var _inputRef$current;
      (_inputRef$current = inputRef.current) === null || _inputRef$current === void 0 || _inputRef$current.focus();
    }
  }, [isSearchOpened]);
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(function () {
    var handleClickOutside = function handleClickOutside(event) {
      var isClickOutside = !event.target.closest('.c-top-menu-search-input');
      if (isClickOutside) {
        setIsSearchOpened(false);
      }
    };
    document.addEventListener('click', handleClickOutside, false);
    return function () {
      return document.removeEventListener('click', handleClickOutside, false);
    };
  }, []);
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: className
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("input", {
    ref: inputRef,
    type: "text",
    className: "c-top-menu-search-input__search-input",
    onChange: updateInputValue,
    onKeyPress: handleKeyPressed,
    value: inputValue
  }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("button", {
    className: searchBtnClassName,
    type: "button",
    onClick: handleSearchBtnClick
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_common_icon_icon__WEBPACK_IMPORTED_MODULE_3__["default"], {
    name: "search",
    extraClasses: "ibexa-icon--small-medium"
  })));
};
TopMenuSearchInput.propTypes = {
  setIsSearchOpened: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().func).isRequired,
  isSearchOpened: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().bool).isRequired
};
/* harmony default export */ __webpack_exports__["default"] = (TopMenuSearchInput);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/translation-selector/translation.selector.js":
/*!*********************************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/translation-selector/translation.selector.js ***!
  \*********************************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! prop-types */ "prop-types");
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(prop_types__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../../../common/helpers/css.class.names */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/helpers/css.class.names.js");
/* harmony import */ var _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! @ibexa-admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper.js");
function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t.return && (u = t.return(), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }




var MIN_ITEMS_WITH_SEARCH = 10;
var TranslationSelectorButton = function TranslationSelectorButton(_ref) {
  var hideTranslationSelector = _ref.hideTranslationSelector,
    selectTranslation = _ref.selectTranslation,
    version = _ref.version,
    isOpen = _ref.isOpen;
  var Translator = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_3__.getTranslator)();
  var adminUiConfig = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_3__.getAdminUiConfig)();
  var _useState = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(''),
    _useState2 = _slicedToArray(_useState, 2),
    filterQuery = _useState2[0],
    setFilterQuery = _useState2[1];
  var _useState3 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(''),
    _useState4 = _slicedToArray(_useState3, 2),
    activeLanguage = _useState4[0],
    setActiveLanguage = _useState4[1];
  var languageCodes = version ? version.VersionInfo.languageCodes.split(',') : [];
  var isSearchEnabled = languageCodes.length >= MIN_ITEMS_WITH_SEARCH;
  var editTranslationLabel = Translator.trans(/* @Desc("Select translation") */'meta_preview.edit_translation', {}, 'ibexa_universal_discovery_widget');
  var resetLanguageSelector = function resetLanguageSelector() {
    setFilterQuery('');
    setActiveLanguage('');
  };
  var getLanguageName = function getLanguageName(languageCode) {
    var lowerCase = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : true;
    var language = window.ibexa.adminUiConfig.languages.mappings[languageCode];
    if (!language) {
      return null;
    }
    return lowerCase ? language.name.toLowerCase() : language.name;
  };
  var filteredLanguageCodes = (0,react__WEBPACK_IMPORTED_MODULE_0__.useMemo)(function () {
    if (!filterQuery) {
      return languageCodes;
    }
    var filterQueryLowerCase = filterQuery.toLowerCase();
    return languageCodes.filter(function (languageCode) {
      var languageNameLowerCase = getLanguageName(languageCode);
      return languageNameLowerCase.includes(filterQueryLowerCase);
    });
  }, [filterQuery]);
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(function () {
    if (!isOpen) {
      resetLanguageSelector();
    }
  }, [isOpen]);
  var containerClassName = (0,_common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_2__.createCssClassNames)({
    'c-translation-selector': true,
    'ibexa-extra-actions': true,
    'ibexa-extra-actions--edit': true,
    'ibexa-extra-actions--full-height': true,
    'ibexa-extra-actions--hidden': !isOpen,
    'ibexa-extra-actions--has-search': isSearchEnabled
  });
  var searchInputWrapperClassName = (0,_common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_2__.createCssClassNames)({
    'ibexa-instant-filter__input-wrapper': true,
    'ibexa-instant-filter__input-wrapper--hidden': !isSearchEnabled
  });
  var renderLanguages = function renderLanguages() {
    return filteredLanguageCodes.map(function (languageCode) {
      var languageNodeClassName = (0,_common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_2__.createCssClassNames)({
        'ibexa-instant-filter__item': true,
        'ibexa-instant-filter__item--active': activeLanguage === languageCode
      });
      return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("button", {
        type: "button",
        key: languageCode,
        className: languageNodeClassName,
        onClick: function onClick() {
          return setActiveLanguage(languageCode);
        }
      }, adminUiConfig.languages.mappings[languageCode].name);
    });
  };
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: containerClassName
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "ibexa-extra-actions__header"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("h2", {
    className: "ibexa-extra-actions__header-content"
  }, editTranslationLabel)), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "ibexa-extra-actions__content"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "ibexa-instant-filter"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: searchInputWrapperClassName
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("input", {
    type: "text",
    className: "ibexa-instant-filter__input ibexa-input ibexa-input--text form-control",
    placeholder: Translator.trans(/*@Desc("Search...")*/'instant.filter.languages.placeholder', {}, 'ibexa_universal_discovery_widget'),
    value: filterQuery,
    onChange: function onChange(event) {
      return setFilterQuery(event.target.value);
    }
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "ibexa-instant-filter__desc"
  }, Translator.trans(/*@Desc("Languages")*/'meta_preview.instant.filter.languages.select_language.desc', {}, 'ibexa_universal_discovery_widget')), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "ibexa-instant-filter__items"
  }, renderLanguages()))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "ibexa-extra-actions__confirm-wrapper"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("button", {
    type: "submit",
    className: "btn ibexa-extra-actions__confirm-btn ibexa-btn ibexa-btn--primary",
    disabled: !activeLanguage,
    onClick: function onClick() {
      return selectTranslation(activeLanguage);
    }
  }, Translator.trans(/*@Desc("Edit")*/'meta_preview.edit.languages.edit', {}, 'ibexa_universal_discovery_widget')), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("button", {
    type: "button",
    className: "btn ibexa-btn--close ibexa-btn ibexa-btn--secondary",
    onClick: hideTranslationSelector
  }, Translator.trans(/*@Desc("Discard")*/'meta_preview.edit.languages.discard', {}, 'ibexa_universal_discovery_widget'))));
};
TranslationSelectorButton.propTypes = {
  hideTranslationSelector: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().func).isRequired,
  selectTranslation: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().func).isRequired,
  version: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().object).isRequired,
  isOpen: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().bool).isRequired
};
/* harmony default export */ __webpack_exports__["default"] = (TranslationSelectorButton);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/tree-item-toggle-selection/tree.item.toggle.selection.js":
/*!*********************************************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/tree-item-toggle-selection/tree.item.toggle.selection.js ***!
  \*********************************************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   TreeItemToggleSelectionMenuButton: function() { return /* binding */ TreeItemToggleSelectionMenuButton; }
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! prop-types */ "prop-types");
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(prop_types__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_tooltips_helper__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @ibexa-admin-ui/src/bundle/Resources/public/js/scripts/helpers/tooltips.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/tooltips.helper.js");
/* harmony import */ var _universal_discovery_module__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../../universal.discovery.module */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/universal.discovery.module.js");
/* harmony import */ var _services_universal_discovery_service__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ../../services/universal.discovery.service */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/services/universal.discovery.service.js");
/* harmony import */ var _toggle_selection_toggle_selection__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ../toggle-selection/toggle.selection */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/toggle-selection/toggle.selection.js");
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






var _window = window,
  document = _window.document;
var TreeItemToggleSelection = function TreeItemToggleSelection(_ref) {
  var locationId = _ref.locationId,
    isContainer = _ref.isContainer,
    contentTypeIdentifier = _ref.contentTypeIdentifier;
  var isUDW = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_3__.UDWContext);
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(function () {
    (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_tooltips_helper__WEBPACK_IMPORTED_MODULE_2__.parse)(document.querySelector('.c-list'));
  }, []);
  if (!isUDW) {
    return null;
  }
  var _useContext = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_3__.SelectionConfigContext),
    isInitLocationsDeselectionBlocked = _useContext.isInitLocationsDeselectionBlocked,
    initSelectedLocationsIds = _useContext.initSelectedLocationsIds;
  var _useContext2 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_3__.SelectedLocationsContext),
    _useContext3 = _slicedToArray(_useContext2, 2),
    selectedLocations = _useContext3[0],
    dispatchSelectedLocationsAction = _useContext3[1];
  var _useContext4 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_3__.MultipleConfigContext),
    _useContext5 = _slicedToArray(_useContext4, 2),
    multiple = _useContext5[0],
    multipleItemsLimit = _useContext5[1];
  var containersOnly = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_3__.ContainersOnlyContext);
  var allowedContentTypes = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_3__.AllowedContentTypesContext);
  var restInfo = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_3__.RestInfoContext);
  var isSelected = selectedLocations.some(function (selectedLocation) {
    return selectedLocation.location.id === locationId;
  });
  var isNotSelectable = containersOnly && !isContainer || allowedContentTypes && !allowedContentTypes.includes(contentTypeIdentifier);
  var isSelectionBlocked = multipleItemsLimit !== 0 && !isSelected && selectedLocations.length >= multipleItemsLimit;
  var isInitSelectedLocation = initSelectedLocationsIds.includes(locationId);
  var isDeselectionBlocked = isSelected && isInitSelectedLocation && isInitLocationsDeselectionBlocked;
  var location = {
    id: locationId
  };
  var dispatchSelectedLocationsActionWrapper = function dispatchSelectedLocationsActionWrapper(action) {
    if (action.location !== undefined) {
      (0,_services_universal_discovery_service__WEBPACK_IMPORTED_MODULE_4__.findLocationsById)(_objectSpread(_objectSpread({}, restInfo), {}, {
        id: action.location.id
      }), function (_ref2) {
        var _ref3 = _slicedToArray(_ref2, 1),
          selectedLocation = _ref3[0];
        dispatchSelectedLocationsAction(_objectSpread(_objectSpread({}, action), {}, {
          location: selectedLocation
        }));
      });
    } else {
      dispatchSelectedLocationsAction(action);
    }
  };
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_3__.SelectedLocationsContext.Provider, {
    value: [selectedLocations, dispatchSelectedLocationsActionWrapper]
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_toggle_selection_toggle_selection__WEBPACK_IMPORTED_MODULE_5__["default"], {
    location: location,
    multiple: multiple,
    isDisabled: isSelectionBlocked || isDeselectionBlocked,
    isHidden: isNotSelectable
  }), isNotSelectable && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "c-list-item__prefix-actions-item-empty"
  }));
};
var TreeItemToggleSelectionMenuButton = {
  id: 'toggle-selection-button',
  priority: 30,
  component: TreeItemToggleSelection
};
TreeItemToggleSelection.propTypes = {
  locationId: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().number).isRequired,
  isContainer: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().bool).isRequired,
  contentTypeIdentifier: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string).isRequired
};
/* harmony default export */ __webpack_exports__["default"] = (TreeItemToggleSelection);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/tree-view/tree.view.js":
/*!***********************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/tree-view/tree.view.js ***!
  \***********************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! prop-types */ "prop-types");
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(prop_types__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_user_helper__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @ibexa-admin-ui/src/bundle/Resources/public/js/scripts/helpers/user.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/user.helper.js");
/* harmony import */ var _common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../../../common/helpers/css.class.names */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/helpers/css.class.names.js");
/* harmony import */ var _helpers_locations_helper__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ../../helpers/locations.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/helpers/locations.helper.js");
/* harmony import */ var _content_tree_content_tree_module__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ../../../content-tree/content.tree.module */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/content-tree/content.tree.module.js");
/* harmony import */ var _services_universal_discovery_service__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! ../../services/universal.discovery.service */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/services/universal.discovery.service.js");
/* harmony import */ var _universal_discovery_module__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! ../../universal.discovery.module */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/universal.discovery.module.js");
/* harmony import */ var _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! @ibexa-admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper.js");
function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function _toConsumableArray(r) { return _arrayWithoutHoles(r) || _iterableToArray(r) || _unsupportedIterableToArray(r) || _nonIterableSpread(); }
function _nonIterableSpread() { throw new TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _iterableToArray(r) { if ("undefined" != typeof Symbol && null != r[Symbol.iterator] || null != r["@@iterator"]) return Array.from(r); }
function _arrayWithoutHoles(r) { if (Array.isArray(r)) return _arrayLikeToArray(r); }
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









var TreeView = function TreeView(_ref) {
  var _ref$itemsPerPage = _ref.itemsPerPage,
    itemsPerPage = _ref$itemsPerPage === void 0 ? 50 : _ref$itemsPerPage;
  var adminUiConfig = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_8__.getAdminUiConfig)();
  var _useContext = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_7__.LoadedLocationsMapContext),
    _useContext2 = _slicedToArray(_useContext, 2),
    loadedLocationsMap = _useContext2[0],
    dispatchLoadedLocationsAction = _useContext2[1];
  var _useContext3 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_7__.MarkedLocationIdContext),
    _useContext4 = _slicedToArray(_useContext3, 2),
    markedLocationId = _useContext4[0],
    setMarkedLocationId = _useContext4[1];
  var _useContext5 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_7__.MultipleConfigContext),
    _useContext6 = _slicedToArray(_useContext5, 1),
    multiple = _useContext6[0];
  var _useContext7 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_7__.SelectedLocationsContext),
    _useContext8 = _slicedToArray(_useContext7, 2),
    dispatchSelectedLocationsAction = _useContext8[1];
  var _useContext9 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_7__.SortOrderContext),
    _useContext0 = _slicedToArray(_useContext9, 1),
    sortOrder = _useContext0[0];
  var _useContext1 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_7__.SortingContext),
    _useContext10 = _slicedToArray(_useContext1, 1),
    sorting = _useContext10[0];
  var allowedContentTypes = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_7__.AllowedContentTypesContext);
  var containersOnly = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_7__.ContainersOnlyContext);
  var contentTypesMap = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_7__.ContentTypesMapContext);
  var restInfo = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_7__.RestInfoContext);
  var rootLocationId = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_7__.RootLocationIdContext);
  var locationData = (0,react__WEBPACK_IMPORTED_MODULE_0__.useMemo)(function () {
    return (0,_helpers_locations_helper__WEBPACK_IMPORTED_MODULE_4__.findMarkedLocation)(loadedLocationsMap, markedLocationId);
  }, [markedLocationId, loadedLocationsMap]);
  var userId = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_user_helper__WEBPACK_IMPORTED_MODULE_2__.getId)();
  var expandItem = function expandItem(item, event) {
    event.preventDefault();
    event.currentTarget.closest('.c-list-item__row').querySelector('.c-list-item__toggler').click();
  };
  var markLocation = function markLocation(item) {
    var locationId = item.locationId;
    if (locationId === markedLocationId) {
      return;
    }
    (0,_services_universal_discovery_service__WEBPACK_IMPORTED_MODULE_6__.loadAccordionData)(_objectSpread(_objectSpread({}, restInfo), {}, {
      parentLocationId: locationId,
      sortClause: sorting,
      sortOrder: sortOrder,
      rootLocationId: rootLocationId
    }), function (locationsMap) {
      var location = locationsMap[locationsMap.length - 1].location;
      var contentTypeInfo = contentTypesMap[location.ContentInfo.Content.ContentType._href];
      var isContainer = contentTypeInfo.isContainer;
      var isNotSelectable = containersOnly && !isContainer || allowedContentTypes && !allowedContentTypes.includes(contentTypeInfo.identifier);
      setMarkedLocationId(locationId);
      dispatchLoadedLocationsAction({
        type: 'SET_LOCATIONS',
        data: locationsMap
      });
      if (!multiple) {
        dispatchSelectedLocationsAction({
          type: 'CLEAR_SELECTED_LOCATIONS'
        });
        if (!isNotSelectable) {
          dispatchSelectedLocationsAction({
            type: 'REPLACE_SELECTED_LOCATIONS',
            locations: [{
              location: location
            }]
          });
        }
      }
    });
  };
  var _readSubtreeRecursive = function readSubtreeRecursive(tree) {
    if (tree.length === 0) {
      return [];
    }
    var location = tree.shift();
    return [{
      children: _readSubtreeRecursive(tree),
      limit: itemsPerPage,
      locationId: location.parentLocationId,
      offset: 0,
      '_media-type': 'application/vnd.ibexa.api.ContentTreeLoadSubtreeRequestNode'
    }];
  };
  var readSubtree = function readSubtree() {
    return _readSubtreeRecursive(_toConsumableArray(loadedLocationsMap));
  };
  var currentLocationPath = locationData && locationData.location ? locationData.location.pathString : '/1/';
  var locationsLoaded = loadedLocationsMap.length > 1 || loadedLocationsMap.length === 1 && loadedLocationsMap[0].subitems.length > 0;
  var contentTreeVisible = markedLocationId !== null && locationsLoaded || markedLocationId === null;
  var className = (0,_common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_3__.createCssClassNames)({
    'c-tree': true,
    'c-tree--single-select': !multiple
  });
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: className
  }, contentTreeVisible && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_content_tree_content_tree_module__WEBPACK_IMPORTED_MODULE_5__["default"], {
    userId: userId,
    currentLocationPath: currentLocationPath,
    rootLocationId: rootLocationId,
    subitemsLimit: adminUiConfig.contentTree.childrenLoadMaxLimi,
    subitemsLoadLimit: adminUiConfig.contentTree.loadMoreLimit,
    treeMaxDepth: adminUiConfig.contentTree.treeMaxDepth,
    restInfo: restInfo,
    onClickItem: expandItem,
    readSubtree: readSubtree,
    afterItemToggle: markLocation,
    sort: {
      sortClause: sorting,
      sortOrder: sortOrder
    },
    resizable: false
  }));
};
TreeView.propTypes = {
  itemsPerPage: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().number)
};
/* harmony default export */ __webpack_exports__["default"] = (TreeView);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/view-switcher/view.switcher.js":
/*!*******************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/view-switcher/view.switcher.js ***!
  \*******************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   ViewSwitcherButton: function() { return /* binding */ ViewSwitcherButton; }
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! prop-types */ "prop-types");
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(prop_types__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _common_simple_dropdown_simple_dropdown__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../../../common/simple-dropdown/simple.dropdown */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/simple-dropdown/simple.dropdown.js");
/* harmony import */ var _Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../../../../../../Resources/public/js/scripts/helpers/context.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper.js");
/* harmony import */ var _universal_discovery_module__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ../../universal.discovery.module */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/universal.discovery.module.js");
function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t.return && (u = t.return(), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }





var ViewSwitcher = function ViewSwitcher(_ref) {
  var _ref$isDisabled = _ref.isDisabled,
    isDisabled = _ref$isDisabled === void 0 ? false : _ref$isDisabled;
  var Translator = (0,_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_3__.getTranslator)();
  var viewLabel = Translator.trans(/* @Desc("View") */'view_switcher.view', {}, 'ibexa_universal_discovery_widget');
  var _useContext = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_4__.CurrentViewContext),
    _useContext2 = _slicedToArray(_useContext, 2),
    currentView = _useContext2[0],
    setCurrentView = _useContext2[1];
  var _useContext3 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_4__.ViewContext),
    views = _useContext3.views;
  var selectedOption = views.find(function (option) {
    return option.value === currentView;
  });
  var onOptionClick = function onOptionClick(_ref2) {
    var value = _ref2.value;
    setCurrentView(value);
  };
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "c-udw-view-switcher"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_common_simple_dropdown_simple_dropdown__WEBPACK_IMPORTED_MODULE_2__["default"], {
    options: views,
    selectedOption: selectedOption,
    onOptionClick: onOptionClick,
    isDisabled: isDisabled,
    selectedItemLabel: viewLabel,
    isSwitcher: true
  }));
};
ViewSwitcher.propTypes = {
  isDisabled: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().bool)
};
var ViewSwitcherButton = {
  id: 'view-switcher',
  priority: 10,
  component: ViewSwitcher
};
/* harmony default export */ __webpack_exports__["default"] = (ViewSwitcher);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/config.loader.js":
/*!******************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/config.loader.js ***!
  \******************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _universal_discovery_module__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./universal.discovery.module */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/universal.discovery.module.js");
/* harmony import */ var _bookmarks_tab_module__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./bookmarks.tab.module */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/bookmarks.tab.module.js");
/* harmony import */ var _browse_tab_module__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./browse.tab.module */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/browse.tab.module.js");
/* harmony import */ var _content_create_tab_module__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./content.create.tab.module */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/content.create.tab.module.js");
/* harmony import */ var _content_edit_tab_module__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ./content.edit.tab.module */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/content.edit.tab.module.js");
/* harmony import */ var _search_tab_module__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ./search.tab.module */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/search.tab.module.js");
/* harmony import */ var _components_sort_switcher_sort_switcher__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! ./components/sort-switcher/sort.switcher */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/sort-switcher/sort.switcher.js");
/* harmony import */ var _components_content_create_button_content_create_button__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! ./components/content-create-button/content.create.button */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/content-create-button/content.create.button.js");
/* harmony import */ var _components_view_switcher_view_switcher__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! ./components/view-switcher/view.switcher */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/view-switcher/view.switcher.js");
/* harmony import */ var _components_content_edit_button_selected_item_edit_button__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(/*! ./components/content-edit-button/selected.item.edit.button */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/content-edit-button/selected.item.edit.button.js");
/* harmony import */ var _components_tree_item_toggle_selection_tree_item_toggle_selection__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(/*! ./components/tree-item-toggle-selection/tree.item.toggle.selection */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/tree-item-toggle-selection/tree.item.toggle.selection.js");











(function (ibexa) {
  ibexa.addConfig('modules.UniversalDiscovery', _universal_discovery_module__WEBPACK_IMPORTED_MODULE_0__["default"]);
  ibexa.addConfig('adminUiConfig.universalDiscoveryWidget.tabs', [_bookmarks_tab_module__WEBPACK_IMPORTED_MODULE_1__.BookmarksTab], true);
  ibexa.addConfig('adminUiConfig.universalDiscoveryWidget.tabs', [_browse_tab_module__WEBPACK_IMPORTED_MODULE_2__.BrowseTab], true);
  ibexa.addConfig('adminUiConfig.universalDiscoveryWidget.tabs', [_content_create_tab_module__WEBPACK_IMPORTED_MODULE_3__.ContentCreateTab], true);
  ibexa.addConfig('adminUiConfig.universalDiscoveryWidget.tabs', [_content_edit_tab_module__WEBPACK_IMPORTED_MODULE_4__.ContentEditTab], true);
  ibexa.addConfig('adminUiConfig.universalDiscoveryWidget.tabs', [_search_tab_module__WEBPACK_IMPORTED_MODULE_5__.SearchTab], true);
  ibexa.addConfig('adminUiConfig.universalDiscoveryWidget.topMenuActions', [_components_content_create_button_content_create_button__WEBPACK_IMPORTED_MODULE_7__.ContentCreateButtonMenuItem], true);
  ibexa.addConfig('adminUiConfig.universalDiscoveryWidget.topMenuActions', [_components_sort_switcher_sort_switcher__WEBPACK_IMPORTED_MODULE_6__.SortSwitcherMenuButton], true);
  ibexa.addConfig('adminUiConfig.universalDiscoveryWidget.topMenuActions', [_components_view_switcher_view_switcher__WEBPACK_IMPORTED_MODULE_8__.ViewSwitcherButton], true);
  ibexa.addConfig('adminUiConfig.universalDiscoveryWidget.selectedItemActions', [_components_content_edit_button_selected_item_edit_button__WEBPACK_IMPORTED_MODULE_9__.SelectedItemEditMenuButton], true);
  ibexa.addConfig('adminUiConfig.contentTreeWidget.secondaryItemActions', [_components_tree_item_toggle_selection_tree_item_toggle_selection__WEBPACK_IMPORTED_MODULE_10__.TreeItemToggleSelectionMenuButton], true);
})(window.ibexa);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/content.create.tab.module.js":
/*!******************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/content.create.tab.module.js ***!
  \******************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   ContentCreateTab: function() { return /* binding */ ContentCreateTab; },
/* harmony export */   "default": function() { return /* binding */ ContentCreateTabModule; }
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _universal_discovery_module__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./universal.discovery.module */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/universal.discovery.module.js");
/* harmony import */ var _services_universal_discovery_service__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./services/universal.discovery.service */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/services/universal.discovery.service.js");
/* harmony import */ var _common_helpers_deep_clone_helper__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../common/helpers/deep.clone.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/helpers/deep.clone.helper.js");
/* harmony import */ var _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_icon_helper__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! @ibexa-admin-ui/src/bundle/Resources/public/js/scripts/helpers/icon.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/icon.helper.js");
/* harmony import */ var _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! @ibexa-admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper.js");
function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function _toConsumableArray(r) { return _arrayWithoutHoles(r) || _iterableToArray(r) || _unsupportedIterableToArray(r) || _nonIterableSpread(); }
function _nonIterableSpread() { throw new TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _iterableToArray(r) { if ("undefined" != typeof Symbol && null != r[Symbol.iterator] || null != r["@@iterator"]) return Array.from(r); }
function _arrayWithoutHoles(r) { if (Array.isArray(r)) return _arrayLikeToArray(r); }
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






var ContentCreateTabModule = function ContentCreateTabModule() {
  var Routing = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_5__.getRouting)();
  var _useContext = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_1__.ContentOnTheFlyDataContext),
    _useContext2 = _slicedToArray(_useContext, 2),
    contentOnTheFlyData = _useContext2[0],
    setContentOnTheFlyData = _useContext2[1];
  var tabs = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_1__.TabsContext);
  var contentOnTheFlyConfig = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_1__.ContentOnTheFlyConfigContext);
  var onConfirm = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_1__.ConfirmContext);
  var restInfo = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_1__.RestInfoContext);
  var _useContext3 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_1__.ActiveTabContext),
    _useContext4 = _slicedToArray(_useContext3, 2),
    setActiveTab = _useContext4[1];
  var _useContext5 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_1__.CreateContentWidgetContext),
    _useContext6 = _slicedToArray(_useContext5, 2),
    setCreateContentVisible = _useContext6[1];
  var _useContext7 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_1__.SelectedLocationsContext),
    _useContext8 = _slicedToArray(_useContext7, 2),
    selectedLocations = _useContext8[0],
    dispatchSelectedLocationsAction = _useContext8[1];
  var _useContext9 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_1__.LoadedLocationsMapContext),
    _useContext0 = _slicedToArray(_useContext9, 2),
    loadedLocationsMap = _useContext0[0],
    dispatchLoadedLocationsAction = _useContext0[1];
  var _useContext1 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_1__.MultipleConfigContext),
    _useContext10 = _slicedToArray(_useContext1, 1),
    multiple = _useContext10[0];
  var iframeRef = /*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.createRef)();
  var getIframeUrl = function getIframeUrl() {
    var locationId = contentOnTheFlyData.locationId,
      languageCode = contentOnTheFlyData.languageCode,
      contentTypeIdentifier = contentOnTheFlyData.contentTypeIdentifier;
    return Routing.generate('ibexa.content.on_the_fly.create', {
      locationId: locationId,
      languageCode: languageCode,
      contentTypeIdentifier: contentTypeIdentifier
    });
  };
  var cancelContentCreate = function cancelContentCreate() {
    setCreateContentVisible(false);
    setContentOnTheFlyData({});
    setActiveTab(tabs[0].id);
  };
  var publishContent = function publishContent() {
    var submitButton = iframeRef.current.contentWindow.document.body.querySelector('[data-action="publish"]');
    if (submitButton) {
      submitButton.click();
    }
  };
  var handleCancelInIframe = function handleCancelInIframe(event) {
    event.preventDefault();
    cancelContentCreate();
  };
  var handleIframeLoad = function handleIframeLoad() {
    var locationId = iframeRef.current.contentWindow.document.querySelector('meta[name="LocationID"]');
    var iframeBody = iframeRef.current.contentWindow.document.body;
    var iframeConfirmBtn = iframeBody.querySelector('.ibexa-context-menu .ibexa-btn--confirm');
    var iframeCancelBtn = iframeBody.querySelector('.ibexa-context-menu .ibexa-btn--cancel');
    var iframeCloseBtn = iframeBody.querySelector('.ibexa-anchor-navigation-menu__close');
    if (locationId) {
      (0,_services_universal_discovery_service__WEBPACK_IMPORTED_MODULE_2__.findLocationsById)(_objectSpread(_objectSpread({}, restInfo), {}, {
        id: parseInt(locationId.content, 10)
      }), function (createdItems) {
        if (contentOnTheFlyConfig.autoConfirmAfterPublish) {
          var items = multiple ? [].concat(_toConsumableArray(selectedLocations), [{
            location: createdItems[0]
          }]) : [{
            location: createdItems[0]
          }];
          onConfirm(items);
          return;
        }
        var clonedLoadedLocations = (0,_common_helpers_deep_clone_helper__WEBPACK_IMPORTED_MODULE_3__["default"])(loadedLocationsMap);
        var parentLocationData = clonedLoadedLocations[clonedLoadedLocations.length - 1];
        var action = multiple ? {
          type: 'ADD_SELECTED_LOCATION',
          location: createdItems[0]
        } : {
          type: 'REPLACE_SELECTED_LOCATIONS',
          locations: [{
            location: createdItems[0]
          }]
        };
        parentLocationData.subitems = [];
        parentLocationData.totalCount = parentLocationData.totalCount + 1;
        dispatchLoadedLocationsAction({
          type: 'SET_LOCATIONS',
          data: clonedLoadedLocations
        });
        dispatchSelectedLocationsAction(action);
        cancelContentCreate();
      });
    }
    iframeConfirmBtn === null || iframeConfirmBtn === void 0 || iframeConfirmBtn.addEventListener('click', publishContent, false);
    iframeCancelBtn === null || iframeCancelBtn === void 0 || iframeCancelBtn.addEventListener('click', handleCancelInIframe, false);
    iframeCloseBtn === null || iframeCloseBtn === void 0 || iframeCloseBtn.addEventListener('click', handleCancelInIframe, false);
  };
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "m-content-create"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("iframe", {
    src: getIframeUrl(),
    className: "m-content-create__iframe",
    ref: iframeRef,
    onLoad: handleIframeLoad
  }));
};
var ContentCreateTab = {
  id: 'content-create',
  component: ContentCreateTabModule,
  getLabel: function getLabel() {
    var Translator = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_5__.getTranslator)();
    return Translator.trans(/* @Desc("Content create") */'content_create.label', {}, 'ibexa_universal_discovery_widget');
  },
  getIcon: function getIcon() {
    return (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_icon_helper__WEBPACK_IMPORTED_MODULE_4__.getIconPath)('search');
  },
  isHiddenOnList: true
};


/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/content.edit.tab.module.js":
/*!****************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/content.edit.tab.module.js ***!
  \****************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   ContentEditTab: function() { return /* binding */ ContentEditTab; },
/* harmony export */   "default": function() { return /* binding */ ContentEditTabModule; }
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _universal_discovery_module__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./universal.discovery.module */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/universal.discovery.module.js");
/* harmony import */ var _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @ibexa-admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper.js");
/* harmony import */ var _services_universal_discovery_service__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./services/universal.discovery.service */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/services/universal.discovery.service.js");
/* harmony import */ var _common_helpers_deep_clone_helper__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ../common/helpers/deep.clone.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/helpers/deep.clone.helper.js");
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





var ContentEditTabModule = function ContentEditTabModule() {
  var Routing = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_2__.getRouting)();
  var restInfo = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_1__.RestInfoContext);
  var _useContext = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_1__.ActiveTabContext),
    _useContext2 = _slicedToArray(_useContext, 3),
    setActiveTab = _useContext2[1],
    previousActiveTab = _useContext2[2];
  var _useContext3 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_1__.LoadedLocationsMapContext),
    _useContext4 = _slicedToArray(_useContext3, 2),
    loadedLocationsMap = _useContext4[0],
    dispatchLoadedLocationsAction = _useContext4[1];
  var _useContext5 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_1__.SelectedLocationsContext),
    _useContext6 = _slicedToArray(_useContext5, 2),
    selectedLocations = _useContext6[0],
    dispatchSelectedLocationsAction = _useContext6[1];
  var _useContext7 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_1__.EditOnTheFlyDataContext),
    _useContext8 = _slicedToArray(_useContext7, 2),
    editOnTheFlyData = _useContext8[0],
    setEditOnTheFlyData = _useContext8[1];
  var iframeRef = (0,react__WEBPACK_IMPORTED_MODULE_0__.useRef)();
  var publishContent = function publishContent() {
    var submitButton = iframeRef.current.contentWindow.document.body.querySelector('[data-action="publish"]');
    if (submitButton) {
      submitButton.click();
    }
  };
  var cancelContentEdit = function cancelContentEdit() {
    setActiveTab(previousActiveTab);
    setEditOnTheFlyData({});
  };
  var handleContentPublished = function handleContentPublished(locationId) {
    var clonedLocationsMap = (0,_common_helpers_deep_clone_helper__WEBPACK_IMPORTED_MODULE_4__["default"])(loadedLocationsMap);
    var isInSubitems = false;
    (0,_services_universal_discovery_service__WEBPACK_IMPORTED_MODULE_3__.findLocationsByParentLocationId)(_objectSpread(_objectSpread({}, restInfo), {}, {
      parentLocationId: locationId
    }), function (response) {
      var clonedSelectedLocation = (0,_common_helpers_deep_clone_helper__WEBPACK_IMPORTED_MODULE_4__["default"])(selectedLocations);
      var index = clonedSelectedLocation.findIndex(function (clonedLocation) {
        return clonedLocation.location.id === locationId;
      });
      if (index !== -1) {
        clonedSelectedLocation[index].location = response.location;
        dispatchSelectedLocationsAction({
          type: 'REPLACE_SELECTED_LOCATIONS',
          locations: clonedSelectedLocation
        });
      }
      dispatchLoadedLocationsAction({
        type: 'UPDATE_LOCATIONS',
        data: response
      });
    });
    clonedLocationsMap.forEach(function (clonedLocation) {
      var subitem = clonedLocation.subitems.find(function (_ref) {
        var location = _ref.location;
        return location.id === locationId;
      });
      if (subitem) {
        clonedLocation.subitems = [];
        isInSubitems = true;
      }
    });
    if (isInSubitems) {
      dispatchLoadedLocationsAction({
        type: 'SET_LOCATIONS',
        data: clonedLocationsMap
      });
    }
    cancelContentEdit();
  };
  var handleIframeLoad = function handleIframeLoad() {
    var locationId = iframeRef.current.contentWindow.document.querySelector('meta[name="LocationID"]');
    var iframeBody = iframeRef.current.contentWindow.document.body;
    var iframeConfirmBtn = iframeBody.querySelector('.ibexa-context-menu .ibexa-btn--confirm');
    var iframeCancelBtn = iframeBody.querySelector('.ibexa-context-menu .ibexa-btn--cancel');
    var iframeCloseBtn = iframeBody.querySelector('.ibexa-anchor-navigation-menu__close');
    if (locationId) {
      handleContentPublished(parseInt(locationId.content, 10));
    }
    iframeConfirmBtn === null || iframeConfirmBtn === void 0 || iframeConfirmBtn.addEventListener('click', publishContent, false);
    iframeCancelBtn === null || iframeCancelBtn === void 0 || iframeCancelBtn.addEventListener('click', cancelContentEdit, false);
    iframeCloseBtn === null || iframeCloseBtn === void 0 || iframeCloseBtn.addEventListener('click', cancelContentEdit, false);
  };
  var iframeUrl = Routing.generate('ibexa.content.on_the_fly.edit', {
    contentId: editOnTheFlyData.contentId,
    versionNo: editOnTheFlyData.versionNo,
    languageCode: editOnTheFlyData.languageCode,
    locationId: editOnTheFlyData.locationId
  }, true);
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "c-content-edit"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("iframe", {
    src: iframeUrl,
    className: "c-content-edit__iframe",
    ref: iframeRef,
    onLoad: handleIframeLoad
  }));
};
var ContentEditTab = {
  id: 'content-edit',
  component: ContentEditTabModule,
  getLabel: function getLabel() {
    var Translator = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_2__.getTranslator)();
    return Translator.trans(/* @Desc("Content edit") */'content_edit.label', {}, 'ibexa_universal_discovery_widget');
  },
  isHiddenOnList: true
};


/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/content.meta.preview.module.js":
/*!********************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/content.meta.preview.module.js ***!
  \********************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _common_icon_icon__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../common/icon/icon */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/icon/icon.js");
/* harmony import */ var _common_thumbnail_thumbnail__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../common/thumbnail/thumbnail */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/thumbnail/thumbnail.tsx");
/* harmony import */ var _common_thumbnail_thumbnail__WEBPACK_IMPORTED_MODULE_2___default = /*#__PURE__*/__webpack_require__.n(_common_thumbnail_thumbnail__WEBPACK_IMPORTED_MODULE_2__);
/* harmony import */ var _common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../common/helpers/css.class.names */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/helpers/css.class.names.js");
/* harmony import */ var _common_spinner_spinner__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ../common/spinner/spinner */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/spinner/spinner.js");
/* harmony import */ var _helpers_locations_helper__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ./helpers/locations.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/helpers/locations.helper.js");
/* harmony import */ var _services_universal_discovery_service__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! ./services/universal.discovery.service */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/services/universal.discovery.service.js");
/* harmony import */ var _components_content_edit_button_content_edit_button__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! ./components/content-edit-button/content.edit.button */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/content-edit-button/content.edit.button.js");
/* harmony import */ var _universal_discovery_module__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! ./universal.discovery.module */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/universal.discovery.module.js");
/* harmony import */ var _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_timezone_helper__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(/*! @ibexa-admin-ui/src/bundle/Resources/public/js/scripts/helpers/timezone.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/timezone.helper.js");
/* harmony import */ var _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_tooltips_helper__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(/*! @ibexa-admin-ui/src/bundle/Resources/public/js/scripts/helpers/tooltips.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/tooltips.helper.js");
/* harmony import */ var _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__(/*! @ibexa-admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper.js");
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












var ContentMetaPreview = function ContentMetaPreview() {
  var Translator = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_11__.getTranslator)();
  var Routing = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_11__.getRouting)();
  var adminUiConfig = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_11__.getAdminUiConfig)();
  var refContentMetaPreview = (0,react__WEBPACK_IMPORTED_MODULE_0__.useRef)(null);
  var _useContext = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_8__.MarkedLocationIdContext),
    _useContext2 = _slicedToArray(_useContext, 1),
    markedLocationId = _useContext2[0];
  var _useContext3 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_8__.LoadedLocationsMapContext),
    _useContext4 = _slicedToArray(_useContext3, 2),
    loadedLocationsMap = _useContext4[0],
    dispatchLoadedLocationsAction = _useContext4[1];
  var contentTypesMap = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_8__.ContentTypesMapContext);
  var restInfo = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_8__.RestInfoContext);
  var allowRedirects = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_8__.AllowRedirectsContext);
  var locationData = (0,react__WEBPACK_IMPORTED_MODULE_0__.useMemo)(function () {
    return (0,_helpers_locations_helper__WEBPACK_IMPORTED_MODULE_5__.findMarkedLocation)(loadedLocationsMap, markedLocationId);
  }, [markedLocationId, loadedLocationsMap]);
  var lastModifiedLabel = Translator.trans(/* @Desc("Modified") */'meta_preview.last_modified', {}, 'ibexa_universal_discovery_widget');
  var creationDateLabel = Translator.trans(/* @Desc("Created") */'meta_preview.creation_date', {}, 'ibexa_universal_discovery_widget');
  var translationsLabel = Translator.trans(/* @Desc("Translations") */'meta_preview.translations', {}, 'ibexa_universal_discovery_widget');
  var languages = adminUiConfig.languages,
    timezone = adminUiConfig.timezone,
    dateFormat = adminUiConfig.dateFormat;
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(function () {
    (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_tooltips_helper__WEBPACK_IMPORTED_MODULE_10__.parse)(refContentMetaPreview.current);
  });
  if (!markedLocationId || markedLocationId === _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_11__.SYSTEM_ROOT_LOCATION_ID || !locationData) {
    return null;
  }
  var bookmarked = locationData.bookmarked,
    location = locationData.location,
    version = locationData.version,
    permissions = locationData.permissions;
  var bookmarkIconName = bookmarked ? 'bookmark-active' : 'bookmark';
  var isLocationDataLoaded = !!(location && version);
  var toggleBookmarked = function toggleBookmarked() {
    var toggleBookmark = bookmarked ? _services_universal_discovery_service__WEBPACK_IMPORTED_MODULE_6__.removeBookmark : _services_universal_discovery_service__WEBPACK_IMPORTED_MODULE_6__.addBookmark;
    toggleBookmark(_objectSpread(_objectSpread({}, restInfo), {}, {
      locationId: location.id
    }), function () {
      dispatchLoadedLocationsAction({
        type: 'UPDATE_LOCATIONS',
        data: _objectSpread(_objectSpread({}, locationData), {}, {
          bookmarked: !bookmarked
        })
      });
    });
  };
  var previewContent = function previewContent() {
    location.href = Routing.generate('ibexa.content.view', {
      contentId: location.ContentInfo.Content._id,
      locationId: location.id
    }, true);
  };
  var renderActions = function renderActions() {
    var previewLabel = Translator.trans(/* @Desc("Preview") */'meta_preview.preview', {}, 'ibexa_universal_discovery_widget');
    var editLabel = Translator.trans(/* @Desc("Edit") */'meta_preview.edit', {}, 'ibexa_universal_discovery_widget');
    var bookmarksAddLabel = Translator.trans(/* @Desc("Add to bookmarks") */'meta_preview.bookmarks_add', {}, 'ibexa_universal_discovery_widget');
    var bookmarksRemoveLabel = Translator.trans(/* @Desc("Remove from bookmarks") */'meta_preview.bookrmarks_remove', {}, 'ibexa_universal_discovery_widget');
    var previewButton = allowRedirects ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
      className: "c-content-meta-preview__action-item"
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("button", {
      className: "c-content-meta-preview__preview-button btn ibexa-btn ibexa-btn--ghost",
      type: "button",
      onClick: previewContent
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_common_icon_icon__WEBPACK_IMPORTED_MODULE_1__["default"], {
      name: "view",
      extraClasses: "ibexa-icon--small-medium"
    }), previewLabel)) : null;
    var hasAccess = permissions && permissions.edit.hasAccess;
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
      className: "c-content-meta-preview__actions"
    }, previewButton, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
      className: "c-content-meta-preview__action-item"
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_components_content_edit_button_content_edit_button__WEBPACK_IMPORTED_MODULE_7__["default"], {
      location: location,
      version: version,
      isDisabled: !hasAccess,
      label: editLabel
    })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
      className: "c-content-meta-preview__action-item"
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("button", {
      className: "c-content-meta-preview__toggle-bookmark-button btn ibexa-btn ibexa-btn--ghost",
      type: "button",
      onClick: toggleBookmarked
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_common_icon_icon__WEBPACK_IMPORTED_MODULE_1__["default"], {
      name: bookmarkIconName,
      extraClasses: "ibexa-icon--small-medium"
    }), bookmarked ? bookmarksRemoveLabel : bookmarksAddLabel)));
  };
  var renderMetaPreviewLoadingSpinner = function renderMetaPreviewLoadingSpinner() {
    var spinnerWrapperClassName = (0,_common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_3__.createCssClassNames)({
      'c-content-meta-preview__loading-spinner-wrapper': true,
      'c-content-meta-preview__loading-spinner-wrapper--hidden': isLocationDataLoaded
    });
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
      className: spinnerWrapperClassName
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_common_spinner_spinner__WEBPACK_IMPORTED_MODULE_4__["default"], null));
  };
  var renderMetaPreview = function renderMetaPreview() {
    if (!isLocationDataLoaded) {
      return;
    }
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement((react__WEBPACK_IMPORTED_MODULE_0___default().Fragment), null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
      className: "c-content-meta-preview__preview"
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement((_common_thumbnail_thumbnail__WEBPACK_IMPORTED_MODULE_2___default()), {
      thumbnailData: version.Thumbnail,
      iconExtraClasses: "ibexa-icon--extra-large"
    })), renderActions(), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
      className: "c-content-meta-preview__header"
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("span", {
      className: "c-content-meta-preview__content-name"
    }, location.ContentInfo.Content.TranslatedName)), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
      className: "c-content-meta-preview__info"
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
      className: "c-content-meta-preview__content-type-name"
    }, contentTypesMap[location.ContentInfo.Content.ContentType._href].name), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
      className: "c-content-meta-preview__details"
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
      className: "c-content-meta-preview__details-item"
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
      className: "c-content-meta-preview__details-item-row"
    }, lastModifiedLabel), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
      className: "c-content-meta-preview__details-item-row"
    }, (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_timezone_helper__WEBPACK_IMPORTED_MODULE_9__.formatShortDateTime)(new Date(location.ContentInfo.Content.lastModificationDate), timezone, dateFormat.shortDateTimeFormat))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
      className: "c-content-meta-preview__details-item"
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
      className: "c-content-meta-preview__details-item-row"
    }, creationDateLabel), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
      className: "c-content-meta-preview__details-item-row"
    }, (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_timezone_helper__WEBPACK_IMPORTED_MODULE_9__.formatShortDateTime)(new Date(location.ContentInfo.Content.publishedDate), timezone, dateFormat.shortDateTimeFormat))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
      className: "c-content-meta-preview__details-item"
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
      className: "c-content-meta-preview__details-item-row"
    }, translationsLabel), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
      className: "c-content-meta-preview__details-item-row c-content-meta-preview__translations-wrapper"
    }, version.VersionInfo.languageCodes.split(',').map(function (languageCode) {
      return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("span", {
        key: languageCode,
        className: "c-content-meta-preview__translation"
      }, languages.mappings[languageCode].name);
    }))))));
  };
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "c-content-meta-preview",
    ref: refContentMetaPreview
  }, renderMetaPreviewLoadingSpinner(), renderMetaPreview());
};
/* harmony default export */ __webpack_exports__["default"] = (ContentMetaPreview);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/helpers/locations.helper.js":
/*!*****************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/helpers/locations.helper.js ***!
  \*****************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   findMarkedLocation: function() { return /* binding */ findMarkedLocation; }
/* harmony export */ });
var findMarkedLocation = function findMarkedLocation(loadedLocationsMap, markedLocationId) {
  var _lastLoadedLocation$s;
  var markedLocation = loadedLocationsMap.find(function (_ref) {
    var parentLocationId = _ref.parentLocationId;
    return parentLocationId === markedLocationId;
  });
  if (markedLocation) {
    return markedLocation;
  } else if (!loadedLocationsMap.length) {
    return {};
  }
  var lastLoadedLocation = loadedLocationsMap[loadedLocationsMap.length - 1];
  return (_lastLoadedLocation$s = lastLoadedLocation.subitems.find(function (_ref2) {
    var location = _ref2.location;
    return location.id === markedLocationId;
  })) !== null && _lastLoadedLocation$s !== void 0 ? _lastLoadedLocation$s : {};
};

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/helpers/selected.locations.helper.js":
/*!**************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/helpers/selected.locations.helper.js ***!
  \**************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   checkIsSelectable: function() { return /* binding */ checkIsSelectable; },
/* harmony export */   checkIsSelected: function() { return /* binding */ checkIsSelected; },
/* harmony export */   checkIsSelectionBlocked: function() { return /* binding */ checkIsSelectionBlocked; }
/* harmony export */ });
var checkIsSelectable = function checkIsSelectable(_ref) {
  var _allowedContentTypes$;
  var location = _ref.location,
    contentTypesMap = _ref.contentTypesMap,
    allowedContentTypes = _ref.allowedContentTypes,
    containersOnly = _ref.containersOnly;
  var contentType = contentTypesMap[location.ContentInfo.Content.ContentType._href];
  var isContainer = contentType.isContainer,
    identifier = contentType.identifier;
  var isAllowedContentType = (_allowedContentTypes$ = allowedContentTypes === null || allowedContentTypes === void 0 ? void 0 : allowedContentTypes.includes(identifier)) !== null && _allowedContentTypes$ !== void 0 ? _allowedContentTypes$ : true;
  return (!containersOnly || isContainer) && isAllowedContentType;
};
var checkIsSelected = function checkIsSelected(_ref2) {
  var location = _ref2.location,
    selectedLocations = _ref2.selectedLocations;
  return selectedLocations.some(function (selectedLocation) {
    return selectedLocation.location.id === location.id;
  });
};
var checkIsSelectionBlocked = function checkIsSelectionBlocked(_ref3) {
  var location = _ref3.location,
    selectedLocations = _ref3.selectedLocations,
    multipleItemsLimit = _ref3.multipleItemsLimit;
  return multipleItemsLimit !== 0 && selectedLocations.length >= multipleItemsLimit && !checkIsSelected({
    location: location,
    selectedLocations: selectedLocations
  });
};

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/hooks/useFindLocationsByParentLocationIdFetch.js":
/*!**************************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/hooks/useFindLocationsByParentLocationIdFetch.js ***!
  \**************************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   useFindLocationsByParentLocationIdFetch: function() { return /* binding */ useFindLocationsByParentLocationIdFetch; }
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_content_type_helper__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @ibexa-admin-ui/src/bundle/Resources/public/js/scripts/helpers/content.type.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/content.type.helper.js");
/* harmony import */ var _services_universal_discovery_service__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../services/universal.discovery.service */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/services/universal.discovery.service.js");
/* harmony import */ var _universal_discovery_module__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../universal.discovery.module */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/universal.discovery.module.js");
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




var fetchInitialState = {
  dataFetched: false,
  data: {}
};
var fetchReducer = function fetchReducer(state, action) {
  switch (action.type) {
    case 'FETCH_START':
      return fetchInitialState;
    case 'FETCH_END':
      return {
        data: action.data,
        dataFetched: true
      };
    default:
      throw new Error();
  }
};
var useFindLocationsByParentLocationIdFetch = function useFindLocationsByParentLocationIdFetch(locationData, _ref, limit, offset) {
  var sortClause = _ref.sortClause,
    sortOrder = _ref.sortOrder;
  var gridView = arguments.length > 4 && arguments[4] !== undefined ? arguments[4] : false;
  var restInfo = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_3__.RestInfoContext);
  var _useContext = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_3__.BlockFetchLocationHookContext),
    _useContext2 = _slicedToArray(_useContext, 1),
    isFetchLocationHookBlocked = _useContext2[0];
  var _useContext3 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_3__.SuggestionsStorageContext),
    _useContext4 = _slicedToArray(_useContext3, 2),
    suggestionsStorage = _useContext4[0],
    setSuggestionsStorage = _useContext4[1];
  var _useReducer = (0,react__WEBPACK_IMPORTED_MODULE_0__.useReducer)(fetchReducer, fetchInitialState),
    _useReducer2 = _slicedToArray(_useReducer, 2),
    state = _useReducer2[0],
    dispatch = _useReducer2[1];
  var getFindLocationsPromise = function getFindLocationsPromise() {
    return new Promise(function (resolve) {
      (0,_services_universal_discovery_service__WEBPACK_IMPORTED_MODULE_2__.findLocationsByParentLocationId)(_objectSpread(_objectSpread({}, restInfo), {}, {
        parentLocationId: locationData.parentLocationId,
        sortClause: sortClause,
        sortOrder: sortOrder,
        limit: limit,
        offset: offset,
        gridView: gridView
      }), resolve);
    });
  };
  var getFindSuggestionsPromise = function getFindSuggestionsPromise() {
    return new Promise(function (resolve) {
      if (suggestionsStorage[locationData.parentLocationId]) {
        resolve(suggestionsStorage[locationData.parentLocationId]);
        return;
      }
      (0,_services_universal_discovery_service__WEBPACK_IMPORTED_MODULE_2__.findSuggestions)(_objectSpread(_objectSpread({}, restInfo), {}, {
        parentLocationId: locationData.parentLocationId
      }), resolve);
    });
  };
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(function () {
    if (isFetchLocationHookBlocked) {
      return;
    }
    var effectCleaned = false;
    if (!locationData.parentLocationId || locationData.collapsed || locationData.subitems.length >= locationData.totalCount || locationData.subitems.length >= limit + offset) {
      dispatch({
        type: 'FETCH_END',
        data: state.data
      });
      return;
    }
    dispatch({
      type: 'FETCH_START'
    });
    Promise.all([getFindLocationsPromise(), getFindSuggestionsPromise()]).then(function (_ref2) {
      var _suggestions$View;
      var _ref3 = _slicedToArray(_ref2, 2),
        locations = _ref3[0],
        suggestions = _ref3[1];
      if (effectCleaned) {
        return;
      }
      var suggestionsResults = (_suggestions$View = suggestions.View) === null || _suggestions$View === void 0 || (_suggestions$View = _suggestions$View.Result.aggregations[0]) === null || _suggestions$View === void 0 ? void 0 : _suggestions$View.entries.map(function (_ref4) {
        var key = _ref4.key;
        return {
          data: (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_content_type_helper__WEBPACK_IMPORTED_MODULE_1__.getContentTypeDataByHref)(key.ContentType._href)
        };
      });
      if (suggestionsResults) {
        setSuggestionsStorage(function (prevState) {
          return _objectSpread(_objectSpread({}, prevState), {}, _defineProperty({}, locationData.parentLocationId, suggestionsResults));
        });
      }
      dispatch({
        type: 'FETCH_END',
        data: locations
      });
    });
    return function () {
      effectCleaned = true;
    };
  }, [restInfo, sortClause, sortOrder, locationData.parentLocationId, locationData.subitems.length, limit, offset, gridView, locationData.collapsed, isFetchLocationHookBlocked]);
  if (isFetchLocationHookBlocked) {
    return [{}, true];
  }
  return [state.data, !state.dataFetched];
};

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/hooks/useLoadBookmarksFetch.js":
/*!********************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/hooks/useLoadBookmarksFetch.js ***!
  \********************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   useLoadBookmarksFetch: function() { return /* binding */ useLoadBookmarksFetch; }
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _services_universal_discovery_service__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../services/universal.discovery.service */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/services/universal.discovery.service.js");
/* harmony import */ var _universal_discovery_module__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../universal.discovery.module */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/universal.discovery.module.js");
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



var fetchInitialState = {
  dataFetched: false,
  data: {}
};
var fetchReducer = function fetchReducer(state, action) {
  switch (action.type) {
    case 'FETCH_START':
      return fetchInitialState;
    case 'FETCH_END':
      return {
        data: action.data,
        dataFetched: true
      };
    default:
      throw new Error();
  }
};
var useLoadBookmarksFetch = function useLoadBookmarksFetch(limit, offset) {
  var effectCleanedRef = (0,react__WEBPACK_IMPORTED_MODULE_0__.useRef)(false);
  var restInfo = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_2__.RestInfoContext);
  var _useReducer = (0,react__WEBPACK_IMPORTED_MODULE_0__.useReducer)(fetchReducer, fetchInitialState),
    _useReducer2 = _slicedToArray(_useReducer, 2),
    state = _useReducer2[0],
    dispatch = _useReducer2[1];
  var reload = function reload() {
    effectCleanedRef.current = false;
    dispatch({
      type: 'FETCH_START'
    });
    (0,_services_universal_discovery_service__WEBPACK_IMPORTED_MODULE_1__.loadBookmarks)(_objectSpread(_objectSpread({}, restInfo), {}, {
      limit: limit,
      offset: offset
    }), function (response) {
      if (effectCleanedRef.current) {
        return;
      }
      dispatch({
        type: 'FETCH_END',
        data: response
      });
    });
  };
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(function () {
    effectCleanedRef.current = false;
    dispatch({
      type: 'FETCH_START'
    });
    (0,_services_universal_discovery_service__WEBPACK_IMPORTED_MODULE_1__.loadBookmarks)(_objectSpread(_objectSpread({}, restInfo), {}, {
      limit: limit,
      offset: offset
    }), function (response) {
      if (effectCleanedRef.current) {
        return;
      }
      dispatch({
        type: 'FETCH_END',
        data: response
      });
    });
    return function () {
      effectCleanedRef.current = true;
    };
  }, [restInfo, limit, offset]);
  return [state.data, !state.dataFetched, reload];
};

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/hooks/useLoadedLocationsReducer.js":
/*!************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/hooks/useLoadedLocationsReducer.js ***!
  \************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   useLoadedLocationsReducer: function() { return /* binding */ useLoadedLocationsReducer; }
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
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

var initialState = [{
  parentLocationId: 1,
  subitems: []
}];
var cutLocationsAfter = function cutLocationsAfter(state, action) {
  var itemIndex = state.findIndex(function (data) {
    return data.parentLocationId === action.locationId;
  });
  if (itemIndex === -1) {
    return state;
  }
  return state.slice(0, itemIndex + 1);
};
var updateLocationsMap = function updateLocationsMap(state, action) {
  var parentLocationIndex = state.findIndex(function (location) {
    return location.parentLocationId === action.data.parentLocationId;
  });
  var updatedState = _toConsumableArray(state);
  if (parentLocationIndex !== -1) {
    updatedState[parentLocationIndex] = action.data;
    return updatedState;
  }
  var childrenIndex = state.findIndex(function (data) {
    return data.subitems.find(function (item) {
      return item.location.id === action.data.parentLocationId;
    });
  });
  if (childrenIndex === -1) {
    return state;
  }
  updatedState = updatedState.slice(0, childrenIndex + 1);
  updatedState.push(action.data);
  return updatedState;
};
var setLocations = function setLocations(state, action) {
  return action.data;
};
var clearLoactions = function clearLoactions() {
  return [];
};
var loadedLocationsReducer = function loadedLocationsReducer(state, action) {
  switch (action.type) {
    case 'CUT_LOCATIONS':
      return cutLocationsAfter(state, action);
    case 'UPDATE_LOCATIONS':
      return updateLocationsMap(state, action);
    case 'SET_LOCATIONS':
      return setLocations(state, action);
    case 'CLEAR_LOCATIONS':
      return clearLoactions();
    default:
      throw new Error();
  }
};
var useLoadedLocationsReducer = function useLoadedLocationsReducer() {
  var state = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : initialState;
  var _useReducer = (0,react__WEBPACK_IMPORTED_MODULE_0__.useReducer)(loadedLocationsReducer, state),
    _useReducer2 = _slicedToArray(_useReducer, 2),
    loadedLocationsMap = _useReducer2[0],
    dispatchLoadedLocationsAction = _useReducer2[1];
  return [loadedLocationsMap, dispatchLoadedLocationsAction];
};

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/hooks/useSearchByQueryFetch.js":
/*!********************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/hooks/useSearchByQueryFetch.js ***!
  \********************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   useSearchByQueryFetch: function() { return /* binding */ useSearchByQueryFetch; }
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @ibexa-admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper.js");
/* harmony import */ var _services_universal_discovery_service__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../services/universal.discovery.service */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/services/universal.discovery.service.js");
/* harmony import */ var _universal_discovery_module__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../universal.discovery.module */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/universal.discovery.module.js");
function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function ownKeys(e, r) { var t = Object.keys(e); if (Object.getOwnPropertySymbols) { var o = Object.getOwnPropertySymbols(e); r && (o = o.filter(function (r) { return Object.getOwnPropertyDescriptor(e, r).enumerable; })), t.push.apply(t, o); } return t; }
function _objectSpread(e) { for (var r = 1; r < arguments.length; r++) { var t = null != arguments[r] ? arguments[r] : {}; r % 2 ? ownKeys(Object(t), !0).forEach(function (r) { _defineProperty(e, r, t[r]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys(Object(t)).forEach(function (r) { Object.defineProperty(e, r, Object.getOwnPropertyDescriptor(t, r)); }); } return e; }
function _defineProperty(e, r, t) { return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, { value: t, enumerable: !0, configurable: !0, writable: !0 }) : e[r] = t, e; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == _typeof(i) ? i : i + ""; }
function _toPrimitive(t, r) { if ("object" != _typeof(t) || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r || "default"); if ("object" != _typeof(i)) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }
function _toConsumableArray(r) { return _arrayWithoutHoles(r) || _iterableToArray(r) || _unsupportedIterableToArray(r) || _nonIterableSpread(); }
function _nonIterableSpread() { throw new TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _iterableToArray(r) { if ("undefined" != typeof Symbol && null != r[Symbol.iterator] || null != r["@@iterator"]) return Array.from(r); }
function _arrayWithoutHoles(r) { if (Array.isArray(r)) return _arrayLikeToArray(r); }
function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t.return && (u = t.return(), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }




var SEARCH_START = 'SEARCH_START';
var SEARCH_END = 'SEARCH_END';
var startSearch = function startSearch() {
  return {
    isLoading: true,
    data: {}
  };
};
var endSearch = function endSearch(_ref) {
  var response = _ref.response;
  return {
    isLoading: false,
    data: response
  };
};
var searchByQueryReducer = function searchByQueryReducer(state, action) {
  switch (action.type) {
    case SEARCH_START:
      return startSearch();
    case SEARCH_END:
      return endSearch(action);
    default:
      throw new Error();
  }
};
var useSearchByQueryFetch = function useSearchByQueryFetch() {
  var _getAdminUiConfig = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_1__.getAdminUiConfig)(),
    damWidgetConfig = _getAdminUiConfig.damWidget;
  var restInfo = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_3__.RestInfoContext);
  var _useContext = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_3__.LoadedLocationsMapContext),
    _useContext2 = _slicedToArray(_useContext, 2),
    dispatchLoadedLocationsAction = _useContext2[1];
  var _useReducer = (0,react__WEBPACK_IMPORTED_MODULE_0__.useReducer)(searchByQueryReducer, {
      isLoading: false,
      data: {}
    }),
    _useReducer2 = _slicedToArray(_useReducer, 2),
    _useReducer2$ = _useReducer2[0],
    isLoading = _useReducer2$.isLoading,
    data = _useReducer2$.data,
    dispatch = _useReducer2[1];
  var searchByQuery = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(function (searchText, contentTypesIdentifiers, sectionIdentifier, subtreePathString, limit, offset, languageCode) {
    var sortClause = arguments.length > 7 && arguments[7] !== undefined ? arguments[7] : null;
    var sortOrder = arguments.length > 8 && arguments[8] !== undefined ? arguments[8] : null;
    var imageCriterionData = arguments.length > 9 && arguments[9] !== undefined ? arguments[9] : null;
    var aggregations = arguments.length > 10 && arguments[10] !== undefined ? arguments[10] : {};
    var filters = arguments.length > 11 && arguments[11] !== undefined ? arguments[11] : {};
    var fullTextCriterion = arguments.length > 12 && arguments[12] !== undefined ? arguments[12] : null;
    var contentNameCriterion = arguments.length > 13 && arguments[13] !== undefined ? arguments[13] : null;
    var dateCriterion = arguments.length > 14 && arguments[14] !== undefined ? arguments[14] : null;
    var useAlwaysAvailable = arguments.length > 15 && arguments[15] !== undefined ? arguments[15] : true;
    var isBookmarked = arguments.length > 16 && arguments[16] !== undefined ? arguments[16] : null;
    var fieldCriterionData = arguments.length > 17 && arguments[17] !== undefined ? arguments[17] : null;
    var handleFetch = function handleFetch(response) {
      dispatchLoadedLocationsAction({
        type: 'CLEAR_LOCATIONS'
      });
      dispatch({
        type: SEARCH_END,
        response: response
      });
    };
    var query = {};
    if (searchText) {
      query.FullTextCriterion = "".concat(searchText);
    }
    if (fullTextCriterion) {
      query.FullTextCriterion = fullTextCriterion;
    }
    if (contentNameCriterion) {
      query.ContentNameCriterion = contentNameCriterion;
    }
    if (contentTypesIdentifiers && contentTypesIdentifiers.length) {
      query.ContentTypeIdentifierCriterion = contentTypesIdentifiers;
    }
    if (sectionIdentifier) {
      query.SectionIdentifierCriterion = sectionIdentifier;
    }
    if (subtreePathString) {
      query.SubtreeCriterion = subtreePathString;
    }
    if (dateCriterion) {
      query.DateMetadataCriterion = dateCriterion;
    }
    if (isBookmarked) {
      query.IsBookmarkedCriterion = true;
    }
    if (fieldCriterionData) {
      query.AND = {
        Field: fieldCriterionData
      };
    }
    var isImageCriterionDataEmpty = !imageCriterionData || Object.keys(imageCriterionData).length === 0;
    if (!isImageCriterionDataEmpty) {
      var imagesCriterion = damWidgetConfig.image.fieldDefinitionIdentifiers.reduce(function (criterions, fieldDefinitionIdentifier) {
        return [].concat(_toConsumableArray(criterions), [_objectSpread({
          fieldDefIdentifier: fieldDefinitionIdentifier
        }, imageCriterionData)]);
      }, []);
      query.OR = {
        ImageCriterion: imagesCriterion
      };
    }
    dispatch({
      type: SEARCH_START
    });
    return (0,_services_universal_discovery_service__WEBPACK_IMPORTED_MODULE_2__.findLocationsBySearchQuery)(_objectSpread(_objectSpread({}, restInfo), {}, {
      query: query,
      aggregations: aggregations,
      filters: filters,
      sortClause: sortClause,
      sortOrder: sortOrder,
      limit: limit,
      offset: offset,
      languageCode: languageCode,
      useAlwaysAvailable: useAlwaysAvailable
    }), handleFetch);
  }, [restInfo, dispatch]);
  return [isLoading, data, searchByQuery];
};

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/hooks/useSelectedItemsReducer.js":
/*!**********************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/hooks/useSelectedItemsReducer.js ***!
  \**********************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   ADD_SELECTED_ITEMS: function() { return /* binding */ ADD_SELECTED_ITEMS; },
/* harmony export */   CHANGE_MULTIPLE_SETTING: function() { return /* binding */ CHANGE_MULTIPLE_SETTING; },
/* harmony export */   CLEAR_SELECTED_ITEMS: function() { return /* binding */ CLEAR_SELECTED_ITEMS; },
/* harmony export */   REMOVE_SELECTED_ITEMS: function() { return /* binding */ REMOVE_SELECTED_ITEMS; },
/* harmony export */   TOGGLE_SELECTED_ITEMS: function() { return /* binding */ TOGGLE_SELECTED_ITEMS; },
/* harmony export */   UPDATE_SELECTED_ITEMS: function() { return /* binding */ UPDATE_SELECTED_ITEMS; },
/* harmony export */   useSelectedItemsReducer: function() { return /* binding */ useSelectedItemsReducer; }
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t.return && (u = t.return(), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }
function _createForOfIteratorHelper(r, e) { var t = "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (!t) { if (Array.isArray(r) || (t = _unsupportedIterableToArray(r)) || e && r && "number" == typeof r.length) { t && (r = t); var _n = 0, F = function F() {}; return { s: F, n: function n() { return _n >= r.length ? { done: !0 } : { done: !1, value: r[_n++] }; }, e: function e(r) { throw r; }, f: F }; } throw new TypeError("Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); } var o, a = !0, u = !1; return { s: function s() { t = t.call(r); }, n: function n() { var r = t.next(); return a = r.done, r; }, e: function e(r) { u = !0, o = r; }, f: function f() { try { a || null == t.return || t.return(); } finally { if (u) throw o; } } }; }
function ownKeys(e, r) { var t = Object.keys(e); if (Object.getOwnPropertySymbols) { var o = Object.getOwnPropertySymbols(e); r && (o = o.filter(function (r) { return Object.getOwnPropertyDescriptor(e, r).enumerable; })), t.push.apply(t, o); } return t; }
function _objectSpread(e) { for (var r = 1; r < arguments.length; r++) { var t = null != arguments[r] ? arguments[r] : {}; r % 2 ? ownKeys(Object(t), !0).forEach(function (r) { _defineProperty(e, r, t[r]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys(Object(t)).forEach(function (r) { Object.defineProperty(e, r, Object.getOwnPropertyDescriptor(t, r)); }); } return e; }
function _defineProperty(e, r, t) { return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, { value: t, enumerable: !0, configurable: !0, writable: !0 }) : e[r] = t, e; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == _typeof(i) ? i : i + ""; }
function _toPrimitive(t, r) { if ("object" != _typeof(t) || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r || "default"); if ("object" != _typeof(i)) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }
function _toConsumableArray(r) { return _arrayWithoutHoles(r) || _iterableToArray(r) || _unsupportedIterableToArray(r) || _nonIterableSpread(); }
function _nonIterableSpread() { throw new TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _iterableToArray(r) { if ("undefined" != typeof Symbol && null != r[Symbol.iterator] || null != r["@@iterator"]) return Array.from(r); }
function _arrayWithoutHoles(r) { if (Array.isArray(r)) return _arrayLikeToArray(r); }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }

var ADD_SELECTED_ITEMS = 'ADD_SELECTED_ITEMS';
var UPDATE_SELECTED_ITEMS = 'UPDATE_SELECTED_ITEMS';
var REMOVE_SELECTED_ITEMS = 'REMOVE_SELECTED_ITEMS';
var TOGGLE_SELECTED_ITEMS = 'TOGGLE_SELECTED_ITEMS';
var CLEAR_SELECTED_ITEMS = 'CLEAR_SELECTED_ITEMS';
var CHANGE_MULTIPLE_SETTING = 'CHANGE_MULTIPLE_SETTING';
var checkIsItemSelected = function checkIsItemSelected(selectedItems, item) {
  return selectedItems.some(function (selectedItem) {
    return selectedItem.type === item.type && selectedItem.id === item.id;
  });
};
var filterOutSelectedItems = function filterOutSelectedItems(selectedItems, items) {
  return items.filter(function (item) {
    return !checkIsItemSelected(selectedItems, item);
  });
};
var checkIsValidSelection = function checkIsValidSelection(items, isMultiple, multipleItemsLimit) {
  return !isMultiple && items.length > 1 || isMultiple && multipleItemsLimit !== 0 && items.length > multipleItemsLimit;
};
var selectedItemsReducer = function selectedItemsReducer(state, action) {
  var items = state.items,
    isMultiple = state.isMultiple,
    multipleItemsLimit = state.multipleItemsLimit;
  switch (action.type) {
    case ADD_SELECTED_ITEMS:
      {
        var oldItemsWithoutNewItems = filterOutSelectedItems(action.items, items);
        var newItems = [].concat(_toConsumableArray(oldItemsWithoutNewItems), _toConsumableArray(action.items));
        if (checkIsValidSelection(newItems, isMultiple, multipleItemsLimit)) {
          throw new Error('useSelectedItemsReducer ADD_SELECTED_ITEMS: cannot select more than one item with single select.');
        }
        return _objectSpread(_objectSpread({}, state), {}, {
          items: newItems
        });
      }
    case UPDATE_SELECTED_ITEMS:
      {
        var updatedSelectedItems = _toConsumableArray(items);
        var _iterator = _createForOfIteratorHelper(action.items),
          _step;
        try {
          var _loop = function _loop() {
            var updatedItem = _step.value;
            var updatedItemIndex = updatedSelectedItems.findIndex(function (selectedItem) {
              return selectedItem.type === updatedItem.type && selectedItem.id === updatedItem.id;
            });
            if (updatedItemIndex > -1) {
              updatedSelectedItems[updatedItemIndex] = updatedItem;
            }
          };
          for (_iterator.s(); !(_step = _iterator.n()).done;) {
            _loop();
          }
        } catch (err) {
          _iterator.e(err);
        } finally {
          _iterator.f();
        }
        return _objectSpread(_objectSpread({}, state), {}, {
          items: updatedSelectedItems
        });
      }
    case REMOVE_SELECTED_ITEMS:
      return _objectSpread(_objectSpread({}, state), {}, {
        items: filterOutSelectedItems(action.itemsIdsWithTypes, items)
      });
    case TOGGLE_SELECTED_ITEMS:
      {
        var oldItemsWithoutDeselectedItems = filterOutSelectedItems(action.items, items);
        var newItemsWithoutDeselectedItems = filterOutSelectedItems(items, action.items);
        var _newItems = [].concat(_toConsumableArray(oldItemsWithoutDeselectedItems), _toConsumableArray(newItemsWithoutDeselectedItems));
        if (checkIsValidSelection(_newItems, isMultiple, multipleItemsLimit)) {
          throw new Error('useSelectedItemsReducer ADD_SELECTED_ITEMS: cannot select more than one item with single select.');
        }
        return _objectSpread(_objectSpread({}, state), {}, {
          items: _newItems
        });
      }
    case CLEAR_SELECTED_ITEMS:
      return _objectSpread(_objectSpread({}, state), {}, {
        items: []
      });
    case CHANGE_MULTIPLE_SETTING:
      if (!action.isMultiple && items.length > 1) {
        throw new Error('useSelectedItemsReducer CHANGE_MULTIPLE_SETTING: cannot set to single select when multiple items are selected.');
      }
      return _objectSpread(_objectSpread({}, state), {}, {
        isMultiple: action.isMultiple
      });
    default:
      throw new Error();
  }
};
var useSelectedItemsReducer = function useSelectedItemsReducer(_ref) {
  var _ref$items = _ref.items,
    items = _ref$items === void 0 ? [] : _ref$items,
    isMultiple = _ref.isMultiple,
    multipleItemsLimit = _ref.multipleItemsLimit;
  var initialState = {
    isMultiple: isMultiple,
    multipleItemsLimit: multipleItemsLimit,
    items: items
  };
  var _useReducer = (0,react__WEBPACK_IMPORTED_MODULE_0__.useReducer)(selectedItemsReducer, initialState),
    _useReducer2 = _slicedToArray(_useReducer, 2),
    selectedItems = _useReducer2[0].items,
    dispatchSelectedItemsAction = _useReducer2[1];
  return {
    selectedItems: selectedItems,
    dispatchSelectedItemsAction: dispatchSelectedItemsAction
  };
};

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/hooks/useSelectedLocationsHelpers.js":
/*!**************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/hooks/useSelectedLocationsHelpers.js ***!
  \**************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   useSelectedLocationsHelpers: function() { return /* binding */ useSelectedLocationsHelpers; }
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _helpers_selected_locations_helper__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../helpers/selected.locations.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/helpers/selected.locations.helper.js");
/* harmony import */ var _universal_discovery_module__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../universal.discovery.module */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/universal.discovery.module.js");
function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t.return && (u = t.return(), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }



var useSelectedLocationsHelpers = function useSelectedLocationsHelpers() {
  var _useContext = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_2__.MultipleConfigContext),
    _useContext2 = _slicedToArray(_useContext, 2),
    multipleItemsLimit = _useContext2[1];
  var contentTypesMap = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_2__.ContentTypesMapContext);
  var _useContext3 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_2__.SelectedLocationsContext),
    _useContext4 = _slicedToArray(_useContext3, 1),
    selectedLocations = _useContext4[0];
  var _useContext5 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_2__.SelectionConfigContext),
    isInitLocationsDeselectionBlocked = _useContext5.isInitLocationsDeselectionBlocked,
    initSelectedLocationsIds = _useContext5.initSelectedLocationsIds;
  var containersOnly = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_2__.ContainersOnlyContext);
  var allowedContentTypes = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_2__.AllowedContentTypesContext);
  var checkIsSelectableWrapped = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(function (location) {
    return (0,_helpers_selected_locations_helper__WEBPACK_IMPORTED_MODULE_1__.checkIsSelectable)({
      location: location,
      contentTypesMap: contentTypesMap,
      allowedContentTypes: allowedContentTypes,
      containersOnly: containersOnly
    });
  }, [contentTypesMap, allowedContentTypes, containersOnly]);
  var checkIsSelectedWrapped = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(function (location) {
    return (0,_helpers_selected_locations_helper__WEBPACK_IMPORTED_MODULE_1__.checkIsSelected)({
      location: location,
      selectedLocations: selectedLocations
    });
  }, [selectedLocations]);
  var checkIsSelectionBlockedWrapped = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(function (location) {
    return (0,_helpers_selected_locations_helper__WEBPACK_IMPORTED_MODULE_1__.checkIsSelectionBlocked)({
      location: location,
      selectedLocations: selectedLocations,
      multipleItemsLimit: multipleItemsLimit
    });
  }, [selectedLocations, multipleItemsLimit]);
  var checkIsDeselectionBlockedWrapped = function checkIsDeselectionBlockedWrapped(location) {
    var isLocationSelected = (0,_helpers_selected_locations_helper__WEBPACK_IMPORTED_MODULE_1__.checkIsSelected)({
      location: location,
      selectedLocations: selectedLocations
    });
    var isInitSelectedLocation = initSelectedLocationsIds.includes(location.id);
    return isLocationSelected && isInitSelectedLocation && isInitLocationsDeselectionBlocked;
  };
  return {
    checkIsSelectable: checkIsSelectableWrapped,
    checkIsSelected: checkIsSelectedWrapped,
    checkIsSelectionBlocked: checkIsSelectionBlockedWrapped,
    checkIsDeselectionBlocked: checkIsDeselectionBlockedWrapped
  };
};

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/hooks/useSelectedLocationsReducer.js":
/*!**************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/hooks/useSelectedLocationsReducer.js ***!
  \**************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   useSelectedLocationsReducer: function() { return /* binding */ useSelectedLocationsReducer; }
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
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

var initialState = [];
var selectedLocationsReducer = function selectedLocationsReducer(state, action) {
  switch (action.type) {
    case 'ADD_SELECTED_LOCATION':
      return [].concat(_toConsumableArray(state), [{
        location: action.location,
        permissions: action.permissions
      }]);
    case 'REMOVE_SELECTED_LOCATION':
      return state.filter(function (selectedItem) {
        return selectedItem.location.id !== action.id;
      });
    case 'ADD_SELECTED_LOCATIONS':
      return action.locations.reduce(function (selectedLocations, location) {
        return [].concat(_toConsumableArray(selectedLocations), [{
          location: location
        }]);
      }, state);
    case 'CLEAR_SELECTED_LOCATIONS':
      return [];
    case 'REPLACE_SELECTED_LOCATIONS':
      return action.locations;
    default:
      throw new Error();
  }
};
var useSelectedLocationsReducer = function useSelectedLocationsReducer() {
  var state = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : initialState;
  var _useReducer = (0,react__WEBPACK_IMPORTED_MODULE_0__.useReducer)(selectedLocationsReducer, state),
    _useReducer2 = _slicedToArray(_useReducer, 2),
    selectedLocations = _useReducer2[0],
    dispatchSelectedLocationsAction = _useReducer2[1];
  return [selectedLocations, dispatchSelectedLocationsAction];
};

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/search.tab.module.js":
/*!**********************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/search.tab.module.js ***!
  \**********************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   SearchTab: function() { return /* binding */ SearchTab; },
/* harmony export */   "default": function() { return /* binding */ SearchTabModule; }
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _components_tab_tab__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./components/tab/tab */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/tab/tab.js");
/* harmony import */ var _components_search_search__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./components/search/search */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/search/search.js");
/* harmony import */ var _universal_discovery_module__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./universal.discovery.module */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/universal.discovery.module.js");
/* harmony import */ var _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! @ibexa-admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper.js");
/* harmony import */ var _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_icon_helper__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! @ibexa-admin-ui/src/bundle/Resources/public/js/scripts/helpers/icon.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/icon.helper.js");
function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t.return && (u = t.return(), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }






var SearchTabModule = function SearchTabModule() {
  var tabsConfig = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_3__.TabsConfigContext);
  var restorationStateRef = (0,react__WEBPACK_IMPORTED_MODULE_0__.useRef)(null);
  var _useContext = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_3__.MarkedLocationIdContext),
    _useContext2 = _slicedToArray(_useContext, 2),
    markedLocationId = _useContext2[0],
    setMarkedLocationId = _useContext2[1];
  var _useContext3 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_3__.LoadedLocationsMapContext),
    _useContext4 = _slicedToArray(_useContext3, 2),
    loadedLocationsMap = _useContext4[0],
    dispatchLoadedLocationsAction = _useContext4[1];
  var actionsDisabledMap = {
    'content-create-button': false,
    'sort-switcher': true,
    'view-switcher': true
  };
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(function () {
    var isCleared = markedLocationId === null && (loadedLocationsMap === null || loadedLocationsMap === void 0 ? void 0 : loadedLocationsMap.length) === 0;
    if (!isCleared) {
      restorationStateRef.current = {
        markedLocationId: markedLocationId,
        loadedLocationsMap: loadedLocationsMap
      };
    }
  }, [setMarkedLocationId, dispatchLoadedLocationsAction, markedLocationId, loadedLocationsMap]);
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(function () {
    return function () {
      if (restorationStateRef.current) {
        setMarkedLocationId(restorationStateRef.current.markedLocationId);
        dispatchLoadedLocationsAction({
          type: 'SET_LOCATIONS',
          data: restorationStateRef.current.loadedLocationsMap
        });
      }
    };
  }, []);
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "m-search-tab"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_components_tab_tab__WEBPACK_IMPORTED_MODULE_1__["default"], {
    actionsDisabledMap: actionsDisabledMap,
    isRightSidebarHidden: true
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_components_search_search__WEBPACK_IMPORTED_MODULE_2__["default"], {
    itemsPerPage: tabsConfig.search.itemsPerPage
  })));
};
var SearchTab = {
  id: 'search',
  component: SearchTabModule,
  getLabel: function getLabel() {
    var Translator = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_4__.getTranslator)();
    return Translator.trans(/* @Desc("Search") */'search.label', {}, 'ibexa_universal_discovery_widget');
  },
  getIcon: function getIcon() {
    return (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_icon_helper__WEBPACK_IMPORTED_MODULE_5__.getIconPath)('search');
  },
  isHiddenOnList: true
};


/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/services/universal.discovery.service.js":
/*!*****************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/services/universal.discovery.service.js ***!
  \*****************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   AGGREGATIONS_LIMIT: function() { return /* binding */ AGGREGATIONS_LIMIT; },
/* harmony export */   QUERY_LIMIT: function() { return /* binding */ QUERY_LIMIT; },
/* harmony export */   addBookmark: function() { return /* binding */ addBookmark; },
/* harmony export */   createDraft: function() { return /* binding */ createDraft; },
/* harmony export */   fetchAdminConfig: function() { return /* binding */ fetchAdminConfig; },
/* harmony export */   findContentInfo: function() { return /* binding */ findContentInfo; },
/* harmony export */   findLocationsById: function() { return /* binding */ findLocationsById; },
/* harmony export */   findLocationsByParentLocationId: function() { return /* binding */ findLocationsByParentLocationId; },
/* harmony export */   findLocationsBySearchQuery: function() { return /* binding */ findLocationsBySearchQuery; },
/* harmony export */   findSuggestions: function() { return /* binding */ findSuggestions; },
/* harmony export */   loadAccordionData: function() { return /* binding */ loadAccordionData; },
/* harmony export */   loadBookmarks: function() { return /* binding */ loadBookmarks; },
/* harmony export */   loadContentInfo: function() { return /* binding */ loadContentInfo; },
/* harmony export */   loadContentTypes: function() { return /* binding */ loadContentTypes; },
/* harmony export */   loadLocationsWithPermissions: function() { return /* binding */ loadLocationsWithPermissions; },
/* harmony export */   removeBookmark: function() { return /* binding */ removeBookmark; }
/* harmony export */ });
/* harmony import */ var _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_request_helper_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @ibexa-admin-ui/src/bundle/Resources/public/js/scripts/helpers/request.helper.js */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/request.helper.js");
/* harmony import */ var _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @ibexa-admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper.js");
/* harmony import */ var _common_services_notification_service__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../../common/services/notification.service */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/services/notification.service.js");
/* harmony import */ var _common_helpers_request_helper_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../../common/helpers/request.helper.js */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/helpers/request.helper.js");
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




var DEFAULT_INSTANCE_URL = window.location.origin;
var HEADERS_CREATE_VIEW = {
  Accept: 'application/vnd.ibexa.api.View+json; version=1.1',
  'Content-Type': 'application/vnd.ibexa.api.ViewInput+json; version=1.1'
};
var ENDPOINT_CREATE_VIEW = '/api/ibexa/v2/views';
var ENDPOINT_BOOKMARK = '/api/ibexa/v2/bookmark';
var ENDPOINT_LOCATION = '/api/ibexa/v2/module/universal-discovery/location';
var ENDPOINT_ACCORDION = '/api/ibexa/v2/module/universal-discovery/accordion';
var ENDPOINT_LOCATION_LIST = '/api/ibexa/v2/module/universal-discovery/locations';
var QUERY_LIMIT = 50;
var AGGREGATIONS_LIMIT = 4;
var addLanguageCodeToCreateViewEndpoint = function addLanguageCodeToCreateViewEndpoint(body, languageCode) {
  var adminUiConfig = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_1__.getAdminUiConfig)();
  body.ViewInput.languageCode = languageCode !== null && languageCode !== void 0 ? languageCode : adminUiConfig.languages.priority[0];
};
var showErrorNotificationAbortWrapper = function showErrorNotificationAbortWrapper(error) {
  if ((error === null || error === void 0 ? void 0 : error.name) === 'AbortError') {
    return;
  }
  return (0,_common_services_notification_service__WEBPACK_IMPORTED_MODULE_2__.showErrorNotification)(error);
};
var mapSubitems = function mapSubitems(subitems) {
  return subitems.locations.map(function (location) {
    var mappedSubitems = {
      location: location.Location
    };
    if (subitems.versions) {
      var version = subitems.versions.find(function (_ref) {
        var Version = _ref.Version;
        return Version.VersionInfo.Content._href === location.Location.Content._href;
      });
      mappedSubitems.version = version.Version;
    }
    return mappedSubitems;
  });
};
var findLocationsByParentLocationId = function findLocationsByParentLocationId(_ref2, callback) {
  var token = _ref2.token,
    siteaccess = _ref2.siteaccess,
    accessToken = _ref2.accessToken,
    parentLocationId = _ref2.parentLocationId,
    _ref2$limit = _ref2.limit,
    limit = _ref2$limit === void 0 ? QUERY_LIMIT : _ref2$limit,
    _ref2$offset = _ref2.offset,
    offset = _ref2$offset === void 0 ? 0 : _ref2$offset,
    _ref2$sortClause = _ref2.sortClause,
    sortClause = _ref2$sortClause === void 0 ? 'DatePublished' : _ref2$sortClause,
    _ref2$sortOrder = _ref2.sortOrder,
    sortOrder = _ref2$sortOrder === void 0 ? 'ascending' : _ref2$sortOrder,
    _ref2$gridView = _ref2.gridView,
    gridView = _ref2$gridView === void 0 ? false : _ref2$gridView,
    _ref2$instanceUrl = _ref2.instanceUrl,
    instanceUrl = _ref2$instanceUrl === void 0 ? DEFAULT_INSTANCE_URL : _ref2$instanceUrl;
  var url = "".concat(instanceUrl).concat(ENDPOINT_LOCATION, "/").concat(parentLocationId);
  if (gridView) {
    url += '/gridview';
  }
  var request = new Request("".concat(url, "?limit=").concat(limit, "&offset=").concat(offset, "&sortClause=").concat(sortClause, "&sortOrder=").concat(sortOrder), {
    method: 'GET',
    headers: (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_request_helper_js__WEBPACK_IMPORTED_MODULE_0__.getRequestHeaders)({
      token: token,
      siteaccess: siteaccess,
      accessToken: accessToken,
      extraHeaders: {
        Accept: 'application/json'
      }
    }),
    mode: (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_request_helper_js__WEBPACK_IMPORTED_MODULE_0__.getRequestMode)({
      instanceUrl: instanceUrl
    }),
    credentials: 'same-origin'
  });
  fetch(request).then(_common_helpers_request_helper_js__WEBPACK_IMPORTED_MODULE_3__.handleRequestResponse).then(function (response) {
    var _response$LocationDat = response.LocationData,
      bookmarked = _response$LocationDat.bookmarked,
      location = _response$LocationDat.location,
      permissions = _response$LocationDat.permissions,
      subitems = _response$LocationDat.subitems,
      version = _response$LocationDat.version;
    var subitemsData = mapSubitems(subitems);
    var locationData = {
      location: location ? location.Location : null,
      version: version ? version.Version : null,
      totalCount: subitems.totalCount,
      subitems: subitemsData,
      bookmarked: bookmarked,
      permissions: permissions,
      parentLocationId: parentLocationId
    };
    callback(locationData);
  }).catch(showErrorNotificationAbortWrapper);
};
var loadAccordionData = /*#__PURE__*/function () {
  var _ref4 = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee(_ref3, callback) {
    var token, siteaccess, accessToken, parentLocationId, _ref3$limit, limit, _ref3$sortClause, sortClause, _ref3$sortOrder, sortOrder, _ref3$gridView, gridView, _ref3$rootLocationId, rootLocationId, _ref3$instanceUrl, instanceUrl, url, request;
    return _regenerator().w(function (_context) {
      while (1) switch (_context.n) {
        case 0:
          token = _ref3.token, siteaccess = _ref3.siteaccess, accessToken = _ref3.accessToken, parentLocationId = _ref3.parentLocationId, _ref3$limit = _ref3.limit, limit = _ref3$limit === void 0 ? QUERY_LIMIT : _ref3$limit, _ref3$sortClause = _ref3.sortClause, sortClause = _ref3$sortClause === void 0 ? 'DatePublished' : _ref3$sortClause, _ref3$sortOrder = _ref3.sortOrder, sortOrder = _ref3$sortOrder === void 0 ? 'ascending' : _ref3$sortOrder, _ref3$gridView = _ref3.gridView, gridView = _ref3$gridView === void 0 ? false : _ref3$gridView, _ref3$rootLocationId = _ref3.rootLocationId, rootLocationId = _ref3$rootLocationId === void 0 ? 1 : _ref3$rootLocationId, _ref3$instanceUrl = _ref3.instanceUrl, instanceUrl = _ref3$instanceUrl === void 0 ? DEFAULT_INSTANCE_URL : _ref3$instanceUrl;
          url = "".concat(instanceUrl).concat(ENDPOINT_ACCORDION, "/").concat(parentLocationId);
          if (gridView) {
            url += '/gridview';
          }
          request = new Request("".concat(url, "?limit=").concat(limit, "&sortClause=").concat(sortClause, "&sortOrder=").concat(sortOrder, "&rootLocationId=").concat(rootLocationId), {
            method: 'GET',
            headers: (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_request_helper_js__WEBPACK_IMPORTED_MODULE_0__.getRequestHeaders)({
              token: token,
              siteaccess: siteaccess,
              accessToken: accessToken,
              extraHeaders: {
                Accept: 'application/json'
              }
            }),
            mode: (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_request_helper_js__WEBPACK_IMPORTED_MODULE_0__.getRequestMode)({
              instanceUrl: instanceUrl
            }),
            credentials: 'same-origin'
          });
          fetch(request).then(_common_helpers_request_helper_js__WEBPACK_IMPORTED_MODULE_3__.handleRequestResponse).then(function (response) {
            var data = response.AccordionData;
            var mappedItems = data.breadcrumb.map(function (item) {
              var location = item.Location;
              var itemData = data.columns[location.id];
              var mappedItem = {
                location: location,
                totalCount: itemData ? itemData.subitems.totalCount : undefined,
                subitems: itemData ? mapSubitems(itemData.subitems) : [],
                parentLocationId: location.id,
                collapsed: !data.columns[location.id]
              };
              return mappedItem;
            });
            var rootLocationData = data.columns[1];
            var lastLocationData = data.columns[parentLocationId];
            if (rootLocationData) {
              mappedItems.unshift({
                totalCount: rootLocationData ? rootLocationData.subitems.totalCount : undefined,
                subitems: rootLocationData ? mapSubitems(rootLocationData.subitems) : [],
                parentLocationId: 1,
                collapsed: false
              });
            }
            mappedItems.push({
              location: lastLocationData.location.Location,
              version: lastLocationData.version.Version,
              totalCount: lastLocationData ? lastLocationData.subitems.totalCount : undefined,
              subitems: lastLocationData ? mapSubitems(lastLocationData.subitems) : [],
              bookmarked: lastLocationData.bookmarked,
              permissions: lastLocationData.permissions,
              parentLocationId: parentLocationId
            });
            callback(mappedItems);
          }).catch(showErrorNotificationAbortWrapper);
        case 1:
          return _context.a(2);
      }
    }, _callee);
  }));
  return function loadAccordionData(_x, _x2) {
    return _ref4.apply(this, arguments);
  };
}();
var findLocationsBySearchQuery = function findLocationsBySearchQuery(_ref5, callback) {
  var token = _ref5.token,
    siteaccess = _ref5.siteaccess,
    accessToken = _ref5.accessToken,
    query = _ref5.query,
    aggregations = _ref5.aggregations,
    filters = _ref5.filters,
    _ref5$sortClause = _ref5.sortClause,
    sortClause = _ref5$sortClause === void 0 ? 'DatePublished' : _ref5$sortClause,
    _ref5$sortOrder = _ref5.sortOrder,
    sortOrder = _ref5$sortOrder === void 0 ? 'ascending' : _ref5$sortOrder,
    _ref5$limit = _ref5.limit,
    limit = _ref5$limit === void 0 ? QUERY_LIMIT : _ref5$limit,
    _ref5$offset = _ref5.offset,
    offset = _ref5$offset === void 0 ? 0 : _ref5$offset,
    _ref5$languageCode = _ref5.languageCode,
    languageCode = _ref5$languageCode === void 0 ? null : _ref5$languageCode,
    _ref5$instanceUrl = _ref5.instanceUrl,
    instanceUrl = _ref5$instanceUrl === void 0 ? DEFAULT_INSTANCE_URL : _ref5$instanceUrl,
    _ref5$useAlwaysAvaila = _ref5.useAlwaysAvailable,
    useAlwaysAvailable = _ref5$useAlwaysAvaila === void 0 ? true : _ref5$useAlwaysAvaila;
  var body = {
    ViewInput: {
      identifier: "udw-locations-by-search-query-".concat(encodeURIComponent(query.FullTextCriterion)),
      public: false,
      useAlwaysAvailable: useAlwaysAvailable,
      LocationQuery: {
        FacetBuilders: {},
        SortClauses: sortClause && sortOrder ? _defineProperty({}, sortClause, sortOrder) : {},
        Query: query,
        Aggregations: aggregations,
        Filters: filters,
        limit: limit,
        offset: offset
      }
    }
  };
  addLanguageCodeToCreateViewEndpoint(body, languageCode);
  var abortController = new AbortController();
  var request = new Request("".concat(instanceUrl).concat(ENDPOINT_CREATE_VIEW), {
    method: 'POST',
    headers: (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_request_helper_js__WEBPACK_IMPORTED_MODULE_0__.getRequestHeaders)({
      token: token,
      siteaccess: siteaccess,
      accessToken: accessToken,
      extraHeaders: HEADERS_CREATE_VIEW
    }),
    body: JSON.stringify(body),
    mode: (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_request_helper_js__WEBPACK_IMPORTED_MODULE_0__.getRequestMode)({
      instanceUrl: instanceUrl
    }),
    credentials: 'same-origin',
    signal: abortController.signal
  });
  fetch(request).then(_common_helpers_request_helper_js__WEBPACK_IMPORTED_MODULE_3__.handleRequestResponse).then(function (response) {
    var _response$View$Result = response.View.Result,
      count = _response$View$Result.count,
      searchAggregations = _response$View$Result.aggregations,
      searchHits = _response$View$Result.searchHits;
    var items = searchHits.searchHit.map(function (searchHit) {
      return searchHit.value.Location;
    });
    callback({
      items: items,
      aggregations: searchAggregations,
      count: count
    });
  }).catch(showErrorNotificationAbortWrapper);
  return {
    abortController: abortController
  };
};
var findLocationsById = function findLocationsById(_ref7, callback) {
  var token = _ref7.token,
    siteaccess = _ref7.siteaccess,
    accessToken = _ref7.accessToken,
    id = _ref7.id,
    _ref7$noLanguageCode = _ref7.noLanguageCode,
    noLanguageCode = _ref7$noLanguageCode === void 0 ? false : _ref7$noLanguageCode,
    _ref7$useAlwaysAvaila = _ref7.useAlwaysAvailable,
    useAlwaysAvailable = _ref7$useAlwaysAvaila === void 0 ? undefined : _ref7$useAlwaysAvaila,
    _ref7$limit = _ref7.limit,
    limit = _ref7$limit === void 0 ? QUERY_LIMIT : _ref7$limit,
    _ref7$offset = _ref7.offset,
    offset = _ref7$offset === void 0 ? 0 : _ref7$offset,
    _ref7$instanceUrl = _ref7.instanceUrl,
    instanceUrl = _ref7$instanceUrl === void 0 ? DEFAULT_INSTANCE_URL : _ref7$instanceUrl;
  var body = {
    ViewInput: {
      identifier: "udw-locations-by-id-".concat(id),
      public: false,
      LocationQuery: {
        FacetBuilders: {},
        SortClauses: {
          SectionIdentifier: 'ascending'
        },
        Filter: {
          LocationIdCriterion: id
        },
        limit: limit,
        offset: offset
      },
      useAlwaysAvailable: useAlwaysAvailable
    }
  };
  if (useAlwaysAvailable !== undefined) {
    body.ViewInput.useAlwaysAvailable = useAlwaysAvailable;
  }
  if (!noLanguageCode) {
    addLanguageCodeToCreateViewEndpoint(body);
  }
  var request = new Request("".concat(instanceUrl).concat(ENDPOINT_CREATE_VIEW), {
    method: 'POST',
    headers: (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_request_helper_js__WEBPACK_IMPORTED_MODULE_0__.getRequestHeaders)({
      token: token,
      siteaccess: siteaccess,
      accessToken: accessToken,
      extraHeaders: HEADERS_CREATE_VIEW
    }),
    body: JSON.stringify(body),
    mode: (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_request_helper_js__WEBPACK_IMPORTED_MODULE_0__.getRequestMode)({
      instanceUrl: instanceUrl
    }),
    credentials: 'same-origin'
  });
  fetch(request).then(_common_helpers_request_helper_js__WEBPACK_IMPORTED_MODULE_3__.handleRequestResponse).then(function (response) {
    var items = response.View.Result.searchHits.searchHit.map(function (searchHit) {
      return searchHit.value.Location;
    });
    callback(items);
  }).catch(showErrorNotificationAbortWrapper);
};
var findContentInfo = function findContentInfo(_ref8, callback) {
  var token = _ref8.token,
    siteaccess = _ref8.siteaccess,
    accessToken = _ref8.accessToken,
    contentId = _ref8.contentId,
    _ref8$limit = _ref8.limit,
    limit = _ref8$limit === void 0 ? QUERY_LIMIT : _ref8$limit,
    _ref8$offset = _ref8.offset,
    offset = _ref8$offset === void 0 ? 0 : _ref8$offset,
    _ref8$instanceUrl = _ref8.instanceUrl,
    instanceUrl = _ref8$instanceUrl === void 0 ? DEFAULT_INSTANCE_URL : _ref8$instanceUrl;
  var body = {
    ViewInput: {
      identifier: "udw-load-content-info-".concat(contentId),
      public: false,
      ContentQuery: {
        FacetBuilders: {},
        SortClauses: {},
        Filter: {
          ContentIdCriterion: "".concat(contentId)
        },
        limit: limit,
        offset: offset
      }
    }
  };
  addLanguageCodeToCreateViewEndpoint(body);
  var request = new Request("".concat(instanceUrl).concat(ENDPOINT_CREATE_VIEW), {
    method: 'POST',
    headers: (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_request_helper_js__WEBPACK_IMPORTED_MODULE_0__.getRequestHeaders)({
      token: token,
      siteaccess: siteaccess,
      accessToken: accessToken,
      extraHeaders: HEADERS_CREATE_VIEW
    }),
    body: JSON.stringify(body),
    mode: (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_request_helper_js__WEBPACK_IMPORTED_MODULE_0__.getRequestMode)({
      instanceUrl: instanceUrl
    }),
    credentials: 'same-origin'
  });
  fetch(request).then(_common_helpers_request_helper_js__WEBPACK_IMPORTED_MODULE_3__.handleRequestResponse).then(function (response) {
    var items = response.View.Result.searchHits.searchHit.map(function (searchHit) {
      return searchHit.value.Content;
    });
    callback(items);
  }).catch(showErrorNotificationAbortWrapper);
};
var loadBookmarks = function loadBookmarks(_ref9, callback) {
  var token = _ref9.token,
    siteaccess = _ref9.siteaccess,
    accessToken = _ref9.accessToken,
    limit = _ref9.limit,
    offset = _ref9.offset,
    _ref9$instanceUrl = _ref9.instanceUrl,
    instanceUrl = _ref9$instanceUrl === void 0 ? DEFAULT_INSTANCE_URL : _ref9$instanceUrl;
  var request = new Request("".concat(instanceUrl).concat(ENDPOINT_BOOKMARK, "?limit=").concat(limit, "&offset=").concat(offset), {
    method: 'GET',
    headers: (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_request_helper_js__WEBPACK_IMPORTED_MODULE_0__.getRequestHeaders)({
      token: token,
      siteaccess: siteaccess,
      accessToken: accessToken,
      extraHeaders: {
        Accept: 'application/vnd.ibexa.api.ContentTypeInfoList+json'
      }
    }),
    mode: (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_request_helper_js__WEBPACK_IMPORTED_MODULE_0__.getRequestMode)({
      instanceUrl: instanceUrl
    }),
    credentials: 'same-origin'
  });
  fetch(request).then(_common_helpers_request_helper_js__WEBPACK_IMPORTED_MODULE_3__.handleRequestResponse).then(function (response) {
    var count = response.BookmarkList.count;
    var items = response.BookmarkList.items.map(function (item) {
      return item.Location;
    });
    callback({
      count: count,
      items: items
    });
  }).catch(showErrorNotificationAbortWrapper);
};
var toggleBookmark = function toggleBookmark(_ref0, callback, method) {
  var siteaccess = _ref0.siteaccess,
    token = _ref0.token,
    accessToken = _ref0.accessToken,
    locationId = _ref0.locationId,
    _ref0$instanceUrl = _ref0.instanceUrl,
    instanceUrl = _ref0$instanceUrl === void 0 ? DEFAULT_INSTANCE_URL : _ref0$instanceUrl;
  var request = new Request("".concat(instanceUrl).concat(ENDPOINT_BOOKMARK, "/").concat(locationId), {
    method: method,
    headers: (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_request_helper_js__WEBPACK_IMPORTED_MODULE_0__.getRequestHeaders)({
      token: token,
      siteaccess: siteaccess,
      accessToken: accessToken
    }),
    mode: (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_request_helper_js__WEBPACK_IMPORTED_MODULE_0__.getRequestMode)({
      instanceUrl: instanceUrl
    }),
    credentials: 'same-origin'
  });
  fetch(request).then(_common_helpers_request_helper_js__WEBPACK_IMPORTED_MODULE_3__.handleRequestResponseStatus).then(callback).catch(showErrorNotificationAbortWrapper);
};
var addBookmark = function addBookmark(options, callback) {
  toggleBookmark(options, callback, 'POST');
};
var removeBookmark = function removeBookmark(options, callback) {
  toggleBookmark(options, callback, 'DELETE');
};
var loadContentTypes = function loadContentTypes(_ref1, callback) {
  var token = _ref1.token,
    siteaccess = _ref1.siteaccess,
    accessToken = _ref1.accessToken,
    _ref1$instanceUrl = _ref1.instanceUrl,
    instanceUrl = _ref1$instanceUrl === void 0 ? DEFAULT_INSTANCE_URL : _ref1$instanceUrl;
  var request = new Request("".concat(instanceUrl, "/api/ibexa/v2/content/types"), {
    method: 'GET',
    headers: (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_request_helper_js__WEBPACK_IMPORTED_MODULE_0__.getRequestHeaders)({
      token: token,
      siteaccess: siteaccess,
      accessToken: accessToken,
      extraHeaders: {
        Accept: 'application/vnd.ibexa.api.ContentTypeInfoList+json'
      }
    }),
    mode: (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_request_helper_js__WEBPACK_IMPORTED_MODULE_0__.getRequestMode)({
      instanceUrl: instanceUrl
    }),
    credentials: 'same-origin'
  });
  fetch(request).then(_common_helpers_request_helper_js__WEBPACK_IMPORTED_MODULE_3__.handleRequestResponse).then(callback).catch(showErrorNotificationAbortWrapper);
};
var createDraft = function createDraft(_ref10, callback) {
  var token = _ref10.token,
    siteaccess = _ref10.siteaccess,
    accessToken = _ref10.accessToken,
    contentId = _ref10.contentId,
    _ref10$instanceUrl = _ref10.instanceUrl,
    instanceUrl = _ref10$instanceUrl === void 0 ? DEFAULT_INSTANCE_URL : _ref10$instanceUrl;
  var request = new Request("".concat(instanceUrl, "/api/ibexa/v2/content/objects/").concat(contentId, "/currentversion"), {
    method: 'COPY',
    headers: (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_request_helper_js__WEBPACK_IMPORTED_MODULE_0__.getRequestHeaders)({
      token: token,
      siteaccess: siteaccess,
      accessToken: accessToken,
      extraHeaders: {
        Accept: 'application/vnd.ibexa.api.VersionUpdate+json'
      }
    }),
    mode: (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_request_helper_js__WEBPACK_IMPORTED_MODULE_0__.getRequestMode)({
      instanceUrl: instanceUrl
    }),
    credentials: 'same-origin'
  });
  fetch(request).then(_common_helpers_request_helper_js__WEBPACK_IMPORTED_MODULE_3__.handleRequestResponse).then(callback).catch(showErrorNotificationAbortWrapper);
};
var loadContentInfo = function loadContentInfo(_ref11, callback) {
  var token = _ref11.token,
    siteaccess = _ref11.siteaccess,
    accessToken = _ref11.accessToken,
    contentId = _ref11.contentId,
    _ref11$noLanguageCode = _ref11.noLanguageCode,
    noLanguageCode = _ref11$noLanguageCode === void 0 ? false : _ref11$noLanguageCode,
    _ref11$useAlwaysAvail = _ref11.useAlwaysAvailable,
    useAlwaysAvailable = _ref11$useAlwaysAvail === void 0 ? undefined : _ref11$useAlwaysAvail,
    _ref11$limit = _ref11.limit,
    limit = _ref11$limit === void 0 ? QUERY_LIMIT : _ref11$limit,
    _ref11$offset = _ref11.offset,
    offset = _ref11$offset === void 0 ? 0 : _ref11$offset,
    signal = _ref11.signal,
    _ref11$instanceUrl = _ref11.instanceUrl,
    instanceUrl = _ref11$instanceUrl === void 0 ? DEFAULT_INSTANCE_URL : _ref11$instanceUrl;
  var body = {
    ViewInput: {
      identifier: "udw-load-content-info-".concat(contentId),
      public: false,
      ContentQuery: {
        FacetBuilders: {},
        SortClauses: {},
        Filter: {
          ContentIdCriterion: "".concat(contentId)
        },
        limit: limit,
        offset: offset
      },
      useAlwaysAvailable: useAlwaysAvailable
    }
  };
  if (useAlwaysAvailable !== undefined) {
    body.ViewInput.useAlwaysAvailable = useAlwaysAvailable;
  }
  if (!noLanguageCode) {
    addLanguageCodeToCreateViewEndpoint(body);
  }
  var request = new Request("".concat(instanceUrl).concat(ENDPOINT_CREATE_VIEW), {
    method: 'POST',
    headers: (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_request_helper_js__WEBPACK_IMPORTED_MODULE_0__.getRequestHeaders)({
      token: token,
      siteaccess: siteaccess,
      accessToken: accessToken,
      extraHeaders: HEADERS_CREATE_VIEW
    }),
    body: JSON.stringify(body),
    mode: (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_request_helper_js__WEBPACK_IMPORTED_MODULE_0__.getRequestMode)({
      instanceUrl: instanceUrl
    }),
    credentials: 'same-origin'
  });
  fetch(request, {
    signal: signal
  }).then(_common_helpers_request_helper_js__WEBPACK_IMPORTED_MODULE_3__.handleRequestResponse).then(function (response) {
    var items = response.View.Result.searchHits.searchHit.map(function (searchHit) {
      return searchHit.value.Content;
    });
    callback(items);
  }).catch(showErrorNotificationAbortWrapper);
};
var loadLocationsWithPermissions = function loadLocationsWithPermissions(_ref12, callback) {
  var token = _ref12.token,
    siteaccess = _ref12.siteaccess,
    accessToken = _ref12.accessToken,
    locationIds = _ref12.locationIds,
    signal = _ref12.signal,
    _ref12$instanceUrl = _ref12.instanceUrl,
    instanceUrl = _ref12$instanceUrl === void 0 ? DEFAULT_INSTANCE_URL : _ref12$instanceUrl;
  var request = new Request("".concat(instanceUrl).concat(ENDPOINT_LOCATION_LIST, "?locationIds=").concat(locationIds), {
    headers: (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_request_helper_js__WEBPACK_IMPORTED_MODULE_0__.getRequestHeaders)({
      token: token,
      siteaccess: siteaccess,
      accessToken: accessToken,
      extraHeaders: {
        Accept: 'application/vnd.ibexa.api.VersionUpdate+json'
      }
    }),
    method: 'GET',
    mode: (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_request_helper_js__WEBPACK_IMPORTED_MODULE_0__.getRequestMode)({
      instanceUrl: instanceUrl
    }),
    credentials: 'same-origin'
  });
  fetch(request, {
    signal: signal
  }).then(_common_helpers_request_helper_js__WEBPACK_IMPORTED_MODULE_3__.handleRequestResponse).then(callback).catch(showErrorNotificationAbortWrapper);
};
var fetchAdminConfig = /*#__PURE__*/function () {
  var _ref14 = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee2(_ref13) {
    var token, siteaccess, accessToken, _ref13$instanceUrl, instanceUrl, request, adminUiData, adminUiConfig;
    return _regenerator().w(function (_context2) {
      while (1) switch (_context2.n) {
        case 0:
          token = _ref13.token, siteaccess = _ref13.siteaccess, accessToken = _ref13.accessToken, _ref13$instanceUrl = _ref13.instanceUrl, instanceUrl = _ref13$instanceUrl === void 0 ? DEFAULT_INSTANCE_URL : _ref13$instanceUrl;
          request = new Request("".concat(instanceUrl, "/api/ibexa/v2/application-config"), {
            method: 'GET',
            headers: (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_request_helper_js__WEBPACK_IMPORTED_MODULE_0__.getRequestHeaders)({
              token: token,
              siteaccess: siteaccess,
              accessToken: accessToken,
              extraHeaders: {
                Accept: 'application/json'
              }
            }),
            mode: (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_request_helper_js__WEBPACK_IMPORTED_MODULE_0__.getRequestMode)({
              instanceUrl: instanceUrl
            }),
            credentials: 'same-origin'
          });
          _context2.n = 1;
          return fetch(request);
        case 1:
          adminUiData = _context2.v;
          _context2.n = 2;
          return adminUiData.json();
        case 2:
          adminUiConfig = _context2.v;
          return _context2.a(2, adminUiConfig.ApplicationConfig);
      }
    }, _callee2);
  }));
  return function fetchAdminConfig(_x3) {
    return _ref14.apply(this, arguments);
  };
}();
var findSuggestions = function findSuggestions(_ref15, callback) {
  var siteaccess = _ref15.siteaccess,
    token = _ref15.token,
    parentLocationId = _ref15.parentLocationId,
    accessToken = _ref15.accessToken,
    _ref15$instanceUrl = _ref15.instanceUrl,
    instanceUrl = _ref15$instanceUrl === void 0 ? DEFAULT_INSTANCE_URL : _ref15$instanceUrl;
  var body = {
    ViewInput: {
      identifier: 'view_with_aggregation',
      LocationQuery: {
        // '0' is a proper choice here because aggregation will still provide proper results.
        // We care only about the aggregation itself, not about fetching records.
        limit: 0,
        offset: 0,
        Filter: {
          ParentLocationIdCriterion: parentLocationId
        },
        Aggregations: [{
          ContentTypeTermAggregation: {
            name: 'suggestions',
            limit: AGGREGATIONS_LIMIT
          }
        }]
      }
    }
  };
  addLanguageCodeToCreateViewEndpoint(body);
  var request = new Request(ENDPOINT_CREATE_VIEW, {
    method: 'POST',
    headers: (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_request_helper_js__WEBPACK_IMPORTED_MODULE_0__.getRequestHeaders)({
      token: token,
      siteaccess: siteaccess,
      accessToken: accessToken,
      extraHeaders: _objectSpread({}, HEADERS_CREATE_VIEW)
    }),
    body: JSON.stringify(body),
    mode: (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_request_helper_js__WEBPACK_IMPORTED_MODULE_0__.getRequestMode)({
      instanceUrl: instanceUrl
    }),
    credentials: 'same-origin'
  });
  fetch(request).then(_common_helpers_request_helper_js__WEBPACK_IMPORTED_MODULE_3__.handleRequestResponse).then(callback).catch(showErrorNotificationAbortWrapper);
};

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/universal.discovery.module.js":
/*!*******************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/universal.discovery.module.js ***!
  \*******************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   ActiveTabContext: function() { return /* binding */ ActiveTabContext; },
/* harmony export */   AllowConfirmationContext: function() { return /* binding */ AllowConfirmationContext; },
/* harmony export */   AllowRedirectsContext: function() { return /* binding */ AllowRedirectsContext; },
/* harmony export */   AllowedContentTypesContext: function() { return /* binding */ AllowedContentTypesContext; },
/* harmony export */   BlockFetchLocationHookContext: function() { return /* binding */ BlockFetchLocationHookContext; },
/* harmony export */   CancelContext: function() { return /* binding */ CancelContext; },
/* harmony export */   ConfirmContext: function() { return /* binding */ ConfirmContext; },
/* harmony export */   ConfirmItemsContext: function() { return /* binding */ ConfirmItemsContext; },
/* harmony export */   ContainersOnlyContext: function() { return /* binding */ ContainersOnlyContext; },
/* harmony export */   ContentOnTheFlyConfigContext: function() { return /* binding */ ContentOnTheFlyConfigContext; },
/* harmony export */   ContentOnTheFlyDataContext: function() { return /* binding */ ContentOnTheFlyDataContext; },
/* harmony export */   ContentTypesInfoMapContext: function() { return /* binding */ ContentTypesInfoMapContext; },
/* harmony export */   ContentTypesMapContext: function() { return /* binding */ ContentTypesMapContext; },
/* harmony export */   CreateContentWidgetContext: function() { return /* binding */ CreateContentWidgetContext; },
/* harmony export */   CurrentViewContext: function() { return /* binding */ CurrentViewContext; },
/* harmony export */   DropdownPortalRefContext: function() { return /* binding */ DropdownPortalRefContext; },
/* harmony export */   EditOnTheFlyDataContext: function() { return /* binding */ EditOnTheFlyDataContext; },
/* harmony export */   GridActiveLocationIdContext: function() { return /* binding */ GridActiveLocationIdContext; },
/* harmony export */   LoadedLocationsMapContext: function() { return /* binding */ LoadedLocationsMapContext; },
/* harmony export */   MarkedLocationIdContext: function() { return /* binding */ MarkedLocationIdContext; },
/* harmony export */   MultipleConfigContext: function() { return /* binding */ MultipleConfigContext; },
/* harmony export */   RestInfoContext: function() { return /* binding */ RestInfoContext; },
/* harmony export */   RootLocationIdContext: function() { return /* binding */ RootLocationIdContext; },
/* harmony export */   SNACKBAR_ACTIONS: function() { return /* binding */ SNACKBAR_ACTIONS; },
/* harmony export */   SORTING_OPTIONS: function() { return /* binding */ SORTING_OPTIONS; },
/* harmony export */   SearchTextContext: function() { return /* binding */ SearchTextContext; },
/* harmony export */   SelectedItemsContext: function() { return /* binding */ SelectedItemsContext; },
/* harmony export */   SelectedLocationsContext: function() { return /* binding */ SelectedLocationsContext; },
/* harmony export */   SelectionConfigContext: function() { return /* binding */ SelectionConfigContext; },
/* harmony export */   SnackbarActionsContext: function() { return /* binding */ SnackbarActionsContext; },
/* harmony export */   SortOrderContext: function() { return /* binding */ SortOrderContext; },
/* harmony export */   SortingContext: function() { return /* binding */ SortingContext; },
/* harmony export */   StartingLocationIdContext: function() { return /* binding */ StartingLocationIdContext; },
/* harmony export */   SuggestionsStorageContext: function() { return /* binding */ SuggestionsStorageContext; },
/* harmony export */   TabsConfigContext: function() { return /* binding */ TabsConfigContext; },
/* harmony export */   TabsContext: function() { return /* binding */ TabsContext; },
/* harmony export */   TitleContext: function() { return /* binding */ TitleContext; },
/* harmony export */   UDWContext: function() { return /* binding */ UDWContext; },
/* harmony export */   VIEWS: function() { return /* binding */ VIEWS; },
/* harmony export */   ViewContext: function() { return /* binding */ ViewContext; }
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! prop-types */ "prop-types");
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(prop_types__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _common_icon_icon__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../common/icon/icon */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/icon/icon.js");
/* harmony import */ var _common_helpers_deep_clone_helper__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../common/helpers/deep.clone.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/helpers/deep.clone.helper.js");
/* harmony import */ var _common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ../common/helpers/css.class.names */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/helpers/css.class.names.js");
/* harmony import */ var _hooks_useLoadedLocationsReducer__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ./hooks/useLoadedLocationsReducer */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/hooks/useLoadedLocationsReducer.js");
/* harmony import */ var _hooks_useSelectedLocationsReducer__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! ./hooks/useSelectedLocationsReducer */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/hooks/useSelectedLocationsReducer.js");
/* harmony import */ var _services_universal_discovery_service__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! ./services/universal.discovery.service */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/services/universal.discovery.service.js");
/* harmony import */ var _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_tooltips_helper__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! @ibexa-admin-ui/src/bundle/Resources/public/js/scripts/helpers/tooltips.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/tooltips.helper.js");
/* harmony import */ var _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(/*! @ibexa-admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper.js");
/* harmony import */ var _hooks_useSelectedItemsReducer__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(/*! ./hooks/useSelectedItemsReducer */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/hooks/useSelectedItemsReducer.js");
function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
var _document$querySelect, _document$querySelect2;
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











var _window = window,
  document = _window.document;
var CLASS_SCROLL_DISABLED = 'ibexa-scroll-disabled';
var SEARCH_TAB_ID = 'search';
var defaultRestInfo = {
  accsessToken: null,
  instanceUrl: window.location.origin,
  token: (_document$querySelect = document.querySelector('meta[name="CSRF-Token"]')) === null || _document$querySelect === void 0 ? void 0 : _document$querySelect.content,
  siteaccess: (_document$querySelect2 = document.querySelector('meta[name="SiteAccess"]')) === null || _document$querySelect2 === void 0 ? void 0 : _document$querySelect2.content
};
var SORTING_OPTIONS = [{
  value: 'date:asc',
  getLabel: function getLabel() {
    var Translator = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_9__.getTranslator)();
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
      className: "c-simple-dropdown__option-label"
    }, Translator.trans(/* @Desc("Date") */'sorting.date.label', {}, 'ibexa_universal_discovery_widget'), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_common_icon_icon__WEBPACK_IMPORTED_MODULE_2__["default"], {
      name: "back",
      extraClasses: "c-simple-dropdown__arrow-down ibexa-icon--tiny-small"
    }));
  },
  selectedLabel: function selectedLabel() {
    var Translator = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_9__.getTranslator)();
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
      className: "c-simple-dropdown__option-label"
    }, Translator.trans(/* @Desc("Sort by date") */'sorting.date.selected_label', {}, 'ibexa_universal_discovery_widget'), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_common_icon_icon__WEBPACK_IMPORTED_MODULE_2__["default"], {
      name: "back",
      extraClasses: "c-simple-dropdown__arrow-down ibexa-icon--tiny-small"
    }));
  },
  sortClause: 'DatePublished',
  sortOrder: 'ascending'
}, {
  value: 'date:desc',
  getLabel: function getLabel() {
    var Translator = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_9__.getTranslator)();
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
      className: "c-simple-dropdown__option-label"
    }, Translator.trans(/* @Desc("Date") */'sorting.date.label', {}, 'ibexa_universal_discovery_widget'), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_common_icon_icon__WEBPACK_IMPORTED_MODULE_2__["default"], {
      name: "back",
      extraClasses: "c-simple-dropdown__arrow-up ibexa-icon--tiny-small"
    }));
  },
  selectedLabel: function selectedLabel() {
    var Translator = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_9__.getTranslator)();
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
      className: "c-simple-dropdown__option-label"
    }, Translator.trans(/* @Desc("Sort by date") */'sorting.date.selected_label', {}, 'ibexa_universal_discovery_widget'), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_common_icon_icon__WEBPACK_IMPORTED_MODULE_2__["default"], {
      name: "back",
      extraClasses: "c-simple-dropdown__arrow-up ibexa-icon--tiny-small"
    }));
  },
  sortClause: 'DatePublished',
  sortOrder: 'descending'
}, {
  value: 'name:asc',
  getLabel: function getLabel() {
    var Translator = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_9__.getTranslator)();
    return Translator.trans(/* @Desc("Name A-Z") */'sorting.name.asc.label', {}, 'ibexa_universal_discovery_widget');
  },
  selectedLabel: function selectedLabel() {
    var Translator = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_9__.getTranslator)();
    return Translator.trans(/* @Desc("Sort by name A-Z") */'sorting.name.asc.selected_label', {}, 'ibexa_universal_discovery_widget');
  },
  sortClause: 'ContentName',
  sortOrder: 'ascending'
}, {
  value: 'name:desc',
  getLabel: function getLabel() {
    var Translator = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_9__.getTranslator)();
    return Translator.trans(/* @Desc("Name Z-A") */'sorting.name.desc.label', {}, 'ibexa_universal_discovery_widget');
  },
  selectedLabel: function selectedLabel() {
    var Translator = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_9__.getTranslator)();
    return Translator.trans(/* @Desc("Sort by name Z-A") */'sorting.name.desc.selected_label', {}, 'ibexa_universal_discovery_widget');
  },
  sortClause: 'ContentName',
  sortOrder: 'descending'
}];
var VIEWS = [{
  value: 'finder',
  iconName: 'panels',
  getLabel: function getLabel() {
    var Translator = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_9__.getTranslator)();
    return Translator.trans(/* @Desc("Panels view") */'sorting.panels.view', {}, 'ibexa_universal_discovery_widget');
  }
}, {
  value: 'grid',
  iconName: 'view-grid',
  getLabel: function getLabel() {
    var Translator = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_9__.getTranslator)();
    return Translator.trans(/* @Desc("Grid view") */'sorting.grid.view', {}, 'ibexa_universal_discovery_widget');
  }
}, {
  value: 'tree',
  iconName: 'content-tree',
  getLabel: function getLabel() {
    var Translator = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_9__.getTranslator)();
    return Translator.trans(/* @Desc("Tree view") */'sorting.tree.view', {}, 'ibexa_universal_discovery_widget');
  }
}];
var SNACKBAR_ACTIONS = {
  INSERT: 'insert',
  DUPLICATE: 'duplicate',
  EDIT: 'edit',
  DOWNLOAD: 'download',
  DELETE: 'delete',
  TOGGLE_SELECTION: 'toggleSelection'
};
var UDWContext = /*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.createContext)();
var RestInfoContext = /*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.createContext)();
var AllowRedirectsContext = /*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.createContext)();
var AllowConfirmationContext = /*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.createContext)();
var ContentTypesMapContext = /*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.createContext)();
var ContentTypesInfoMapContext = /*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.createContext)();
var MultipleConfigContext = /*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.createContext)();
var ContainersOnlyContext = /*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.createContext)();
var AllowedContentTypesContext = /*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.createContext)();
var ActiveTabContext = /*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.createContext)();
var TabsConfigContext = /*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.createContext)();
var TabsContext = /*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.createContext)();
var TitleContext = /*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.createContext)();
var CancelContext = /*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.createContext)();
var ConfirmContext = /*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.createContext)();
var ConfirmItemsContext = /*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.createContext)();
var SortingContext = /*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.createContext)();
var SortOrderContext = /*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.createContext)();
var CurrentViewContext = /*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.createContext)();
var MarkedLocationIdContext = /*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.createContext)();
var StartingLocationIdContext = /*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.createContext)();
var LoadedLocationsMapContext = /*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.createContext)();
var RootLocationIdContext = /*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.createContext)();
var SelectedLocationsContext = /*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.createContext)();
var SelectionConfigContext = /*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.createContext)();
var SelectedItemsContext = /*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.createContext)();
var CreateContentWidgetContext = /*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.createContext)();
var ContentOnTheFlyDataContext = /*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.createContext)();
var ContentOnTheFlyConfigContext = /*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.createContext)();
var EditOnTheFlyDataContext = /*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.createContext)();
var BlockFetchLocationHookContext = /*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.createContext)();
var SearchTextContext = /*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.createContext)();
var DropdownPortalRefContext = /*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.createContext)();
var SuggestionsStorageContext = /*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.createContext)();
var GridActiveLocationIdContext = /*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.createContext)();
var SnackbarActionsContext = /*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.createContext)();
var ViewContext = /*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.createContext)();
var UniversalDiscoveryModule = function UniversalDiscoveryModule(_ref) {
  var onConfirm = _ref.onConfirm,
    _ref$onItemsConfirm = _ref.onItemsConfirm,
    onItemsConfirm = _ref$onItemsConfirm === void 0 ? function () {} : _ref$onItemsConfirm,
    _ref$onCancel = _ref.onCancel,
    onCancel = _ref$onCancel === void 0 ? null : _ref$onCancel,
    title = _ref.title,
    _ref$activeTab = _ref.activeTab,
    activeTab = _ref$activeTab === void 0 ? 'browse' : _ref$activeTab,
    _ref$rootLocationId = _ref.rootLocationId,
    rootLocationId = _ref$rootLocationId === void 0 ? 1 : _ref$rootLocationId,
    _ref$startingLocation = _ref.startingLocationId,
    startingLocationId = _ref$startingLocation === void 0 ? null : _ref$startingLocation,
    _ref$multiple = _ref.multiple,
    multiple = _ref$multiple === void 0 ? false : _ref$multiple,
    _ref$multipleItemsLim = _ref.multipleItemsLimit,
    multipleItemsLimit = _ref$multipleItemsLim === void 0 ? 1 : _ref$multipleItemsLim,
    _ref$containersOnly = _ref.containersOnly,
    containersOnly = _ref$containersOnly === void 0 ? false : _ref$containersOnly,
    allowedContentTypes = _ref.allowedContentTypes,
    _ref$activeSortClause = _ref.activeSortClause,
    activeSortClause = _ref$activeSortClause === void 0 ? 'date' : _ref$activeSortClause,
    _ref$activeSortOrder = _ref.activeSortOrder,
    activeSortOrder = _ref$activeSortOrder === void 0 ? 'ascending' : _ref$activeSortOrder,
    _ref$activeView = _ref.activeView,
    activeView = _ref$activeView === void 0 ? 'finder' : _ref$activeView,
    contentOnTheFly = _ref.contentOnTheFly,
    tabsConfig = _ref.tabsConfig,
    _ref$selectedLocation = _ref.selectedLocations,
    selectedLocations = _ref$selectedLocation === void 0 ? [] : _ref$selectedLocation,
    _ref$initSelectedItem = _ref.initSelectedItems,
    initSelectedItems = _ref$initSelectedItem === void 0 ? [] : _ref$initSelectedItem,
    _ref$isInitLocationsD = _ref.isInitLocationsDeselectionBlocked,
    isInitLocationsDeselectionBlocked = _ref$isInitLocationsD === void 0 ? false : _ref$isInitLocationsD,
    _ref$deselectAlertTit = _ref.deselectAlertTitle,
    deselectAlertTitle = _ref$deselectAlertTit === void 0 ? null : _ref$deselectAlertTit,
    allowRedirects = _ref.allowRedirects,
    allowConfirmation = _ref.allowConfirmation,
    _ref$restInfo = _ref.restInfo,
    restInfo = _ref$restInfo === void 0 ? defaultRestInfo : _ref$restInfo,
    _ref$snackbarEnabledA = _ref.snackbarEnabledActions,
    snackbarEnabledActions = _ref$snackbarEnabledA === void 0 ? Object.values(SNACKBAR_ACTIONS) : _ref$snackbarEnabledA;
  var Translator = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_9__.getTranslator)();
  var adminUiConfig = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_9__.getAdminUiConfig)();
  var tabs = adminUiConfig.universalDiscoveryWidget.tabs;
  var defaultMarkedLocationId = startingLocationId || rootLocationId;
  var abortControllerRef = (0,react__WEBPACK_IMPORTED_MODULE_0__.useRef)();
  var dropdownPortalRef = (0,react__WEBPACK_IMPORTED_MODULE_0__.useRef)();
  var _useState = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)({
      activeTab: activeTab,
      previousActiveTab: null
    }),
    _useState2 = _slicedToArray(_useState, 2),
    _useState2$ = _useState2[0],
    currentActiveTab = _useState2$.activeTab,
    previousActiveTab = _useState2$.previousActiveTab,
    setActiveTabsData = _useState2[1];
  var setActiveTab = function setActiveTab(activeTabNew) {
    return setActiveTabsData(function (_ref2) {
      var activeTabOld = _ref2.activeTab;
      return {
        activeTab: activeTabNew,
        previousActiveTab: activeTabOld
      };
    });
  };
  var _useState3 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(activeSortClause),
    _useState4 = _slicedToArray(_useState3, 2),
    sorting = _useState4[0],
    setSorting = _useState4[1];
  var _useState5 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(activeSortOrder),
    _useState6 = _slicedToArray(_useState5, 2),
    sortOrder = _useState6[0],
    setSortOrder = _useState6[1];
  var _useState7 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(activeView),
    _useState8 = _slicedToArray(_useState7, 2),
    currentView = _useState8[0],
    setCurrentView = _useState8[1];
  var _useState9 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(defaultMarkedLocationId !== 1 ? defaultMarkedLocationId : null),
    _useState0 = _slicedToArray(_useState9, 2),
    markedLocationId = _useState0[0],
    setMarkedLocationId = _useState0[1];
  var _useState1 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(false),
    _useState10 = _slicedToArray(_useState1, 2),
    createContentVisible = _useState10[0],
    setCreateContentVisible = _useState10[1];
  var _useState11 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)({}),
    _useState12 = _slicedToArray(_useState11, 2),
    contentOnTheFlyData = _useState12[0],
    setContentOnTheFlyData = _useState12[1];
  var _useState13 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)({}),
    _useState14 = _slicedToArray(_useState13, 2),
    editOnTheFlyData = _useState14[0],
    setEditOnTheFlyData = _useState14[1];
  var _useState15 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)({}),
    _useState16 = _slicedToArray(_useState15, 2),
    contentTypesInfoMap = _useState16[0],
    setContentTypesInfoMap = _useState16[1];
  var _useState17 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(startingLocationId && startingLocationId !== 1 && startingLocationId !== rootLocationId),
    _useState18 = _slicedToArray(_useState17, 2),
    isFetchLocationHookBlocked = _useState18[0],
    setIsFetchLocationHookBlocked = _useState18[1];
  var _useState19 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(''),
    _useState20 = _slicedToArray(_useState19, 2),
    searchText = _useState20[0],
    setSearchText = _useState20[1];
  var _useState21 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)({}),
    _useState22 = _slicedToArray(_useState21, 2),
    suggestionsStorage = _useState22[0],
    setSuggestionsStorage = _useState22[1];
  var _useState23 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(markedLocationId),
    _useState24 = _slicedToArray(_useState23, 2),
    gridActiveLocationId = _useState24[0],
    setGridActiveLocationId = _useState24[1];
  var _useLoadedLocationsRe = (0,_hooks_useLoadedLocationsReducer__WEBPACK_IMPORTED_MODULE_5__.useLoadedLocationsReducer)([{
      parentLocationId: rootLocationId,
      subitems: []
    }]),
    _useLoadedLocationsRe2 = _slicedToArray(_useLoadedLocationsRe, 2),
    loadedLocationsMap = _useLoadedLocationsRe2[0],
    dispatchLoadedLocationsAction = _useLoadedLocationsRe2[1];
  var _useSelectedLocations = (0,_hooks_useSelectedLocationsReducer__WEBPACK_IMPORTED_MODULE_6__.useSelectedLocationsReducer)(),
    _useSelectedLocations2 = _slicedToArray(_useSelectedLocations, 2),
    selectedLocationsState = _useSelectedLocations2[0],
    dispatchSelectedLocationsAction = _useSelectedLocations2[1];
  var _useSelectedItemsRedu = (0,_hooks_useSelectedItemsReducer__WEBPACK_IMPORTED_MODULE_10__.useSelectedItemsReducer)({
      isMultiple: multiple,
      multipleItemsLimit: multipleItemsLimit
    }),
    selectedItems = _useSelectedItemsRedu.selectedItems,
    dispatchSelectedItemsAction = _useSelectedItemsRedu.dispatchSelectedItemsAction;
  var activeTabConfig = tabs.find(function (tab) {
    return tab.id === currentActiveTab;
  });
  var Tab = activeTabConfig.component;
  var className = (0,_common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_4__.createCssClassNames)({
    'm-ud': true,
    'm-ud--locations-selected': !!selectedLocationsState.length && allowConfirmation
  });
  var selectionConfigValue = (0,react__WEBPACK_IMPORTED_MODULE_0__.useMemo)(function () {
    var deselectAlertTitleValue = deselectAlertTitle !== null && deselectAlertTitle !== void 0 ? deselectAlertTitle : Translator.trans(/* @Desc("Items already added to the list are marked as selected and unable to deselect.") */'init_selected_locations.alert.title', {}, 'ibexa_universal_discovery_widget');
    return {
      isInitLocationsDeselectionBlocked: isInitLocationsDeselectionBlocked,
      initSelectedLocationsIds: selectedLocations,
      initSelectedItems: initSelectedItems,
      deselectAlertTitle: deselectAlertTitleValue
    };
  }, []);
  var loadPermissions = function loadPermissions() {
    var locationIds = selectedLocationsState.filter(function (item) {
      return !item.permissions;
    }).map(function (item) {
      return item.location.id;
    }).join(',');
    if (!locationIds) {
      return Promise.resolve(null);
    }
    return new Promise(function (resolve) {
      (0,_services_universal_discovery_service__WEBPACK_IMPORTED_MODULE_7__.loadLocationsWithPermissions)(_objectSpread(_objectSpread({}, restInfo), {}, {
        locationIds: locationIds,
        signal: abortControllerRef.current.signal
      }), function (response) {
        return resolve(response);
      });
    });
  };
  var loadVersions = function loadVersions() {
    var signal = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : null;
    var locationsWithoutVersion = selectedLocationsState.filter(function (selectedItem) {
      return !selectedItem.location.ContentInfo.Content.CurrentVersion.Version;
    });
    if (!locationsWithoutVersion.length) {
      return Promise.resolve([]);
    }
    var contentIds = locationsWithoutVersion.map(function (item) {
      return item.location.ContentInfo.Content._id;
    }).join(',');
    return new Promise(function (resolve) {
      (0,_services_universal_discovery_service__WEBPACK_IMPORTED_MODULE_7__.loadContentInfo)(_objectSpread(_objectSpread({}, restInfo), {}, {
        noLanguageCode: true,
        useAlwaysAvailable: true,
        contentId: contentIds,
        signal: signal
      }), function (response) {
        return resolve(response);
      });
    });
  };
  var contentTypesMapGlobal = (0,react__WEBPACK_IMPORTED_MODULE_0__.useMemo)(function () {
    return Object.values(adminUiConfig.contentTypes).reduce(function (contentTypesMap, contentTypesGroup) {
      contentTypesGroup.forEach(function (contentType) {
        contentTypesMap[contentType.href] = contentType;
      });
      return contentTypesMap;
    }, {});
  }, [adminUiConfig.contentTypes]);
  var onConfirmCallback = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(function () {
    var selection = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : selectedLocationsState;
    loadVersions().then(function (locationsWithVersions) {
      var clonedSelectedLocation = (0,_common_helpers_deep_clone_helper__WEBPACK_IMPORTED_MODULE_3__["default"])(selection);
      if (Array.isArray(locationsWithVersions)) {
        locationsWithVersions.forEach(function (content) {
          var clonedLocation = clonedSelectedLocation.find(function (clonedItem) {
            return clonedItem.location.ContentInfo.Content._id === content._id;
          });
          if (clonedLocation) {
            clonedLocation.location.ContentInfo.Content.CurrentVersion.Version = content.CurrentVersion.Version;
          }
        });
      }
      var updatedLocations = clonedSelectedLocation.map(function (selectedItem) {
        var clonedLocation = (0,_common_helpers_deep_clone_helper__WEBPACK_IMPORTED_MODULE_3__["default"])(selectedItem.location);
        var contentType = clonedLocation.ContentInfo.Content.ContentType;
        clonedLocation.ContentInfo.Content.ContentTypeInfo = contentTypesInfoMap[contentType._href];
        return clonedLocation;
      });
      onConfirm(updatedLocations);
    });
  }, [selectedLocationsState, contentTypesInfoMap, onConfirm]);
  var onItemsConfirmCallback = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(function () {
    var selection = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : selectedItems;
    return onItemsConfirm(selection);
  }, [selectedItems, onItemsConfirm]);
  var makeSearch = function makeSearch(value) {
    if (currentActiveTab !== SEARCH_TAB_ID) {
      setActiveTab('search');
    }
    setSearchText(value);
  };
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(function () {
    var _adminUiConfig$univer;
    var addContentTypesInfo = function addContentTypesInfo(contentTypes) {
      setContentTypesInfoMap(function (prevState) {
        return _objectSpread(_objectSpread({}, prevState), contentTypes);
      });
    };
    var handleLoadContentTypes = function handleLoadContentTypes(response) {
      var contentTypesMap = response.ContentTypeInfoList.ContentType.reduce(function (contentTypesList, item) {
        contentTypesList[item._href] = item;
        return contentTypesList;
      }, {});
      addContentTypesInfo(contentTypesMap);
    };
    (_adminUiConfig$univer = adminUiConfig.universalDiscoveryWidget.contentTypesLoaders) === null || _adminUiConfig$univer === void 0 || _adminUiConfig$univer.forEach(function (contentTypesLoader) {
      return contentTypesLoader(addContentTypesInfo);
    });
    (0,_services_universal_discovery_service__WEBPACK_IMPORTED_MODULE_7__.loadContentTypes)(restInfo, handleLoadContentTypes);
    document.body.dispatchEvent(new CustomEvent('ibexa-udw-opened'));
    (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_tooltips_helper__WEBPACK_IMPORTED_MODULE_8__.parse)(document.querySelector('.c-udw-tab'));
    return function () {
      document.body.dispatchEvent(new CustomEvent('ibexa-udw-closed'));
      (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_tooltips_helper__WEBPACK_IMPORTED_MODULE_8__.hideAll)();
    };
  }, []);
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(function () {
    if (!selectedLocations.length) {
      return;
    }
    (0,_services_universal_discovery_service__WEBPACK_IMPORTED_MODULE_7__.findLocationsById)(_objectSpread(_objectSpread({}, restInfo), {}, {
      noLanguageCode: true,
      useAlwaysAvailable: true,
      id: selectedLocations.join(','),
      limit: selectedLocations.length
    }), function (locations) {
      var mappedLocation = selectedLocations.map(function (locationId) {
        var location = locations.find(function (_ref3) {
          var id = _ref3.id;
          return id === parseInt(locationId, 10);
        });
        return {
          location: location
        };
      });
      dispatchSelectedLocationsAction({
        type: 'REPLACE_SELECTED_LOCATIONS',
        locations: mappedLocation
      });
    });
  }, [selectedLocations]);
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(function () {
    var _abortControllerRef$c;
    (_abortControllerRef$c = abortControllerRef.current) === null || _abortControllerRef$c === void 0 || _abortControllerRef$c.abort();
    abortControllerRef.current = new AbortController();
    Promise.all([loadPermissions(), loadVersions(abortControllerRef.current.signal)]).then(function (response) {
      var _response = _slicedToArray(response, 2),
        locationsWithPermissions = _response[0],
        locationsWithVersions = _response[1];
      if (!(locationsWithPermissions !== null && locationsWithPermissions !== void 0 && locationsWithPermissions.LocationList.locations.length) && !locationsWithVersions.length) {
        return;
      }
      var clonedSelectedLocation = (0,_common_helpers_deep_clone_helper__WEBPACK_IMPORTED_MODULE_3__["default"])(selectedLocationsState);
      locationsWithPermissions.LocationList.locations.forEach(function (item) {
        var locationWithoutPermissions = clonedSelectedLocation.find(function (selectedItem) {
          return selectedItem.location.id === item.location.Location.id;
        });
        if (locationWithoutPermissions) {
          locationWithoutPermissions.permissions = item.permissions;
        }
      });
      locationsWithVersions.forEach(function (content) {
        var clonedLocation = clonedSelectedLocation.find(function (clonedItem) {
          return clonedItem.location.ContentInfo.Content._id === content._id;
        });
        if (clonedLocation) {
          clonedLocation.location.ContentInfo.Content.CurrentVersion.Version = content.CurrentVersion.Version;
        }
      });
      dispatchSelectedLocationsAction({
        type: 'REPLACE_SELECTED_LOCATIONS',
        locations: clonedSelectedLocation
      });
    });
    return function () {
      var _abortControllerRef$c2;
      (_abortControllerRef$c2 = abortControllerRef.current) === null || _abortControllerRef$c2 === void 0 || _abortControllerRef$c2.abort();
    };
  }, [selectedLocationsState]);
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(function () {
    document.body.classList.add(CLASS_SCROLL_DISABLED);
    return function () {
      document.body.classList.remove(CLASS_SCROLL_DISABLED);
    };
  });
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(function () {
    if (currentView === 'grid') {
      if (loadedLocationsMap[loadedLocationsMap.length - 1]) {
        loadedLocationsMap[loadedLocationsMap.length - 1].subitems = [];
      }
      dispatchLoadedLocationsAction({
        type: 'SET_LOCATIONS',
        data: loadedLocationsMap
      });
    } else if ((currentView === 'finder' || currentView === 'tree') && !!markedLocationId && markedLocationId !== loadedLocationsMap[loadedLocationsMap.length - 1].parentLocationId && loadedLocationsMap[loadedLocationsMap.length - 1].subitems.find(function (subitem) {
      return subitem.location.id === markedLocationId;
    })) {
      dispatchLoadedLocationsAction({
        type: 'UPDATE_LOCATIONS',
        data: {
          parentLocationId: markedLocationId,
          subitems: []
        }
      });
    }
  }, [currentView]);
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(function () {
    if (!startingLocationId || startingLocationId === _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_9__.SYSTEM_ROOT_LOCATION_ID || startingLocationId === rootLocationId) {
      return;
    }
    (0,_services_universal_discovery_service__WEBPACK_IMPORTED_MODULE_7__.loadAccordionData)(_objectSpread(_objectSpread({}, restInfo), {}, {
      parentLocationId: startingLocationId,
      sortClause: sorting,
      sortOrder: sortOrder,
      gridView: currentView === 'grid',
      rootLocationId: rootLocationId
    }), function (locationsMap) {
      dispatchLoadedLocationsAction({
        type: 'SET_LOCATIONS',
        data: locationsMap
      });
      setMarkedLocationId(startingLocationId);
      setIsFetchLocationHookBlocked(false);
    });
  }, [startingLocationId]);
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(function () {
    var locationsMap = loadedLocationsMap.map(function (loadedLocation) {
      loadedLocation.subitems = [];
      return loadedLocation;
    });
    dispatchLoadedLocationsAction({
      type: 'SET_LOCATIONS',
      data: locationsMap
    });
  }, [sorting, sortOrder]);
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(function () {
    if (currentView === 'grid') {
      setGridActiveLocationId(markedLocationId !== null && markedLocationId !== void 0 ? markedLocationId : defaultMarkedLocationId);
    }
  }, [currentView]);
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: className
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(UDWContext.Provider, {
    value: true
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(RestInfoContext.Provider, {
    value: restInfo
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(BlockFetchLocationHookContext.Provider, {
    value: [isFetchLocationHookBlocked, setIsFetchLocationHookBlocked]
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(AllowRedirectsContext.Provider, {
    value: allowRedirects
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(AllowConfirmationContext.Provider, {
    value: allowConfirmation
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(ContentTypesInfoMapContext.Provider, {
    value: contentTypesInfoMap
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(ContentTypesMapContext.Provider, {
    value: contentTypesMapGlobal
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(MultipleConfigContext.Provider, {
    value: [multiple, multipleItemsLimit]
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(ContainersOnlyContext.Provider, {
    value: containersOnly
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(AllowedContentTypesContext.Provider, {
    value: allowedContentTypes
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(SnackbarActionsContext.Provider, {
    value: snackbarEnabledActions
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(ActiveTabContext.Provider, {
    value: [currentActiveTab, setActiveTab, previousActiveTab, activeTab]
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(TabsContext.Provider, {
    value: tabs
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(TabsConfigContext.Provider, {
    value: tabsConfig
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(TitleContext.Provider, {
    value: title
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(CancelContext.Provider, {
    value: onCancel
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(ConfirmContext.Provider, {
    value: onConfirmCallback
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(ConfirmItemsContext.Provider, {
    value: onItemsConfirmCallback
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(SortingContext.Provider, {
    value: [sorting, setSorting]
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(SortOrderContext.Provider, {
    value: [sortOrder, setSortOrder]
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(CurrentViewContext.Provider, {
    value: [currentView, setCurrentView]
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(ViewContext.Provider, {
    value: {
      views: VIEWS
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(MarkedLocationIdContext.Provider, {
    value: [markedLocationId, setMarkedLocationId]
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(StartingLocationIdContext.Provider, {
    value: startingLocationId
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(GridActiveLocationIdContext.Provider, {
    value: [gridActiveLocationId, setGridActiveLocationId]
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(LoadedLocationsMapContext.Provider, {
    value: [loadedLocationsMap, dispatchLoadedLocationsAction]
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(RootLocationIdContext.Provider, {
    value: rootLocationId
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(SelectionConfigContext.Provider, {
    value: selectionConfigValue
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(SelectedItemsContext.Provider, {
    value: {
      selectedItems: selectedItems,
      dispatchSelectedItemsAction: dispatchSelectedItemsAction
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(SelectedLocationsContext.Provider, {
    value: [selectedLocationsState, dispatchSelectedLocationsAction]
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(CreateContentWidgetContext.Provider, {
    value: [createContentVisible, setCreateContentVisible]
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(SuggestionsStorageContext.Provider, {
    value: [suggestionsStorage, setSuggestionsStorage]
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(ContentOnTheFlyDataContext.Provider, {
    value: [contentOnTheFlyData, setContentOnTheFlyData]
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(ContentOnTheFlyConfigContext.Provider, {
    value: contentOnTheFly
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(EditOnTheFlyDataContext.Provider, {
    value: [editOnTheFlyData, setEditOnTheFlyData]
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(SearchTextContext.Provider, {
    value: [searchText, setSearchText, makeSearch]
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(DropdownPortalRefContext.Provider, {
    value: dropdownPortalRef
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(Tab, null)))))))))))))))))))))))))))))))))))))));
};
UniversalDiscoveryModule.propTypes = {
  onConfirm: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().func).isRequired,
  onItemsConfirm: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().func),
  onCancel: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().func),
  title: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string).isRequired,
  activeTab: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string),
  rootLocationId: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().number),
  startingLocationId: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().number),
  multiple: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().bool),
  multipleItemsLimit: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().number),
  containersOnly: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().bool),
  allowedContentTypes: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().array).isRequired,
  activeSortClause: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string),
  activeSortOrder: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string),
  activeView: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string),
  contentOnTheFly: prop_types__WEBPACK_IMPORTED_MODULE_1___default().shape({
    allowedLanguages: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().array).isRequired,
    allowedLocations: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().array).isRequired,
    preselectedLocation: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string).isRequired,
    preselectedContentType: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string).isRequired,
    hidden: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().bool).isRequired,
    autoConfirmAfterPublish: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().bool).isRequired
  }).isRequired,
  tabsConfig: prop_types__WEBPACK_IMPORTED_MODULE_1___default().objectOf(prop_types__WEBPACK_IMPORTED_MODULE_1___default().shape({
    itemsPerPage: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().number).isRequired,
    priority: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().number).isRequired,
    hidden: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().bool).isRequired
  })).isRequired,
  selectedLocations: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().array),
  initSelectedItems: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().array),
  isInitLocationsDeselectionBlocked: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().bool),
  deselectAlertTitle: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string),
  allowRedirects: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().bool).isRequired,
  allowConfirmation: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().bool).isRequired,
  restInfo: prop_types__WEBPACK_IMPORTED_MODULE_1___default().shape({
    token: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string),
    siteaccess: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string),
    accsessToken: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string),
    instanceUrl: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string)
  }),
  snackbarEnabledActions: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().array)
};
/* harmony default export */ __webpack_exports__["default"] = (UniversalDiscoveryModule);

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
/******/ var __webpack_exports__ = (__webpack_exec__("./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/config.loader.js"), __webpack_exec__("./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/universal.discovery.module.js"));
/******/ }
]);