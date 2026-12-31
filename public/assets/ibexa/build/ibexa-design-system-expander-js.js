"use strict";
(self["webpackChunk"] = self["webpackChunk"] || []).push([["ibexa-design-system-expander-js"],{

/***/ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/component.ts":
/*!*****************************************************************************************!*\
  !*** ./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/component.ts ***!
  \*****************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {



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

/***/ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/expander.ts":
/*!***************************************************************************************************!*\
  !*** ./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/expander.ts ***!
  \***************************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {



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
exports.Expander = void 0;
var component_1 = __webpack_require__(/*! ../component */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/component.ts");
/** A button that asks to open or close something. It shows the state, but leaves the decision to "expandHandler". */
var Expander = /*#__PURE__*/function (_component_1$Componen) {
  function Expander() {
    var _this;
    _classCallCheck(this, Expander);
    for (var _len = arguments.length, args = new Array(_len), _key = 0; _key < _len; _key++) {
      args[_key] = arguments[_key];
    }
    _this = _callSuper(this, Expander, [].concat(args));
    _defineProperty(_this, "expandHandler", null);
    return _this;
  }
  _inherits(Expander, _component_1$Componen);
  return _createClass(Expander, [{
    key: "isExpanded",
    value: function isExpanded() {
      return this.getContainer().classList.contains('ids-expander--is-expanded');
    }
  }, {
    key: "toggleIsExpanded",
    value: function toggleIsExpanded(isExpanded) {
      var container = this.getContainer();
      var labelElement = container.querySelector('.ids-btn__label');
      var _container$dataset = container.dataset,
        _container$dataset$co = _container$dataset.collapseLabel,
        collapseLabel = _container$dataset$co === void 0 ? '' : _container$dataset$co,
        _container$dataset$ex = _container$dataset.expandLabel,
        expandLabel = _container$dataset$ex === void 0 ? '' : _container$dataset$ex;
      var label = isExpanded ? collapseLabel : expandLabel;
      container.classList.toggle('ids-expander--is-expanded', isExpanded);
      container.setAttribute('aria-expanded', String(isExpanded));
      if (labelElement) {
        labelElement.textContent = label;
      } else if (label) {
        container.setAttribute('aria-label', label);
      }
    }
  }, {
    key: "start",
    value: function start() {
      var _this2 = this;
      this.listen(this.getContainer(), 'click', function () {
        var _this2$expandHandler;
        return (_this2$expandHandler = _this2.expandHandler) === null || _this2$expandHandler === void 0 ? void 0 : _this2$expandHandler.call(_this2, !_this2.isExpanded());
      });
    }
  }]);
}(component_1.Component);
exports.Expander = Expander;

/***/ }),

/***/ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/entries/expander.ts":
/*!************************************************************************************************!*\
  !*** ./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/entries/expander.ts ***!
  \************************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {



/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
Object.defineProperty(exports, "__esModule", ({
  value: true
}));
var expander_1 = __webpack_require__(/*! ../components/expander */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/expander.ts");
var page_1 = __webpack_require__(/*! ../helpers/page */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/helpers/page.ts");
(0, page_1.startPage)([{
  selector: '.ids-expander',
  componentClass: expander_1.Expander
}]);

/***/ }),

/***/ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/helpers/object.instances.ts":
/*!********************************************************************************************************!*\
  !*** ./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/helpers/object.instances.ts ***!
  \********************************************************************************************************/
/***/ (function(__unused_webpack_module, exports) {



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

/***/ }),

/***/ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/helpers/page.ts":
/*!********************************************************************************************!*\
  !*** ./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/helpers/page.ts ***!
  \********************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {



/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
function _toConsumableArray(r) { return _arrayWithoutHoles(r) || _iterableToArray(r) || _unsupportedIterableToArray(r) || _nonIterableSpread(); }
function _nonIterableSpread() { throw new TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _iterableToArray(r) { if ("undefined" != typeof Symbol && null != r[Symbol.iterator] || null != r["@@iterator"]) return Array.from(r); }
function _arrayWithoutHoles(r) { if (Array.isArray(r)) return _arrayLikeToArray(r); }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
Object.defineProperty(exports, "__esModule", ({
  value: true
}));
exports.startPage = exports.startComponents = void 0;
var component_1 = __webpack_require__(/*! ../component */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/component.ts");
var object_instances_1 = __webpack_require__(/*! ./object.instances */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/helpers/object.instances.ts");
var findElements = function findElements(parent, selector) {
  var elements = _toConsumableArray(parent.querySelectorAll(selector));
  return parent instanceof HTMLElement && parent.matches(selector) ? [parent].concat(_toConsumableArray(elements)) : elements;
};
/** Starts the components of all elements that have none. A broken element is logged and does not stop the others. */
var startComponents = function startComponents(components) {
  var parent = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : document;
  var filter = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : '*';
  components.forEach(function (_ref) {
    var selector = _ref.selector,
      componentClass = _ref.componentClass;
    findElements(parent, selector).forEach(function (element) {
      if (!element.matches(filter) || element.matches('[data-ids-custom-init]') || (0, object_instances_1.hasInstance)(element)) {
        return;
      }
      try {
        (0, component_1.ensureStarted)(componentClass, element);
      } catch (error) {
        console.error('A component could not be started.', element, error);
      }
    });
  });
};
exports.startComponents = startComponents;
/** Starts the components at once, and those further down as soon as the page is complete. */
var startPage = function startPage(components) {
  (0, exports.startComponents)(components);
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      return (0, exports.startComponents)(components);
    }, {
      once: true
    });
  }
};
exports.startPage = startPage;

/***/ })

},
/******/ function(__webpack_require__) { // webpackRuntimeModules
/******/ var __webpack_exec__ = function(moduleId) { return __webpack_require__(moduleId); }
/******/ var __webpack_exports__ = (__webpack_exec__("./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/entries/expander.ts"));
/******/ }
]);