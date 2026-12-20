"use strict";
(self["webpackChunk"] = self["webpackChunk"] || []).push([["ibexa-admin-ui-mfu-js"],{

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/Button/Button.js":
/*!******************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/Button/Button.js ***!
  \******************************************************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {



Object.defineProperty(exports, "__esModule", ({
  value: true
}));
exports.Button = void 0;
var _react = _interopRequireDefault(__webpack_require__(/*! react */ "react"));
var _Icon = __webpack_require__(/*! ../Icon */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/Icon/index.js");
var _idsCore = __webpack_require__(/*! @ids-core */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-core/dist/index.js");
var _Button = __webpack_require__(/*! ./Button.types */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/Button/Button.types.js");
var _excluded = ["onClick", "children", "ariaLabel", "disabled", "extraAria", "className", "icon", "iconUrl", "isFocusable", "ref", "size", "title", "type", "iconPosition"];
function _interopRequireDefault(e) {
  return e && e.__esModule ? e : {
    "default": e
  };
}
function _typeof(o) {
  "@babel/helpers - typeof";

  return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) {
    return typeof o;
  } : function (o) {
    return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o;
  }, _typeof(o);
}
function _extends() {
  return _extends = Object.assign ? Object.assign.bind() : function (n) {
    for (var e = 1; e < arguments.length; e++) {
      var t = arguments[e];
      for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]);
    }
    return n;
  }, _extends.apply(null, arguments);
}
function _objectWithoutProperties(e, t) {
  if (null == e) return {};
  var o,
    r,
    i = _objectWithoutPropertiesLoose(e, t);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    for (r = 0; r < n.length; r++) o = n[r], -1 === t.indexOf(o) && {}.propertyIsEnumerable.call(e, o) && (i[o] = e[o]);
  }
  return i;
}
function _objectWithoutPropertiesLoose(r, e) {
  if (null == r) return {};
  var t = {};
  for (var n in r) if ({}.hasOwnProperty.call(r, n)) {
    if (-1 !== e.indexOf(n)) continue;
    t[n] = r[n];
  }
  return t;
}
function _defineProperty(e, r, t) {
  return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, {
    value: t,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[r] = t, e;
}
function _toPropertyKey(t) {
  var i = _toPrimitive(t, "string");
  return "symbol" == _typeof(i) ? i : i + "";
}
function _toPrimitive(t, e) {
  if ("object" != _typeof(t) && "function" != typeof t || !t) return t;
  for (var i, o, r = _toPrimitive.call, n = "undefined" != typeof Symbol && null != (i = t[Symbol.toPrimitive]), f = n ? 1 : 2; f--;) if ((n || "function" == typeof (i = "string" === e == !f ? t.valueOf : t.toString)) && ("object" != _typeof(o = n ? r.call(i, t, e || "default") : r.call(i, t)) && "function" != typeof o || !o)) return o;
  throw new TypeError(n ? "@@toPrimitive must return a primitive value." : "Cannot convert object to primitive value");
}
var ICON_SIZE_MAPPING = _defineProperty(_defineProperty(_defineProperty({}, _Button.ButtonSize.Medium, _Icon.IconSize.Small), _Button.ButtonSize.Small, _Icon.IconSize.Small), _Button.ButtonSize.None, _Icon.IconSize.Small);
var Button = exports.Button = function Button(_ref) {
  var onClick = _ref.onClick,
    _ref$children = _ref.children,
    children = _ref$children === void 0 ? null : _ref$children,
    ariaLabel = _ref.ariaLabel,
    _ref$disabled = _ref.disabled,
    disabled = _ref$disabled === void 0 ? false : _ref$disabled,
    _ref$extraAria = _ref.extraAria,
    extraAria = _ref$extraAria === void 0 ? {} : _ref$extraAria,
    _ref$className = _ref.className,
    className = _ref$className === void 0 ? '' : _ref$className,
    icon = _ref.icon,
    iconUrl = _ref.iconUrl,
    _ref$isFocusable = _ref.isFocusable,
    isFocusable = _ref$isFocusable === void 0 ? true : _ref$isFocusable,
    _ref$ref = _ref.ref,
    ref = _ref$ref === void 0 ? null : _ref$ref,
    _ref$size = _ref.size,
    size = _ref$size === void 0 ? _Button.ButtonSize.Medium : _ref$size,
    _ref$title = _ref.title,
    title = _ref$title === void 0 ? '' : _ref$title,
    _ref$type = _ref.type,
    type = _ref$type === void 0 ? _Button.ButtonType.Primary : _ref$type,
    _ref$iconPosition = _ref.iconPosition,
    iconPosition = _ref$iconPosition === void 0 ? _Button.IconPosition.Start : _ref$iconPosition,
    nativeButtonProps = _objectWithoutProperties(_ref, _excluded);
  var hasIcon = !!icon || !!iconUrl;
  var iconOnly = hasIcon && !children;
  var componentClassName = (0, _idsCore.createCssClassNames)(_defineProperty(_defineProperty(_defineProperty(_defineProperty(_defineProperty({
    'ids-btn': true
  }, "ids-btn--".concat(type), true), "ids-btn--".concat(size), true), 'ids-btn--disabled', disabled), 'ids-btn--icon-only', iconOnly), className, !!className));
  var getBtnAriaLabel = function getBtnAriaLabel() {
    if (ariaLabel) {
      return ariaLabel;
    } else if (iconOnly) {
      if (iconUrl !== undefined) {
        return iconUrl;
      }
      return icon;
    }
    return typeof children === 'string' ? children : '';
  };
  var renderIcon = function renderIcon() {
    if (iconUrl) {
      var iconSize = ICON_SIZE_MAPPING[size];
      return /*#__PURE__*/_react["default"].createElement("div", {
        className: "ids-btn__icon"
      }, /*#__PURE__*/_react["default"].createElement(_Icon.Icon, {
        path: iconUrl,
        size: iconSize
      }));
    }
    if (icon) {
      var _iconSize = ICON_SIZE_MAPPING[size];
      return /*#__PURE__*/_react["default"].createElement("div", {
        className: "ids-btn__icon"
      }, /*#__PURE__*/_react["default"].createElement(_Icon.Icon, {
        name: icon,
        size: _iconSize
      }));
    }
    return null;
  };
  var renderLabel = function renderLabel() {
    if (!iconOnly) {
      return /*#__PURE__*/_react["default"].createElement("div", {
        className: "ids-btn__label"
      }, children);
    }
    return null;
  };
  var isIconEnd = iconPosition === _Button.IconPosition.End;
  return /*#__PURE__*/_react["default"].createElement("button", _extends({}, nativeButtonProps, {
    "aria-disabled": disabled,
    "aria-label": getBtnAriaLabel(),
    className: componentClassName,
    disabled: disabled,
    onClick: onClick,
    ref: ref,
    role: "button",
    tabIndex: isFocusable && !disabled ? 0 : -1,
    title: title,
    type: "button"
  }, extraAria), !isIconEnd && renderIcon(), renderLabel(), isIconEnd && renderIcon());
};

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/Button/Button.types.js":
/*!************************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/Button/Button.types.js ***!
  \************************************************************************************************************************************/
/***/ (function(__unused_webpack_module, exports) {



Object.defineProperty(exports, "__esModule", ({
  value: true
}));
exports.IconPosition = exports.ButtonType = exports.ButtonSize = void 0;
var ButtonSize = exports.ButtonSize = /*#__PURE__*/function (ButtonSize) {
  ButtonSize["Medium"] = "medium";
  ButtonSize["Small"] = "small";
  ButtonSize["None"] = "none";
  return ButtonSize;
}({});
var ButtonType = exports.ButtonType = /*#__PURE__*/function (ButtonType) {
  ButtonType["Primary"] = "primary";
  ButtonType["Secondary"] = "secondary";
  ButtonType["Tertiary"] = "tertiary";
  ButtonType["SecondaryAlt"] = "secondary-alt";
  ButtonType["TertiaryAlt"] = "tertiary-alt";
  return ButtonType;
}({});
var IconPosition = exports.IconPosition = /*#__PURE__*/function (IconPosition) {
  IconPosition["Start"] = "start";
  IconPosition["End"] = "end";
  return IconPosition;
}({});

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/Button/index.js":
/*!*****************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/Button/index.js ***!
  \*****************************************************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {



Object.defineProperty(exports, "__esModule", ({
  value: true
}));
var _Button = __webpack_require__(/*! ./Button */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/Button/Button.js");
Object.keys(_Button).forEach(function (key) {
  if (key === "default" || key === "__esModule") return;
  if (key in exports && exports[key] === _Button[key]) return;
  Object.defineProperty(exports, key, {
    enumerable: true,
    get: function get() {
      return _Button[key];
    }
  });
});
var _Button2 = __webpack_require__(/*! ./Button.types */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/Button/Button.types.js");
Object.keys(_Button2).forEach(function (key) {
  if (key === "default" || key === "__esModule") return;
  if (key in exports && exports[key] === _Button2[key]) return;
  Object.defineProperty(exports, key, {
    enumerable: true,
    get: function get() {
      return _Button2[key];
    }
  });
});

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/Icon/Icon.js":
/*!**************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/Icon/Icon.js ***!
  \**************************************************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {



Object.defineProperty(exports, "__esModule", ({
  value: true
}));
exports.Icon = void 0;
var _react = _interopRequireWildcard(__webpack_require__(/*! react */ "react"));
var _Assets = __webpack_require__(/*! ../../context/Assets */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/context/Assets/index.js");
var _idsCore = __webpack_require__(/*! @ids-core */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-core/dist/index.js");
var _Icon = __webpack_require__(/*! ./Icon.types */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/Icon/Icon.types.js");
var cache;
function _interopRequireWildcard(e, t) {
  if (!t && e && e.__esModule) return e;
  var r,
    c,
    a = Object.defineProperty,
    n = {
      __proto__: null,
      "default": e
    };
  if (Object(e) !== e) return n;
  if (cache || "function" != typeof WeakMap || (cache = new WeakMap()), cache) {
    if (cache.has(e)) return cache.get(e);
    cache.set(e, n);
  }
  for (c in e) "default" !== c && {}.hasOwnProperty.call(e, c) && ((r = a && Object.getOwnPropertyDescriptor(e, c)) && (r.get || r.set) ? a(n, c, r) : n[c] = e[c]);
  return n;
}
function _typeof(o) {
  "@babel/helpers - typeof";

  return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) {
    return typeof o;
  } : function (o) {
    return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o;
  }, _typeof(o);
}
function _defineProperty(e, r, t) {
  return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, {
    value: t,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[r] = t, e;
}
function _toPropertyKey(t) {
  var i = _toPrimitive(t, "string");
  return "symbol" == _typeof(i) ? i : i + "";
}
function _toPrimitive(t, e) {
  if ("object" != _typeof(t) && "function" != typeof t || !t) return t;
  for (var i, o, r = _toPrimitive.call, n = "undefined" != typeof Symbol && null != (i = t[Symbol.toPrimitive]), f = n ? 1 : 2; f--;) if ((n || "function" == typeof (i = "string" === e == !f ? t.valueOf : t.toString)) && ("object" != _typeof(o = n ? r.call(i, t, e || "default") : r.call(i, t)) && "function" != typeof o || !o)) return o;
  throw new TypeError(n ? "@@toPrimitive must return a primitive value." : "Cannot convert object to primitive value");
}
var Icon = exports.Icon = function Icon(_ref) {
  var path = _ref.path,
    _ref$className = _ref.className,
    className = _ref$className === void 0 ? '' : _ref$className,
    _ref$name = _ref.name,
    name = _ref$name === void 0 ? '' : _ref$name,
    _ref$size = _ref.size,
    size = _ref$size === void 0 ? _Icon.IconSize.Small : _ref$size;
  var _useContext = (0, _react.useContext)(_Assets.AssetsContext),
    getIconPath = _useContext.getIconPath;
  var iconPath = path !== null && path !== void 0 ? path : getIconPath(name);
  var componentClassName = (0, _idsCore.createCssClassNames)(_defineProperty(_defineProperty({
    'ids-icon': true
  }, "ids-icon--".concat(size), true), className, !!className));
  return /*#__PURE__*/_react["default"].createElement("svg", {
    "aria-label": name,
    className: componentClassName,
    role: "img"
  }, /*#__PURE__*/_react["default"].createElement("use", {
    xlinkHref: iconPath
  }));
};

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/Icon/Icon.types.js":
/*!********************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/Icon/Icon.types.js ***!
  \********************************************************************************************************************************/
/***/ (function(__unused_webpack_module, exports) {



Object.defineProperty(exports, "__esModule", ({
  value: true
}));
exports.IconSize = void 0;
var IconSize = exports.IconSize = /*#__PURE__*/function (IconSize) {
  IconSize["Tiny"] = "tiny";
  IconSize["TinySmall"] = "tiny-small";
  IconSize["Small"] = "small";
  IconSize["SmallMedium"] = "small-medium";
  IconSize["Medium"] = "medium";
  IconSize["MediumLarge"] = "medium-large";
  IconSize["Large"] = "large";
  IconSize["LargeHuge"] = "large-huge";
  IconSize["Huge"] = "huge";
  return IconSize;
}({});

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/Icon/index.js":
/*!***************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/Icon/index.js ***!
  \***************************************************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {



Object.defineProperty(exports, "__esModule", ({
  value: true
}));
var _Icon = __webpack_require__(/*! ./Icon */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/Icon/Icon.js");
Object.keys(_Icon).forEach(function (key) {
  if (key === "default" || key === "__esModule") return;
  if (key in exports && exports[key] === _Icon[key]) return;
  Object.defineProperty(exports, key, {
    enumerable: true,
    get: function get() {
      return _Icon[key];
    }
  });
});
var _Icon2 = __webpack_require__(/*! ./Icon.types */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/Icon/Icon.types.js");
Object.keys(_Icon2).forEach(function (key) {
  if (key === "default" || key === "__esModule") return;
  if (key in exports && exports[key] === _Icon2[key]) return;
  Object.defineProperty(exports, key, {
    enumerable: true,
    get: function get() {
      return _Icon2[key];
    }
  });
});

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/context/Assets/Assets.js":
/*!***************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/context/Assets/Assets.js ***!
  \***************************************************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {



Object.defineProperty(exports, "__esModule", ({
  value: true
}));
exports.AssetsProvider = exports.AssetsContext = void 0;
var _react = _interopRequireWildcard(__webpack_require__(/*! react */ "react"));
var cache;
function _interopRequireWildcard(e, t) {
  if (!t && e && e.__esModule) return e;
  var r,
    c,
    a = Object.defineProperty,
    n = {
      __proto__: null,
      "default": e
    };
  if (Object(e) !== e) return n;
  if (cache || "function" != typeof WeakMap || (cache = new WeakMap()), cache) {
    if (cache.has(e)) return cache.get(e);
    cache.set(e, n);
  }
  for (c in e) "default" !== c && {}.hasOwnProperty.call(e, c) && ((r = a && Object.getOwnPropertyDescriptor(e, c)) && (r.get || r.set) ? a(n, c, r) : n[c] = e[c]);
  return n;
}
var AssetsContext = exports.AssetsContext = /*#__PURE__*/(0, _react.createContext)({
  getIconPath: function getIconPath() {
    return '';
  }
});
var AssetsProvider = exports.AssetsProvider = function AssetsProvider(_ref) {
  var children = _ref.children,
    value = _ref.value;
  return /*#__PURE__*/_react["default"].createElement(AssetsContext.Provider, {
    value: value
  }, children);
};

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/context/Assets/Assets.types.js":
/*!*********************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/context/Assets/Assets.types.js ***!
  \*********************************************************************************************************************************/
/***/ (function(__unused_webpack_module, exports) {



Object.defineProperty(exports, "__esModule", ({
  value: true
}));

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/context/Assets/index.js":
/*!**************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/context/Assets/index.js ***!
  \**************************************************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {



Object.defineProperty(exports, "__esModule", ({
  value: true
}));
var _Assets = __webpack_require__(/*! ./Assets */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/context/Assets/Assets.js");
Object.keys(_Assets).forEach(function (key) {
  if (key === "default" || key === "__esModule") return;
  if (key in exports && exports[key] === _Assets[key]) return;
  Object.defineProperty(exports, key, {
    enumerable: true,
    get: function get() {
      return _Assets[key];
    }
  });
});
var _Assets2 = __webpack_require__(/*! ./Assets.types */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/context/Assets/Assets.types.js");
Object.keys(_Assets2).forEach(function (key) {
  if (key === "default" || key === "__esModule") return;
  if (key in exports && exports[key] === _Assets2[key]) return;
  Object.defineProperty(exports, key, {
    enumerable: true,
    get: function get() {
      return _Assets2[key];
    }
  });
});

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/context/Translator/Translator.js":
/*!***********************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/context/Translator/Translator.js ***!
  \***********************************************************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {



Object.defineProperty(exports, "__esModule", ({
  value: true
}));
exports.TranslatorProvider = exports.TranslatorContext = void 0;
var _react = _interopRequireWildcard(__webpack_require__(/*! react */ "react"));
var cache;
function _interopRequireWildcard(e, t) {
  if (!t && e && e.__esModule) return e;
  var r,
    c,
    a = Object.defineProperty,
    n = {
      __proto__: null,
      "default": e
    };
  if (Object(e) !== e) return n;
  if (cache || "function" != typeof WeakMap || (cache = new WeakMap()), cache) {
    if (cache.has(e)) return cache.get(e);
    cache.set(e, n);
  }
  for (c in e) "default" !== c && {}.hasOwnProperty.call(e, c) && ((r = a && Object.getOwnPropertyDescriptor(e, c)) && (r.get || r.set) ? a(n, c, r) : n[c] = e[c]);
  return n;
}
var TranslatorContext = exports.TranslatorContext = /*#__PURE__*/(0, _react.createContext)({
  trans: function trans() {
    return '';
  }
});
var TranslatorProvider = exports.TranslatorProvider = function TranslatorProvider(_ref) {
  var children = _ref.children,
    value = _ref.value;
  return /*#__PURE__*/_react["default"].createElement(TranslatorContext.Provider, {
    value: value
  }, children);
};

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/context/Translator/Translator.types.js":
/*!*****************************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/context/Translator/Translator.types.js ***!
  \*****************************************************************************************************************************************/
/***/ (function(__unused_webpack_module, exports) {



Object.defineProperty(exports, "__esModule", ({
  value: true
}));

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/context/Translator/index.js":
/*!******************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/context/Translator/index.js ***!
  \******************************************************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {



Object.defineProperty(exports, "__esModule", ({
  value: true
}));
var _Translator = __webpack_require__(/*! ./Translator */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/context/Translator/Translator.js");
Object.keys(_Translator).forEach(function (key) {
  if (key === "default" || key === "__esModule") return;
  if (key in exports && exports[key] === _Translator[key]) return;
  Object.defineProperty(exports, key, {
    enumerable: true,
    get: function get() {
      return _Translator[key];
    }
  });
});
var _Translator2 = __webpack_require__(/*! ./Translator.types */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/context/Translator/Translator.types.js");
Object.keys(_Translator2).forEach(function (key) {
  if (key === "default" || key === "__esModule") return;
  if (key in exports && exports[key] === _Translator2[key]) return;
  Object.defineProperty(exports, key, {
    enumerable: true,
    get: function get() {
      return _Translator2[key];
    }
  });
});

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/context/index.js":
/*!*******************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/context/index.js ***!
  \*******************************************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {



Object.defineProperty(exports, "__esModule", ({
  value: true
}));
var _Assets = __webpack_require__(/*! ./Assets */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/context/Assets/index.js");
Object.keys(_Assets).forEach(function (key) {
  if (key === "default" || key === "__esModule") return;
  if (key in exports && exports[key] === _Assets[key]) return;
  Object.defineProperty(exports, key, {
    enumerable: true,
    get: function get() {
      return _Assets[key];
    }
  });
});
var _Translator = __webpack_require__(/*! ./Translator */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/context/Translator/index.js");
Object.keys(_Translator).forEach(function (key) {
  if (key === "default" || key === "__esModule") return;
  if (key in exports && exports[key] === _Translator[key]) return;
  Object.defineProperty(exports, key, {
    enumerable: true,
    get: function get() {
      return _Translator[key];
    }
  });
});

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-core/dist/helpers/cssClassNames.js":
/*!*********************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-core/dist/helpers/cssClassNames.js ***!
  \*********************************************************************************************************************/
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

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-core/dist/helpers/index.js":
/*!*************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-core/dist/helpers/index.js ***!
  \*************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   createCssClassNames: function() { return /* reexport safe */ _cssClassNames__WEBPACK_IMPORTED_MODULE_0__.createCssClassNames; }
/* harmony export */ });
/* harmony import */ var _cssClassNames__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./cssClassNames */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-core/dist/helpers/cssClassNames.js");


/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-core/dist/index.js":
/*!*****************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-core/dist/index.js ***!
  \*****************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   BaseValidator: function() { return /* reexport safe */ _validators__WEBPACK_IMPORTED_MODULE_1__.BaseValidator; },
/* harmony export */   IsEmptyStringValidator: function() { return /* reexport safe */ _validators__WEBPACK_IMPORTED_MODULE_1__.IsEmptyStringValidator; },
/* harmony export */   createCssClassNames: function() { return /* reexport safe */ _helpers__WEBPACK_IMPORTED_MODULE_0__.createCssClassNames; }
/* harmony export */ });
/* harmony import */ var _helpers__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./helpers */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-core/dist/helpers/index.js");
/* harmony import */ var _validators__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./validators */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-core/dist/validators/index.js");



/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-core/dist/validators/BaseValidator.js":
/*!************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-core/dist/validators/BaseValidator.js ***!
  \************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   BaseValidator: function() { return /* binding */ BaseValidator; }
/* harmony export */ });
function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function _defineProperties(e, r) { for (var t = 0; t < r.length; t++) { var o = r[t]; o.enumerable = o.enumerable || !1, o.configurable = !0, "value" in o && (o.writable = !0), Object.defineProperty(e, _toPropertyKey(o.key), o); } }
function _createClass(e, r, t) { return r && _defineProperties(e.prototype, r), t && _defineProperties(e, t), Object.defineProperty(e, "prototype", { writable: !1 }), e; }
function _classCallCheck(a, n) { if (!(a instanceof n)) throw new TypeError("Cannot call a class as a function"); }
function _defineProperty(e, r, t) { return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, { value: t, enumerable: !0, configurable: !0, writable: !0 }) : e[r] = t, e; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == _typeof(i) ? i : i + ""; }
function _toPrimitive(t, r) { if ("object" != _typeof(t) || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r || "default"); if ("object" != _typeof(i)) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }
var BaseValidator = /*#__PURE__*/_createClass(function BaseValidator(translator) {
  _classCallCheck(this, BaseValidator);
  _defineProperty(this, "_translator", void 0);
  this._translator = translator;
});

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-core/dist/validators/IsEmptyStringValidator.js":
/*!*********************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-core/dist/validators/IsEmptyStringValidator.js ***!
  \*********************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   IsEmptyStringValidator: function() { return /* binding */ IsEmptyStringValidator; }
/* harmony export */ });
/* harmony import */ var _BaseValidator__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./BaseValidator */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-core/dist/validators/BaseValidator.js");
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
;
var IsEmptyStringValidator = /*#__PURE__*/function (_BaseValidator) {
  function IsEmptyStringValidator() {
    _classCallCheck(this, IsEmptyStringValidator);
    return _callSuper(this, IsEmptyStringValidator, arguments);
  }
  _inherits(IsEmptyStringValidator, _BaseValidator);
  return _createClass(IsEmptyStringValidator, [{
    key: "getErrorMessage",
    value: function getErrorMessage() {
      var Translator = this._translator;
      return Translator.trans(/*@Desc("This field cannot be empty.")*/'ibexa.validators.is_empty_string');
    }
  }, {
    key: "validate",
    value: function validate(value) {
      return value.trim() !== '';
    }
  }]);
}(_BaseValidator__WEBPACK_IMPORTED_MODULE_0__.BaseValidator);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-core/dist/validators/index.js":
/*!****************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-core/dist/validators/index.js ***!
  \****************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   BaseValidator: function() { return /* reexport safe */ _BaseValidator__WEBPACK_IMPORTED_MODULE_0__.BaseValidator; },
/* harmony export */   IsEmptyStringValidator: function() { return /* reexport safe */ _IsEmptyStringValidator__WEBPACK_IMPORTED_MODULE_1__.IsEmptyStringValidator; }
/* harmony export */ });
/* harmony import */ var _BaseValidator__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./BaseValidator */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-core/dist/validators/BaseValidator.js");
/* harmony import */ var _IsEmptyStringValidator__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./IsEmptyStringValidator */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-core/dist/validators/IsEmptyStringValidator.js");



/***/ }),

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
;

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

var getIconPath = function getIconPath(iconName, iconSet) {
  var useLegacyNames = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : true;
  var adminUiConfig = (0,_context_helper__WEBPACK_IMPORTED_MODULE_0__.getAdminUiConfig)();
  var _adminUiConfig$iconPa = adminUiConfig.iconPaths,
    defaultIconSet = _adminUiConfig$iconPa.defaultIconSet,
    iconSets = _adminUiConfig$iconPa.iconSets,
    iconAliases = _adminUiConfig$iconPa.iconAliases;
  var path = useLegacyNames ? iconAliases[iconName] || iconName : iconName;
  if (!iconSet) {
    iconSet = defaultIconSet;
  }
  var iconSetPath = iconSets[iconSet];
  return "".concat(iconSetPath, "#").concat(path);
};


/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/request.helper.js":
/*!****************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/request.helper.js ***!
  \****************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   getDetailedErrorMessage: function() { return /* binding */ getDetailedErrorMessage; },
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
;
var defaultGetErrorMessage = function defaultGetErrorMessage() {
  var _error$errorMessage;
  var error = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : {};
  return (_error$errorMessage = error.errorMessage) !== null && _error$errorMessage !== void 0 ? _error$errorMessage : error.detail;
};
var getDetailedErrorMessage = function getDetailedErrorMessage() {
  var error = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : {};
  return error.errorDescription || error.errorMessage || error.detail;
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
;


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
      var tooltipInstance = bootstrap.Tooltip.getInstance(tooltipNode);
      tooltipInstance === null || tooltipInstance === void 0 || tooltipInstance.hide();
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

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/design-system/design.system.provider.js":
/*!****************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/design-system/design.system.provider.js ***!
  \****************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! prop-types */ "prop-types");
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(prop_types__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _ids_components_context__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @ids-components/context */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/context/index.js");
/* harmony import */ var _ids_components_context__WEBPACK_IMPORTED_MODULE_2___default = /*#__PURE__*/__webpack_require__.n(_ids_components_context__WEBPACK_IMPORTED_MODULE_2__);
/* harmony import */ var _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! @ibexa-admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper.js");
/* harmony import */ var _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_icon_helper__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! @ibexa-admin-ui/src/bundle/Resources/public/js/scripts/helpers/icon.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/icon.helper.js");





var DesignSystemProvider = function DesignSystemProvider(_ref) {
  var children = _ref.children;
  var Translator = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_3__.getTranslator)();
  var assetsContextValue = (0,react__WEBPACK_IMPORTED_MODULE_0__.useMemo)(function () {
    return {
      getIconPath: function getIconPath(iconName, iconSet) {
        return (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_icon_helper__WEBPACK_IMPORTED_MODULE_4__.getIconPath)(iconName, iconSet, false);
      }
    };
  }, []);
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_ids_components_context__WEBPACK_IMPORTED_MODULE_2__.AssetsProvider, {
    value: assetsContextValue
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_ids_components_context__WEBPACK_IMPORTED_MODULE_2__.TranslatorProvider, {
    value: Translator
  }, children));
};
DesignSystemProvider.propTypes = {
  children: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().node).isRequired
};
/* harmony default export */ __webpack_exports__["default"] = (DesignSystemProvider);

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

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/helpers/text.helper.js":
/*!***********************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/helpers/text.helper.js ***!
  \***********************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   fileSizeToString: function() { return /* binding */ fileSizeToString; }
/* harmony export */ });
var fileSizeToString = function fileSizeToString(filesize) {
  var units = ['bytes', 'KB', 'MB', 'GB'];
  var kilobyte = 1024;
  var size = parseInt(filesize, 10) || 0;
  var unitIndex = 0;
  while (size >= kilobyte) {
    size = size / kilobyte;
    unitIndex++;
  }
  var decimalUnits = unitIndex < 1 ? 0 : 1;
  return "".concat(size.toFixed(size >= 10 || decimalUnits), " ").concat(units[unitIndex]);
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
;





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
;















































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

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/tooltip-popup/tooltip.popup.component.js":
/*!*****************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/tooltip-popup/tooltip.popup.component.js ***!
  \*****************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! prop-types */ "prop-types");
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(prop_types__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _helpers_css_class_names__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../helpers/css.class.names */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/helpers/css.class.names.js");
/* harmony import */ var _ids_components_components_Button__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! @ids-components/components/Button */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/Button/index.js");
/* harmony import */ var _ids_components_components_Button__WEBPACK_IMPORTED_MODULE_3___default = /*#__PURE__*/__webpack_require__.n(_ids_components_components_Button__WEBPACK_IMPORTED_MODULE_3__);
function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function _defineProperty(e, r, t) { return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, { value: t, enumerable: !0, configurable: !0, writable: !0 }) : e[r] = t, e; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == _typeof(i) ? i : i + ""; }
function _toPrimitive(t, r) { if ("object" != _typeof(t) || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r || "default"); if ("object" != _typeof(i)) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }
;



var TooltipPopupComponent = function TooltipPopupComponent(_ref) {
  var title = _ref.title,
    _ref$subtitle = _ref.subtitle,
    subtitle = _ref$subtitle === void 0 ? '' : _ref$subtitle,
    children = _ref.children,
    _ref$onConfirm = _ref.onConfirm,
    onConfirm = _ref$onConfirm === void 0 ? function () {} : _ref$onConfirm,
    _ref$confirmBtnAttrs = _ref.confirmBtnAttrs,
    confirmBtnAttrs = _ref$confirmBtnAttrs === void 0 ? {} : _ref$confirmBtnAttrs,
    _ref$confirmLabel = _ref.confirmLabel,
    confirmLabel = _ref$confirmLabel === void 0 ? '' : _ref$confirmLabel,
    _ref$onClose = _ref.onClose,
    onClose = _ref$onClose === void 0 ? function () {} : _ref$onClose,
    _ref$closeBtnAttrs = _ref.closeBtnAttrs,
    closeBtnAttrs = _ref$closeBtnAttrs === void 0 ? {} : _ref$closeBtnAttrs,
    _ref$closeLabel = _ref.closeLabel,
    closeLabel = _ref$closeLabel === void 0 ? '' : _ref$closeLabel,
    visible = _ref.visible,
    _ref$extraClasses = _ref.extraClasses,
    extraClasses = _ref$extraClasses === void 0 ? '' : _ref$extraClasses;
  var contentRef = (0,react__WEBPACK_IMPORTED_MODULE_0__.useRef)();
  var className = (0,_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_2__.createCssClassNames)(_defineProperty({
    'c-tooltip-popup': true
  }, extraClasses, true));
  var attrs = {
    className: className,
    hidden: !visible
  };
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", attrs, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "c-tooltip-popup__header"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("h1", {
    className: "c-tooltip-popup__title"
  }, title), subtitle && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "c-tooltip-popup__subtitle"
  }, subtitle)), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "c-tooltip-popup__content",
    ref: contentRef
  }, children), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "c-tooltip-popup__footer"
  }, confirmLabel && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_ids_components_components_Button__WEBPACK_IMPORTED_MODULE_3__.Button, {
    type: _ids_components_components_Button__WEBPACK_IMPORTED_MODULE_3__.ButtonType.Primary,
    onClick: onConfirm,
    extraAria: confirmBtnAttrs
  }, confirmLabel), closeLabel && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_ids_components_components_Button__WEBPACK_IMPORTED_MODULE_3__.Button, {
    type: _ids_components_components_Button__WEBPACK_IMPORTED_MODULE_3__.ButtonType.TertiaryAlt,
    onClick: onClose,
    extraAria: closeBtnAttrs
  }, closeLabel)));
};
TooltipPopupComponent.propTypes = {
  title: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string).isRequired,
  children: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().node).isRequired,
  visible: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().bool).isRequired,
  subtitle: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string),
  onClose: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().func),
  onConfirm: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().func),
  confirmLabel: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string),
  closeLabel: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string),
  confirmBtnAttrs: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().object),
  closeBtnAttrs: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().object),
  extraClasses: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string)
};
/* harmony default export */ __webpack_exports__["default"] = (TooltipPopupComponent);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/multi-file-upload/components/drop-area/drop.area.component.js":
/*!*******************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/multi-file-upload/components/drop-area/drop.area.component.js ***!
  \*******************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": function() { return /* binding */ DropAreaComponent; }
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! prop-types */ "prop-types");
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(prop_types__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @ibexa-admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper.js");
/* harmony import */ var _common_helpers_text_helper__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../../../common/helpers/text.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/helpers/text.helper.js");
/* harmony import */ var _common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ../../../common/helpers/css.class.names */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/helpers/css.class.names.js");
/* harmony import */ var _common_icon_icon__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ../../../common/icon/icon */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/icon/icon.js");
/* harmony import */ var _ids_components_components_Button__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! @ids-components/components/Button */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/Button/index.js");
/* harmony import */ var _ids_components_components_Button__WEBPACK_IMPORTED_MODULE_6___default = /*#__PURE__*/__webpack_require__.n(_ids_components_components_Button__WEBPACK_IMPORTED_MODULE_6__);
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
;






var DropAreaComponent = /*#__PURE__*/function (_Component) {
  function DropAreaComponent(props) {
    var _this;
    _classCallCheck(this, DropAreaComponent);
    _this = _callSuper(this, DropAreaComponent, [props]);
    _this._refFileInput = null;
    _this._refForm = /*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.createRef)();
    _this.hasMultiMsgForFileSizes = _this.props.maxFileSizes.length > 1;
    _this.state = {
      filesSizeExpanded: false
    };
    _this.openFileSelector = _this.openFileSelector.bind(_this);
    _this.handleUpload = _this.handleUpload.bind(_this);
    _this.renderMaxFileMsgsToggler = _this.renderMaxFileMsgsToggler.bind(_this);
    _this.renderMaxFileSizeItems = _this.renderMaxFileSizeItems.bind(_this);
    return _this;
  }

  /**
   * Opens a browser native file selector
   *
   * @method openFileSelector
   * @param {Event} event
   * @memberof DropAreaComponent
   */
  _inherits(DropAreaComponent, _Component);
  return _createClass(DropAreaComponent, [{
    key: "openFileSelector",
    value: function openFileSelector(event) {
      event.preventDefault();
      this._refFileInput.click();
    }

    /**
     * Handles file upload
     *
     * @method handleUpload
     * @param {Event} event
     * @memberof DropAreaComponent
     */
  }, {
    key: "handleUpload",
    value: function handleUpload(event) {
      this.props.preventDefaultAction(event);
      this.props.addItemsToUpload(this.props.processUploadedFiles(event));
      event.currentTarget.value = null;
    }
  }, {
    key: "renderMaxFileMsgsToggler",
    value: function renderMaxFileMsgsToggler() {
      var _this2 = this;
      var Translator = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_2__.getTranslator)();
      if (!this.hasMultiMsgForFileSizes) {
        return null;
      }
      return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("li", {
        className: "c-drop-area__max-file-size-item"
      }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_common_icon_icon__WEBPACK_IMPORTED_MODULE_5__["default"], {
        name: "help",
        extraClasses: "c-drop-area__max-file-size-icon ibexa-icon--small-medium"
      }), Translator.trans(/* @Desc("Max. file size") */'max_file_size.message.general', {}, 'ibexa_multi_file_upload'), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("button", {
        type: "button",
        className: "c-drop-area__max-file-size-toggle-btn",
        onClick: function onClick() {
          return _this2.setState(function (prevState) {
            return {
              filesSizeExpanded: !prevState.filesSizeExpanded
            };
          });
        }
      }));
    }
  }, {
    key: "renderMaxFileSizeItems",
    value: function renderMaxFileSizeItems() {
      var _this3 = this;
      var Translator = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_2__.getTranslator)();
      return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement((react__WEBPACK_IMPORTED_MODULE_0___default().Fragment), null, this.props.maxFileSizes.map(function (contentType) {
        var itemKey = contentType.name.replace(/\s/g, '-');
        return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("li", {
          key: itemKey,
          className: "c-drop-area__max-file-size-item"
        }, !_this3.hasMultiMsgForFileSizes && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_common_icon_icon__WEBPACK_IMPORTED_MODULE_5__["default"], {
          name: "help",
          extraClasses: "c-drop-area__max-file-size-icon ibexa-icon--small-medium"
        }), Translator.trans(/* @Desc("%contentTypeName% max file size: %maxFileSize%") */'max_file_size.message', {
          contentTypeName: contentType.name,
          maxFileSize: (0,_common_helpers_text_helper__WEBPACK_IMPORTED_MODULE_3__.fileSizeToString)(contentType.maxFileSize)
        }, 'ibexa_multi_file_upload'));
      }));
    }
  }, {
    key: "componentDidMount",
    value: function componentDidMount() {
      window.addEventListener('drop', this.props.preventDefaultAction, false);
      window.addEventListener('dragover', this.props.preventDefaultAction, false);
      this._refForm.current.addEventListener('drop', this.handleUpload, false);
    }
  }, {
    key: "componentWillUnmount",
    value: function componentWillUnmount() {
      window.removeEventListener('drop', this.props.preventDefaultAction, false);
      window.removeEventListener('dragover', this.props.preventDefaultAction, false);
    }
  }, {
    key: "render",
    value: function render() {
      var _this4 = this;
      var Translator = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_2__.getTranslator)();
      var dropActionMessage = Translator.trans(/* @Desc("Drag and drop file") */'drop_action.message', {}, 'ibexa_multi_file_upload');
      var separatorMessage = Translator.trans(/* @Desc("or") */'drop_action.separator', {}, 'ibexa_multi_file_upload');
      var uploadBtnLabel = Translator.trans(/* @Desc("Upload file") */'upload_btn.label', {}, 'ibexa_multi_file_upload');
      var maxFilesSizeListClassNames = (0,_common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_4__.createCssClassNames)({
        'c-drop-area__max-files-size': true,
        'c-drop-area__max-files-size--expanded': this.state.filesSizeExpanded
      });
      return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("form", {
        className: "c-drop-area",
        onDrop: this.handleUpload,
        ref: this._refForm
      }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
        className: "c-drop-area__message c-drop-area__message--main"
      }, dropActionMessage), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
        className: "c-drop-area__message c-drop-area__message--separator"
      }, separatorMessage), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_ids_components_components_Button__WEBPACK_IMPORTED_MODULE_6__.Button, {
        type: _ids_components_components_Button__WEBPACK_IMPORTED_MODULE_6__.ButtonType.Secondary,
        onClick: this.openFileSelector,
        className: "c-drop-area__btn-select",
        extraAria: {
          tabIndex: -1
        }
      }, uploadBtnLabel), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
        className: "c-drop-area__message c-drop-area__message--filesize"
      }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("ul", {
        className: maxFilesSizeListClassNames
      }, this.renderMaxFileMsgsToggler(), this.renderMaxFileSizeItems())), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("input", {
        className: "c-drop-area__input--hidden",
        ref: function ref(_ref) {
          return _this4._refFileInput = _ref;
        },
        id: "mfu-files",
        type: "file",
        name: "files[]",
        hidden: true,
        multiple: true,
        onChange: this.handleUpload
      }));
    }
  }]);
}(react__WEBPACK_IMPORTED_MODULE_0__.Component);

DropAreaComponent.propTypes = {
  maxFileSizes: prop_types__WEBPACK_IMPORTED_MODULE_1___default().arrayOf((prop_types__WEBPACK_IMPORTED_MODULE_1___default().object)).isRequired,
  processUploadedFiles: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().func).isRequired,
  preventDefaultAction: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().func).isRequired,
  addItemsToUpload: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().func).isRequired
};

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/multi-file-upload/components/progress-bar/progress.bar.component.js":
/*!*************************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/multi-file-upload/components/progress-bar/progress.bar.component.js ***!
  \*************************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! prop-types */ "prop-types");
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(prop_types__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @ibexa-admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper.js");



var ProgressBarComponent = function ProgressBarComponent(props) {
  var Translator = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_2__.getTranslator)();
  var message = Translator.trans(/* @Desc("Uploading...") */'upload.progress_bar.uploading', {}, 'ibexa_multi_file_upload');
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "c-progress-bar"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "c-progress-bar__value",
    style: {
      '--progress': "".concat(props.progress, "%")
    }
  }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "c-progress-bar__label"
  }, props.progress, "%", message));
};
ProgressBarComponent.propTypes = {
  progress: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().number).isRequired
};
/* harmony default export */ __webpack_exports__["default"] = (ProgressBarComponent);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/multi-file-upload/components/upload-list/upload.item.component.js":
/*!***********************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/multi-file-upload/components/upload-list/upload.item.component.js ***!
  \***********************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": function() { return /* binding */ UploadItemComponent; }
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! prop-types */ "prop-types");
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(prop_types__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_content_type_helper__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @ibexa-admin-ui/src/bundle/Resources/public/js/scripts/helpers/content.type.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/content.type.helper.js");
/* harmony import */ var _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! @ibexa-admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper.js");
/* harmony import */ var _ids_components_components_Button__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! @ids-components/components/Button */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/Button/index.js");
/* harmony import */ var _ids_components_components_Button__WEBPACK_IMPORTED_MODULE_4___default = /*#__PURE__*/__webpack_require__.n(_ids_components_components_Button__WEBPACK_IMPORTED_MODULE_4__);
/* harmony import */ var _common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ../../../common/helpers/css.class.names */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/helpers/css.class.names.js");
/* harmony import */ var _common_icon_icon__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! ../../../common/icon/icon */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/icon/icon.js");
/* harmony import */ var _common_helpers_text_helper__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! ../../../common/helpers/text.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/helpers/text.helper.js");
/* harmony import */ var _progress_bar_progress_bar_component__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! ../progress-bar/progress.bar.component */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/multi-file-upload/components/progress-bar/progress.bar.component.js");
function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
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
;








var UploadItemComponent = /*#__PURE__*/function (_Component) {
  function UploadItemComponent(props) {
    var _props$item$struct, _props$item$errorMsgs;
    var _this;
    _classCallCheck(this, UploadItemComponent);
    _this = _callSuper(this, UploadItemComponent, [props]);
    _this.isExternalInstance = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_3__.isExternalInstance)();
    _this.handleFileValidationError = _this.handleFileValidationError.bind(_this);
    _this.handleEditBtnClick = _this.handleEditBtnClick.bind(_this);
    _this.handleUploadAbort = _this.handleUploadAbort.bind(_this);
    _this.handleUploadError = _this.handleUploadError.bind(_this);
    _this.handleUploadLoad = _this.handleUploadLoad.bind(_this);
    _this.handleUploadProgress = _this.handleUploadProgress.bind(_this);
    _this.handleUploadEnd = _this.handleUploadEnd.bind(_this);
    _this.handleLoadStart = _this.handleLoadStart.bind(_this);
    _this.handleFileDeleted = _this.handleFileDeleted.bind(_this);
    _this.abortUploading = _this.abortUploading.bind(_this);
    _this.initPublishFile = _this.initPublishFile.bind(_this);
    _this.deleteFile = _this.deleteFile.bind(_this);
    _this.handleContentError = _this.handleContentError.bind(_this);
    _this.handleFileDeletedError = _this.handleFileDeletedError.bind(_this);
    _this.contentInfoInput = null;
    _this.contentVersionInfoInput = null;
    _this.contentVersionNoInput = null;
    _this.contentEditBtn = null;
    _this.state = {
      uploading: false,
      uploaded: props.isUploaded,
      aborted: false,
      failed: props.isFailed,
      deleted: false,
      progress: 0,
      xhr: null,
      struct: (_props$item$struct = props.item.struct) !== null && _props$item$struct !== void 0 ? _props$item$struct : null,
      totalSize: (0,_common_helpers_text_helper__WEBPACK_IMPORTED_MODULE_7__.fileSizeToString)(props.item.file.size),
      uploadedSize: '0',
      errorMsgs: (_props$item$errorMsgs = props.item.errorMsgs) !== null && _props$item$errorMsgs !== void 0 ? _props$item$errorMsgs : [],
      hasMultipleErrorsExpanded: false
    };
    return _this;
  }
  _inherits(UploadItemComponent, _Component);
  return _createClass(UploadItemComponent, [{
    key: "componentDidMount",
    value: function componentDidMount() {
      var _this$props = this.props,
        item = _this$props.item,
        adminUiConfig = _this$props.adminUiConfig,
        parentInfo = _this$props.parentInfo,
        createFileStruct = _this$props.createFileStruct,
        isUploaded = _this$props.isUploaded,
        isFailed = _this$props.isFailed,
        checkCanUpload = _this$props.checkCanUpload,
        contentCreatePermissionsConfig = _this$props.contentCreatePermissionsConfig,
        currentLanguage = _this$props.currentLanguage;
      this.contentInfoInput = window.document.querySelector('#form_subitems_content_edit_content_info');
      this.contentVersionInfoInput = window.document.querySelector('#form_subitems_content_edit_version_info_content_info');
      this.contentVersionNoInput = window.document.querySelector('#form_subitems_content_edit_version_info_version_no');
      this.contentEditBtn = window.document.querySelector('#form_subitems_content_edit_create');
      if (isUploaded || isFailed) {
        return;
      }
      var config = _objectSpread(_objectSpread({}, adminUiConfig.multiFileUpload), {}, {
        contentCreatePermissionsConfig: contentCreatePermissionsConfig
      });
      if (!checkCanUpload(item.file, parentInfo, config, this.handleFileValidationError)) {
        this.setState(function () {
          return {
            uploading: false,
            uploaded: false,
            aborted: false,
            failed: true
          };
        });
        return;
      }
      var createFileStructParams = {
        parentInfo: parentInfo,
        config: adminUiConfig,
        languageCode: currentLanguage
      };
      createFileStruct(item.file, createFileStructParams, this.handleContentError).then(this.initPublishFile);
    }
  }, {
    key: "initPublishFile",
    value: function initPublishFile(struct) {
      this.props.publishFile(struct, {
        upload: {
          onabort: this.handleUploadAbort,
          onerror: this.handleUploadError,
          onload: this.handleUploadLoad,
          onprogress: this.handleUploadProgress
        },
        onloadstart: this.handleLoadStart,
        onerror: this.handleUploadError
      }, this.handleUploadEnd, this.handleContentError);
    }
  }, {
    key: "handleFileDeletedError",
    value: function handleFileDeletedError(errorMsg) {
      this.setState(function (prevState) {
        return {
          failed: true,
          deleted: false,
          errorMsgs: [].concat(_toConsumableArray(prevState.errorMsgs), [errorMsg])
        };
      });
    }
  }, {
    key: "handleContentError",
    value: function handleContentError(errorMsg) {
      var _this2 = this;
      this.setState(function (prevState) {
        return {
          failed: true,
          errorMsgs: [].concat(_toConsumableArray(prevState.errorMsgs), [errorMsg])
        };
      }, function () {
        return _this2.props.onCreateError(_objectSpread(_objectSpread({}, _this2.props.item), {}, {
          errorMsgs: _this2.state.errorMsgs
        }));
      });
    }
  }, {
    key: "handleFileValidationError",
    value: function handleFileValidationError(errorMsgs) {
      var _this3 = this;
      this.setState(function () {
        return {
          uploading: false,
          uploaded: false,
          aborted: false,
          failed: true,
          errorMsgs: errorMsgs
        };
      }, function () {
        return _this3.props.onCreateError(_objectSpread(_objectSpread({}, _this3.props.item), {}, {
          errorMsgs: _this3.state.errorMsgs
        }));
      });
    }
  }, {
    key: "handleLoadStart",
    value: function handleLoadStart(event) {
      this.setState(function () {
        return {
          uploading: true,
          uploaded: false,
          aborted: false,
          failed: false,
          xhr: event.target
        };
      });
    }
  }, {
    key: "handleUploadAbort",
    value: function handleUploadAbort() {
      this.setState(function () {
        return {
          uploading: false,
          uploaded: false,
          aborted: true,
          failed: false
        };
      });
    }
  }, {
    key: "handleUploadError",
    value: function handleUploadError() {
      this.setState(function (state) {
        return {
          uploading: false,
          uploaded: false,
          aborted: state.aborted,
          failed: true
        };
      });
    }
  }, {
    key: "handleUploadLoad",
    value: function handleUploadLoad() {
      this.setState(function () {
        return {
          uploading: false,
          uploaded: true,
          aborted: false,
          failed: false
        };
      });
    }
  }, {
    key: "handleUploadProgress",
    value: function handleUploadProgress(event) {
      var _this4 = this;
      var fraction = event.loaded / event.total;
      var progress = parseInt(fraction * 100, 10);
      this.setState(function () {
        return {
          uploadedSize: (0,_common_helpers_text_helper__WEBPACK_IMPORTED_MODULE_7__.fileSizeToString)(fraction * parseInt(_this4.props.item.file.size, 10)),
          uploading: true,
          uploaded: false,
          aborted: false,
          failed: false,
          progress: progress
        };
      });
    }
  }, {
    key: "handleUploadEnd",
    value: function handleUploadEnd() {
      var _this5 = this;
      this.setState(function (state) {
        var struct = JSON.parse(state.xhr.response);
        return {
          struct: struct,
          uploading: false,
          uploaded: true,
          aborted: false,
          failed: false
        };
      }, function () {
        var item = _this5.props.item;
        _this5.props.onAfterUpload(_objectSpread(_objectSpread({}, item), {}, {
          struct: _this5.state.struct
        }));
      });
    }
  }, {
    key: "abortUploading",
    value: function abortUploading() {
      this.state.xhr.abort();
      this.props.onAfterAbort(this.props.item);
    }
  }, {
    key: "deleteFile",
    value: function deleteFile() {
      var failed = this.state.failed;
      var item = this.props.item;
      if (failed) {
        this.props.removeItemsToUpload([item]);
        this.handleFileDeleted(item);
      } else {
        this.props.deleteFile(this.state.struct, this.handleFileDeleted, this.handleFileDeletedError);
      }
    }
  }, {
    key: "handleFileDeleted",
    value: function handleFileDeleted() {
      this.props.onAfterDelete(this.props.item);
      this.setState({
        deleted: true
      });
    }
  }, {
    key: "getContentTypeIdentifier",
    value: function getContentTypeIdentifier() {
      var _item$struct;
      var _this$props2 = this.props,
        contentTypesMap = _this$props2.contentTypesMap,
        item = _this$props2.item;
      if (!((_item$struct = item.struct) !== null && _item$struct !== void 0 && _item$struct.Content)) {
        return null;
      }
      var contentTypeHref = item.struct.Content.ContentType._href;
      var contentType = contentTypesMap ? contentTypesMap[contentTypeHref] : null;
      var contentTypeIdentifier = contentType ? contentType.identifier : null;
      return contentTypeIdentifier;
    }
  }, {
    key: "renderIcon",
    value: function renderIcon() {
      var failed = this.state.failed;
      var contentTypeIdentifier = this.getContentTypeIdentifier();
      if (!contentTypeIdentifier || failed) {
        return null;
      }
      var contentTypeIconUrl = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_content_type_helper__WEBPACK_IMPORTED_MODULE_2__.getContentTypeIconUrl)(contentTypeIdentifier);
      var _contentTypeIconUrl$s = contentTypeIconUrl.split('#'),
        _contentTypeIconUrl$s2 = _slicedToArray(_contentTypeIconUrl$s, 2),
        iconName = _contentTypeIconUrl$s2[1];
      if (this.isExternalInstance) {
        return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_common_icon_icon__WEBPACK_IMPORTED_MODULE_6__["default"], {
          name: iconName,
          extraClasses: "ibexa-icon--small-medium",
          defaultIconName: "file"
        });
      }
      return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_common_icon_icon__WEBPACK_IMPORTED_MODULE_6__["default"], {
        customPath: contentTypeIconUrl,
        extraClasses: "ibexa-icon--small-medium"
      });
    }
  }, {
    key: "renderProgressBar",
    value: function renderProgressBar() {
      var _this$state = this.state,
        uploaded = _this$state.uploaded,
        aborted = _this$state.aborted,
        progress = _this$state.progress,
        totalSize = _this$state.totalSize,
        uploadedSize = _this$state.uploadedSize,
        failed = _this$state.failed;
      if (uploaded || aborted || failed) {
        return null;
      }
      return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_progress_bar_progress_bar_component__WEBPACK_IMPORTED_MODULE_8__["default"], {
        progress: progress,
        uploaded: uploadedSize,
        total: totalSize
      });
    }
  }, {
    key: "renderErrorInfo",
    value: function renderErrorInfo() {
      var _this6 = this;
      var _this$state2 = this.state,
        failed = _this$state2.failed,
        errorMsgs = _this$state2.errorMsgs;
      if (!failed) {
        return null;
      }
      var Translator = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_3__.getTranslator)();
      var hasMultipleErrors = errorMsgs.length > 1;
      var label = hasMultipleErrors ? Translator.trans(/* @Desc("Failed to upload ") */'multierror.label', {}, 'ibexa_multi_file_upload') : errorMsgs[0];
      return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
        className: "c-upload-list-item__message c-upload-list-item__message--error"
      }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_common_icon_icon__WEBPACK_IMPORTED_MODULE_6__["default"], {
        name: "alert-warning",
        extraClasses: "ibexa-icon--tiny-small"
      }), label, hasMultipleErrors && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("button", {
        type: "button",
        className: "c-upload-list-item__multiple-errors-toggle-btn",
        onClick: function onClick() {
          return _this6.setState(function (prevState) {
            return {
              hasMultipleErrorsExpanded: !prevState.hasMultipleErrorsExpanded
            };
          });
        }
      }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_common_icon_icon__WEBPACK_IMPORTED_MODULE_6__["default"], {
        name: "arrow-chevron-down",
        extraClasses: "ibexa-icon--tiny-small"
      })));
    }
  }, {
    key: "renderSuccessMessage",
    value: function renderSuccessMessage() {
      var Translator = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_3__.getTranslator)();
      var uploaded = this.state.uploaded;
      if (!uploaded) {
        return;
      }
      var message = Translator.trans(/* @Desc("100% Uploaded") */'upload.success.message', {}, 'ibexa_multi_file_upload');
      return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
        className: "c-upload-list-item__message c-upload-list-item__message--success"
      }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_common_icon_icon__WEBPACK_IMPORTED_MODULE_6__["default"], {
        name: "form-check",
        extraClasses: "ibexa-icon--tiny-small"
      }), message);
    }
  }, {
    key: "renderAbortBtn",
    value: function renderAbortBtn() {
      var Translator = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_3__.getTranslator)();
      var uploading = this.state.uploading;
      if (!uploading) {
        return null;
      }
      var label = Translator.trans(/* @Desc("Abort") */'abort.label', {}, 'ibexa_multi_file_upload');
      return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_ids_components_components_Button__WEBPACK_IMPORTED_MODULE_4__.Button, {
        type: _ids_components_components_Button__WEBPACK_IMPORTED_MODULE_4__.ButtonType.TertiaryAlt,
        size: _ids_components_components_Button__WEBPACK_IMPORTED_MODULE_4__.ButtonSize.Small,
        icon: "trash",
        onClick: this.abortUploading,
        title: label,
        className: "c-upload-list-item__action c-upload-list-item__action--abort",
        extraAria: {
          tabIndex: -1
        }
      });
    }
  }, {
    key: "handleEditBtnClick",
    value: function handleEditBtnClick(event) {
      event.preventDefault();
      var struct = this.state.struct;
      var content = struct.Content;
      var contentId = content._id;
      var languageCode = content.CurrentVersion.Version.VersionInfo.VersionTranslationInfo.Language['0'].languageCode;
      var versionNo = content.CurrentVersion.Version.VersionInfo.versionNo;
      this.contentInfoInput.value = contentId;
      this.contentVersionInfoInput.value = contentId;
      this.contentVersionNoInput.value = versionNo;
      window.document.querySelector("#form_subitems_content_edit_language_".concat(languageCode)).checked = true;
      this.contentEditBtn.click();
    }
  }, {
    key: "renderEditBtn",
    value: function renderEditBtn() {
      var Translator = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_3__.getTranslator)();
      var _this$state3 = this.state,
        uploaded = _this$state3.uploaded,
        failed = _this$state3.failed,
        struct = _this$state3.struct;
      var canEdit = uploaded && !failed;
      if (!canEdit || this.isExternalInstance || !this.props.enableUploadedItemEdit) {
        return null;
      }
      var label = Translator.trans(/* @Desc("Edit") */'edit.label', {}, 'ibexa_multi_file_upload');
      return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_ids_components_components_Button__WEBPACK_IMPORTED_MODULE_4__.Button, {
        type: _ids_components_components_Button__WEBPACK_IMPORTED_MODULE_4__.ButtonType.TertiaryAlt,
        size: _ids_components_components_Button__WEBPACK_IMPORTED_MODULE_4__.ButtonSize.Small,
        icon: "edit",
        onClick: this.handleEditBtnClick,
        title: label,
        disabled: !struct,
        className: "c-upload-list-item__action c-upload-list-item__action--edit",
        extraAria: {
          tabIndex: -1
        }
      });
    }
  }, {
    key: "renderDeleteBtn",
    value: function renderDeleteBtn() {
      var _this$state4 = this.state,
        uploaded = _this$state4.uploaded,
        aborted = _this$state4.aborted,
        failed = _this$state4.failed,
        struct = _this$state4.struct;
      var canDelete = uploaded && !aborted || failed;
      if (!canDelete) {
        return null;
      }
      var Translator = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_3__.getTranslator)();
      var label = Translator.trans(/* @Desc("Delete") */'delete.label', {}, 'ibexa_multi_file_upload');
      return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_ids_components_components_Button__WEBPACK_IMPORTED_MODULE_4__.Button, {
        type: _ids_components_components_Button__WEBPACK_IMPORTED_MODULE_4__.ButtonType.TertiaryAlt,
        size: _ids_components_components_Button__WEBPACK_IMPORTED_MODULE_4__.ButtonSize.Small,
        icon: "trash",
        onClick: this.deleteFile,
        title: label,
        disabled: !(struct || failed),
        className: "c-upload-list-item__action c-upload-list-item__action--delete",
        extraAria: {
          tabIndex: -1
        }
      });
    }
  }, {
    key: "render",
    value: function render() {
      var _this$state5 = this.state,
        failed = _this$state5.failed,
        deleted = _this$state5.deleted,
        totalSize = _this$state5.totalSize,
        errorMsgs = _this$state5.errorMsgs,
        hasMultipleErrorsExpanded = _this$state5.hasMultipleErrorsExpanded;
      var hasMultipleErrors = errorMsgs.length > 1;
      var wrapperClassName = (0,_common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_5__.createCssClassNames)({
        'c-upload-list-item': true,
        'c-upload-list-item--errored': failed,
        'c-upload-list-item--expanded-multiple-errors': hasMultipleErrorsExpanded
      });
      if (deleted) {
        return null;
      }
      return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
        className: wrapperClassName
      }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
        className: "c-upload-list-item__icon-wrapper"
      }, this.renderIcon()), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
        className: "c-upload-list-item__meta"
      }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
        className: "c-upload-list-item__name"
      }, this.props.item.file.name), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
        className: "c-upload-list-item__size"
      }, totalSize)), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
        className: "c-upload-list-item__info"
      }, this.renderErrorInfo(), this.renderSuccessMessage(), this.renderProgressBar()), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
        className: "c-upload-list-item__actions"
      }, this.renderAbortBtn(), this.renderEditBtn(), this.renderDeleteBtn()), hasMultipleErrors && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("ul", {
        className: "c-upload-list-item__multiple-errors-list"
      }, errorMsgs.map(function (errorMsg) {
        return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("li", {
          key: errorMsg.replace(/\s/g, '-'),
          className: "c-upload-list-item__multiple-errors-item"
        }, errorMsg);
      })));
    }
  }]);
}(react__WEBPACK_IMPORTED_MODULE_0__.Component);

UploadItemComponent.propTypes = {
  item: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().object).isRequired,
  adminUiConfig: prop_types__WEBPACK_IMPORTED_MODULE_1___default().shape({
    multiFileUpload: prop_types__WEBPACK_IMPORTED_MODULE_1___default().shape({
      defaultMappings: prop_types__WEBPACK_IMPORTED_MODULE_1___default().arrayOf((prop_types__WEBPACK_IMPORTED_MODULE_1___default().object)).isRequired,
      fallbackContentType: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().object).isRequired,
      locationMappings: prop_types__WEBPACK_IMPORTED_MODULE_1___default().arrayOf((prop_types__WEBPACK_IMPORTED_MODULE_1___default().object)).isRequired,
      maxFileSize: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().number).isRequired
    }).isRequired
  }).isRequired,
  parentInfo: prop_types__WEBPACK_IMPORTED_MODULE_1___default().shape({
    contentTypeIdentifier: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string).isRequired,
    locationPath: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string).isRequired,
    language: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string).isRequired
  }).isRequired,
  contentTypesMap: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().object).isRequired,
  onAfterUpload: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().func),
  onAfterAbort: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().func),
  onAfterDelete: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().func),
  createFileStruct: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().func),
  publishFile: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().func),
  deleteFile: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().func),
  checkCanUpload: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().func),
  contentCreatePermissionsConfig: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().object),
  currentLanguage: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string),
  isUploaded: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().bool),
  isFailed: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().bool),
  removeItemsToUpload: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().func),
  onCreateError: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().func),
  errorMsgs: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().array),
  enableUploadedItemEdit: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().bool)
};
UploadItemComponent.defaultProps = {
  onAfterUpload: function onAfterUpload() {},
  onAfterAbort: function onAfterAbort() {},
  onAfterDelete: function onAfterDelete() {},
  createFileStruct: function createFileStruct() {},
  publishFile: function publishFile() {},
  deleteFile: function deleteFile() {},
  checkCanUpload: function checkCanUpload() {},
  isUploaded: false,
  isFailed: false,
  currentLanguage: '',
  contentCreatePermissionsConfig: {},
  removeItemsToUpload: function removeItemsToUpload() {},
  onCreateError: function onCreateError() {},
  errorMsgs: [],
  enableUploadedItemEdit: true
};

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/multi-file-upload/components/upload-list/upload.list.component.js":
/*!***********************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/multi-file-upload/components/upload-list/upload.list.component.js ***!
  \***********************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": function() { return /* binding */ UploadListComponent; }
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! prop-types */ "prop-types");
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(prop_types__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _upload_item_component__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./upload.item.component */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/multi-file-upload/components/upload-list/upload.item.component.js");
function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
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
;


var UploadListComponent = /*#__PURE__*/function (_Component) {
  function UploadListComponent(props) {
    var _this;
    _classCallCheck(this, UploadListComponent);
    _this = _callSuper(this, UploadListComponent, [props]);
    _this.state = {
      items: [],
      erroredItems: []
    };
    return _this;
  }
  _inherits(UploadListComponent, _Component);
  return _createClass(UploadListComponent, [{
    key: "handleAfterUpload",
    value: function handleAfterUpload(item) {
      var _this2 = this;
      this.setState(function (state) {
        return {
          items: [].concat(_toConsumableArray(state.items), [item])
        };
      }, function () {
        _this2.props.removeItemsToUpload([item]);
        _this2.props.onAfterUpload(_this2.state.items);
      });
    }
  }, {
    key: "handleAfterAbort",
    value: function handleAfterAbort(item) {
      this.props.removeItemsToUpload([item]);
      this.setState(function (state) {
        var items = state.items.filter(function (data) {
          return data.id !== item.id;
        });
        return {
          uploaded: items.length,
          items: items
        };
      });
    }
  }, {
    key: "handleAfterDelete",
    value: function handleAfterDelete(item) {
      var _this3 = this;
      this.setState(function (state) {
        var items = state.items.filter(function (data) {
          return data.id !== item.id;
        });
        var erroredItems = state.erroredItems.filter(function (data) {
          return data.id !== item.id;
        });
        return {
          uploaded: items.length,
          items: items,
          erroredItems: erroredItems
        };
      }, function () {
        return _this3.props.onAfterDelete(item);
      });
    }
  }, {
    key: "handleCreateError",
    value: function handleCreateError(item) {
      this.props.removeItemsToUpload([item]);
      this.setState(function (state) {
        var isAlredyAddedToErroredItems = !!state.erroredItems.find(function (erroredItem) {
          return erroredItem.id === item.id;
        });
        if (!isAlredyAddedToErroredItems) {
          return {
            erroredItems: [].concat(_toConsumableArray(state.erroredItems), [item])
          };
        }
      });
    }
  }, {
    key: "renderItemToUpload",
    value: function renderItemToUpload(item) {
      return this.renderItem(item, {
        isUploaded: false,
        createFileStruct: this.props.createFileStruct,
        publishFile: this.props.publishFile,
        onAfterAbort: this.handleAfterAbort.bind(this),
        onAfterUpload: this.handleAfterUpload.bind(this),
        onCreateError: this.handleCreateError.bind(this),
        checkCanUpload: this.props.checkCanUpload,
        removeItemsToUpload: this.props.removeItemsToUpload
      });
    }
  }, {
    key: "renderUploadedItem",
    value: function renderUploadedItem(item) {
      return this.renderItem(item, {
        isUploaded: true,
        deleteFile: this.props.deleteFile,
        onAfterDelete: this.handleAfterDelete.bind(this)
      });
    }
  }, {
    key: "renderErroredItem",
    value: function renderErroredItem(item) {
      return this.renderItem(item, {
        isFailed: true,
        deleteFile: this.props.deleteFile,
        onAfterDelete: this.handleAfterDelete.bind(this)
      });
    }
  }, {
    key: "renderItem",
    value: function renderItem(item, customAttrs) {
      var _this$props = this.props,
        adminUiConfig = _this$props.adminUiConfig,
        parentInfo = _this$props.parentInfo,
        contentCreatePermissionsConfig = _this$props.contentCreatePermissionsConfig,
        contentTypesMap = _this$props.contentTypesMap,
        currentLanguage = _this$props.currentLanguage;
      var attrs = _objectSpread({
        item: item,
        adminUiConfig: adminUiConfig,
        parentInfo: parentInfo,
        contentCreatePermissionsConfig: contentCreatePermissionsConfig,
        contentTypesMap: contentTypesMap,
        currentLanguage: currentLanguage,
        enableUploadedItemEdit: this.props.enableUploadedItemEdit
      }, customAttrs);
      return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_upload_item_component__WEBPACK_IMPORTED_MODULE_2__["default"], _extends({
        key: item.id
      }, attrs));
    }
  }, {
    key: "render",
    value: function render() {
      var itemsToUpload = this.props.itemsToUpload;
      var _this$state = this.state,
        items = _this$state.items,
        erroredItems = _this$state.erroredItems;
      return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
        className: "c-upload-list"
      }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
        className: "c-upload-list__items"
      }, itemsToUpload.map(this.renderItemToUpload.bind(this)), erroredItems.map(this.renderErroredItem.bind(this)), items.map(this.renderUploadedItem.bind(this))));
    }
  }]);
}(react__WEBPACK_IMPORTED_MODULE_0__.Component);

UploadListComponent.propTypes = {
  itemsToUpload: prop_types__WEBPACK_IMPORTED_MODULE_1___default().arrayOf((prop_types__WEBPACK_IMPORTED_MODULE_1___default().object)),
  onAfterUpload: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().func).isRequired,
  createFileStruct: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().func).isRequired,
  publishFile: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().func).isRequired,
  deleteFile: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().func).isRequired,
  checkCanUpload: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().func).isRequired,
  adminUiConfig: prop_types__WEBPACK_IMPORTED_MODULE_1___default().shape({
    multiFileUpload: prop_types__WEBPACK_IMPORTED_MODULE_1___default().shape({
      defaultMappings: prop_types__WEBPACK_IMPORTED_MODULE_1___default().arrayOf((prop_types__WEBPACK_IMPORTED_MODULE_1___default().object)).isRequired,
      fallbackContentType: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().object).isRequired,
      locationMappings: prop_types__WEBPACK_IMPORTED_MODULE_1___default().arrayOf((prop_types__WEBPACK_IMPORTED_MODULE_1___default().object)).isRequired,
      maxFileSize: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().number).isRequired
    }).isRequired
  }).isRequired,
  parentInfo: prop_types__WEBPACK_IMPORTED_MODULE_1___default().shape({
    contentTypeIdentifier: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string).isRequired,
    locationPath: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string).isRequired,
    language: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string).isRequired
  }).isRequired,
  contentCreatePermissionsConfig: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().object).isRequired,
  contentTypesMap: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().object).isRequired,
  currentLanguage: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string),
  removeItemsToUpload: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().func).isRequired,
  onAfterDelete: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().func),
  enableUploadedItemEdit: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().bool)
};
UploadListComponent.defaultProps = {
  itemsToUpload: [],
  currentLanguage: '',
  onAfterDelete: function onAfterDelete() {},
  enableUploadedItemEdit: true
};

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/multi-file-upload/components/upload-popup/upload.popup.component.js":
/*!*************************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/multi-file-upload/components/upload-popup/upload.popup.component.js ***!
  \*************************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! prop-types */ "prop-types");
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(prop_types__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @ibexa-admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper.js");
/* harmony import */ var _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_tooltips_helper__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! @ibexa-admin-ui/src/bundle/Resources/public/js/scripts/helpers/tooltips.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/tooltips.helper.js");
/* harmony import */ var _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_content_type_helper__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! @ibexa-admin-ui/src/bundle/Resources/public/js/scripts/helpers/content.type.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/content.type.helper.js");
/* harmony import */ var _common_tooltip_popup_tooltip_popup_component__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ../../../common/tooltip-popup/tooltip.popup.component */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/tooltip-popup/tooltip.popup.component.js");
/* harmony import */ var _drop_area_drop_area_component__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! ../drop-area/drop.area.component */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/multi-file-upload/components/drop-area/drop.area.component.js");
/* harmony import */ var _upload_list_upload_list_component__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! ../upload-list/upload.list.component */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/multi-file-upload/components/upload-list/upload.list.component.js");
/* harmony import */ var _universal_discovery_universal_discovery_module__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! ../../../universal-discovery/universal.discovery.module */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/universal.discovery.module.js");
/* harmony import */ var _common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(/*! ../../..//common/helpers/css.class.names */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/helpers/css.class.names.js");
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
;









var CLASS_SCROLL_DISABLED = 'ibexa-scroll-disabled';
var UploadPopupModule = /*#__PURE__*/function (_Component) {
  function UploadPopupModule(props) {
    var _this;
    _classCallCheck(this, UploadPopupModule);
    _this = _callSuper(this, UploadPopupModule, [props]);
    _this.refTooltip = /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createRef();
    _this.rootDOMElement = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_2__.getRootDOMElement)();
    return _this;
  }
  _inherits(UploadPopupModule, _Component);
  return _createClass(UploadPopupModule, [{
    key: "componentDidMount",
    value: function componentDidMount() {
      this.rootDOMElement.classList.add(CLASS_SCROLL_DISABLED);
      (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_tooltips_helper__WEBPACK_IMPORTED_MODULE_3__.parse)(this.refTooltip.current);
    }
  }, {
    key: "componentWillUnmount",
    value: function componentWillUnmount() {
      window.document.body.classList.remove(CLASS_SCROLL_DISABLED);
    }
  }, {
    key: "getContentTypesMaxFileSize",
    value: function getContentTypesMaxFileSize() {
      var _this$props$adminUiCo = this.props.adminUiConfig.multiFileUpload,
        locationMappings = _this$props$adminUiCo.locationMappings,
        defaultMappings = _this$props$adminUiCo.defaultMappings,
        defaultMaxFileSize = _this$props$adminUiCo.maxFileSize;
      var mappings = locationMappings.length ? locationMappings : defaultMappings;
      var contentTypeIdentifiers = Object.keys(this.props.contentCreatePermissionsConfig);
      return contentTypeIdentifiers.reduce(function (maxFileSizes, contentTypeIdentifier) {
        var contentTypeName = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_content_type_helper__WEBPACK_IMPORTED_MODULE_4__.getContentTypeName)(contentTypeIdentifier);
        var contentTypeMapping = mappings.find(function (item) {
          return item.contentTypeIdentifier === contentTypeIdentifier;
        });
        maxFileSizes.push({
          name: contentTypeName,
          maxFileSize: (contentTypeMapping === null || contentTypeMapping === void 0 ? void 0 : contentTypeMapping.maxFileSize) || defaultMaxFileSize
        });
        return maxFileSizes;
      }, []);
    }
  }, {
    key: "render",
    value: function render() {
      var isUDW = this.context;
      var Translator = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_2__.getTranslator)();
      var hasAnyUploadedItems = !!this.props.uploadedItems.length;
      var hasAnyItemsToUpload = !!this.props.itemsToUpload.length;
      var label = Translator.trans(/* @Desc("Upload") */'upload_popup.label', {}, 'ibexa_multi_file_upload');
      var confirmBtnLabel = !hasAnyUploadedItems && !hasAnyItemsToUpload ? Translator.trans(/* @Desc("Close") */'upload_popup.close_label', {}, 'ibexa_multi_file_upload') : Translator.trans(/* @Desc("Confirm and close") */'upload_popup.confirm_label', {}, 'ibexa_multi_file_upload');
      var closeBtnLabel = Translator.trans(/* @Desc("Cancel pending upload") */'upload_popup.cancel_label', {}, 'ibexa_multi_file_upload');
      var className = (0,_common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_9__.createCssClassNames)({
        'c-upload-popup': true,
        'c-upload-popup--elevated': !!isUDW
      });
      var _this$props = this.props,
        addItemsToUpload = _this$props.addItemsToUpload,
        subtitle = _this$props.subtitle,
        visible = _this$props.visible,
        onConfirm = _this$props.onConfirm,
        onClose = _this$props.onClose,
        onAfterUpload = _this$props.onAfterUpload,
        createFileStruct = _this$props.createFileStruct,
        publishFile = _this$props.publishFile,
        deleteFile = _this$props.deleteFile,
        checkCanUpload = _this$props.checkCanUpload,
        adminUiConfig = _this$props.adminUiConfig,
        parentInfo = _this$props.parentInfo,
        contentCreatePermissionsConfig = _this$props.contentCreatePermissionsConfig,
        contentTypesMap = _this$props.contentTypesMap,
        currentLanguage = _this$props.currentLanguage,
        onAfterDelete = _this$props.onAfterDelete,
        itemsToUpload = _this$props.itemsToUpload,
        removeItemsToUpload = _this$props.removeItemsToUpload,
        preventDefaultAction = _this$props.preventDefaultAction,
        processUploadedFiles = _this$props.processUploadedFiles,
        enableUploadedItemEdit = _this$props.enableUploadedItemEdit;
      var tooltipAttrs = {
        subtitle: subtitle,
        visible: visible,
        onConfirm: onConfirm,
        onClose: onClose,
        title: Translator.trans(/* @Desc("Multi-file upload") */'upload_popup.title', {}, 'ibexa_multi_file_upload'),
        confirmLabel: confirmBtnLabel,
        closeLabel: closeBtnLabel,
        confirmBtnAttrs: {
          disabled: itemsToUpload.length
        },
        closeBtnAttrs: {
          disabled: !itemsToUpload.length
        }
      };
      var listAttrs = {
        onAfterUpload: onAfterUpload,
        createFileStruct: createFileStruct,
        publishFile: publishFile,
        deleteFile: deleteFile,
        checkCanUpload: checkCanUpload,
        adminUiConfig: adminUiConfig,
        parentInfo: parentInfo,
        contentCreatePermissionsConfig: contentCreatePermissionsConfig,
        contentTypesMap: contentTypesMap,
        currentLanguage: currentLanguage,
        onAfterDelete: onAfterDelete,
        itemsToUpload: itemsToUpload,
        removeItemsToUpload: removeItemsToUpload,
        enableUploadedItemEdit: enableUploadedItemEdit
      };
      if (hasAnyUploadedItems || hasAnyItemsToUpload) {
        tooltipAttrs.extraClasses = 'c-tooltip-popup--with-uploaded-items';
      }
      return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
        className: className,
        ref: this.refTooltip
      }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_common_tooltip_popup_tooltip_popup_component__WEBPACK_IMPORTED_MODULE_5__["default"], tooltipAttrs, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
        className: "c-upload-popup__label"
      }, label), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_drop_area_drop_area_component__WEBPACK_IMPORTED_MODULE_6__["default"], {
        addItemsToUpload: addItemsToUpload,
        maxFileSizes: this.getContentTypesMaxFileSize(),
        preventDefaultAction: preventDefaultAction,
        processUploadedFiles: processUploadedFiles
      }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_upload_list_upload_list_component__WEBPACK_IMPORTED_MODULE_7__["default"], listAttrs)));
    }
  }]);
}(react__WEBPACK_IMPORTED_MODULE_0__.Component);
UploadPopupModule.propTypes = {
  subtitle: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string),
  visible: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().bool),
  itemsToUpload: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().array),
  uploadedItems: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().array),
  onAfterUpload: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().func).isRequired,
  createFileStruct: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().func).isRequired,
  publishFile: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().func).isRequired,
  deleteFile: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().func).isRequired,
  checkCanUpload: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().func).isRequired,
  adminUiConfig: prop_types__WEBPACK_IMPORTED_MODULE_1___default().shape({
    multiFileUpload: prop_types__WEBPACK_IMPORTED_MODULE_1___default().shape({
      defaultMappings: prop_types__WEBPACK_IMPORTED_MODULE_1___default().arrayOf((prop_types__WEBPACK_IMPORTED_MODULE_1___default().object)).isRequired,
      fallbackContentType: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().object).isRequired,
      locationMappings: prop_types__WEBPACK_IMPORTED_MODULE_1___default().arrayOf((prop_types__WEBPACK_IMPORTED_MODULE_1___default().object)).isRequired,
      maxFileSize: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().number).isRequired
    }).isRequired
  }).isRequired,
  parentInfo: prop_types__WEBPACK_IMPORTED_MODULE_1___default().shape({
    contentTypeIdentifier: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string).isRequired,
    locationPath: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string).isRequired,
    language: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string).isRequired
  }).isRequired,
  preventDefaultAction: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().func).isRequired,
  processUploadedFiles: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().func).isRequired,
  contentTypesMap: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().object).isRequired,
  currentLanguage: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().string),
  addItemsToUpload: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().func).isRequired,
  removeItemsToUpload: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().func).isRequired,
  contentCreatePermissionsConfig: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().object),
  onConfirm: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().func),
  onClose: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().func),
  onAfterDelete: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().func),
  enableUploadedItemEdit: (prop_types__WEBPACK_IMPORTED_MODULE_1___default().bool)
};
UploadPopupModule.defaultProps = {
  subtitle: '',
  visible: true,
  itemsToUpload: [],
  uploadedItems: [],
  currentLanguage: '',
  contentCreatePermissionsConfig: {},
  onConfirm: function onConfirm() {},
  onClose: function onClose() {},
  onAfterDelete: function onAfterDelete() {},
  enableUploadedItemEdit: true
};
UploadPopupModule.contextType = _universal_discovery_universal_discovery_module__WEBPACK_IMPORTED_MODULE_8__.UDWContext;
/* harmony default export */ __webpack_exports__["default"] = (UploadPopupModule);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/multi-file-upload/config.loader.js":
/*!****************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/multi-file-upload/config.loader.js ***!
  \****************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _multi_file_upload_module__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./multi.file.upload.module */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/multi-file-upload/multi.file.upload.module.js");

(function (ibexa) {
  ibexa.addConfig('modules.MultiFileUpload', _multi_file_upload_module__WEBPACK_IMPORTED_MODULE_0__["default"]);
})(window.ibexa);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/multi-file-upload/multi.file.upload.module.js":
/*!***************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/multi-file-upload/multi.file.upload.module.js ***!
  \***************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   SUBITEMS_TRIGGER_ID: function() { return /* binding */ SUBITEMS_TRIGGER_ID; },
/* harmony export */   UDW_TRIGGER_ID: function() { return /* binding */ UDW_TRIGGER_ID; },
/* harmony export */   "default": function() { return /* binding */ MultiFileUploadModule; }
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var react_dom__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! react-dom */ "react-dom");
/* harmony import */ var react_dom__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(react_dom__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! prop-types */ "prop-types");
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_2___default = /*#__PURE__*/__webpack_require__.n(prop_types__WEBPACK_IMPORTED_MODULE_2__);
/* harmony import */ var _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! @ibexa-admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper.js");
/* harmony import */ var _components_upload_popup_upload_popup_component__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ./components/upload-popup/upload.popup.component */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/multi-file-upload/components/upload-popup/upload.popup.component.js");
/* harmony import */ var _services_multi_file_upload_service__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ./services/multi.file.upload.service */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/multi-file-upload/services/multi.file.upload.service.js");
/* harmony import */ var _ids_components_components_Button__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! @ids-components/components/Button */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/Button/index.js");
/* harmony import */ var _ids_components_components_Button__WEBPACK_IMPORTED_MODULE_6___default = /*#__PURE__*/__webpack_require__.n(_ids_components_components_Button__WEBPACK_IMPORTED_MODULE_6__);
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
;






var UDW_TRIGGER_ID = 'UDW';
var SUBITEMS_TRIGGER_ID = 'SUBITEMS';
var MultiFileUploadModule = /*#__PURE__*/function (_Component) {
  function MultiFileUploadModule(props) {
    var _this;
    _classCallCheck(this, MultiFileUploadModule);
    _this = _callSuper(this, MultiFileUploadModule, [props]);
    var popupVisible = true;
    _this.configRootNode = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_3__.getRootDOMElement)();
    _this._itemsUploaded = [];
    if (!props.itemsToUpload || !props.itemsToUpload.length) {
      popupVisible = false;
    }
    _this.handleDropOnWindow = _this.handleDropOnWindow.bind(_this);
    _this.handleAfterUpload = _this.handleAfterUpload.bind(_this);
    _this.handleAfterDelete = _this.handleAfterDelete.bind(_this);
    _this.showUploadPopup = _this.showUploadPopup.bind(_this);
    _this.hidePopup = _this.hidePopup.bind(_this);
    _this.confirmPopup = _this.confirmPopup.bind(_this);
    _this.processUploadedFiles = _this.processUploadedFiles.bind(_this);
    _this.setUdwStateOpened = _this.setUdwStateOpened.bind(_this);
    _this.setUdwStateClosed = _this.setUdwStateClosed.bind(_this);
    _this.addItemsToUpload = _this.addItemsToUpload.bind(_this);
    _this.removeItemsToUpload = _this.removeItemsToUpload.bind(_this);
    _this.state = {
      udwOpened: false,
      popupVisible: popupVisible,
      itemsToUpload: props.itemsToUpload,
      allowDropOnWindow: true,
      uploadDisabled: Object.values(props.contentCreatePermissionsConfig).every(function (isEnabled) {
        return !isEnabled;
      })
    };
    return _this;
  }
  _inherits(MultiFileUploadModule, _Component);
  return _createClass(MultiFileUploadModule, [{
    key: "componentDidMount",
    value: function componentDidMount() {
      this.manageDropEvent();
      this.configRootNode.addEventListener('ibexa-udw-opened', this.setUdwStateOpened, false);
      this.configRootNode.addEventListener('ibexa-udw-closed', this.setUdwStateClosed, false);
    }
  }, {
    key: "componentDidUpdate",
    value: function componentDidUpdate() {
      this.manageDropEvent();
    }
  }, {
    key: "componentWillUnmount",
    value: function componentWillUnmount() {
      this.configRootNode.removeEventListener('ibexa-udw-opened', this.setUdwStateOpened, false);
      this.configRootNode.removeEventListener('ibexa-udw-closed', this.setUdwStateClosed, false);
    }
  }, {
    key: "setUdwStateOpened",
    value: function setUdwStateOpened() {
      this.setState({
        udwOpened: true
      });
    }
  }, {
    key: "setUdwStateClosed",
    value: function setUdwStateClosed() {
      this.setState({
        udwOpened: false
      });
    }
  }, {
    key: "manageDropEvent",
    value: function manageDropEvent() {
      var _this$state = this.state,
        uploadDisabled = _this$state.uploadDisabled,
        popupVisible = _this$state.popupVisible,
        itemsToUpload = _this$state.itemsToUpload;
      if (!uploadDisabled && !popupVisible && !itemsToUpload.length) {
        this.configRootNode.addEventListener('drop', this.handleDropOnWindow, false);
        this.configRootNode.addEventListener('dragover', this.preventDefaultAction, false);
      }
    }
  }, {
    key: "hidePopup",
    value: function hidePopup() {
      this.setState(function (state) {
        return _objectSpread(_objectSpread({}, state), {}, {
          popupVisible: false,
          allowDropOnWindow: true
        });
      });
      this.props.onPopupClose(this._itemsUploaded);
      this._itemsUploaded = [];
    }
  }, {
    key: "confirmPopup",
    value: function confirmPopup() {
      this.setState(function (state) {
        return _objectSpread(_objectSpread({}, state), {}, {
          popupVisible: false,
          allowDropOnWindow: true
        });
      });
      this.props.onPopupConfirm(this._itemsUploaded);
      if (this.props.triggerId === SUBITEMS_TRIGGER_ID && !!this._itemsUploaded.length) {
        window.location.reload();
      }
      this._itemsUploaded = [];
    }
  }, {
    key: "showUploadPopup",
    value: function showUploadPopup() {
      this.setState(function (state) {
        return _objectSpread(_objectSpread({}, state), {}, {
          popupVisible: true,
          itemsToUpload: [],
          allowDropOnWindow: false
        });
      });
    }
  }, {
    key: "handleAfterUpload",
    value: function handleAfterUpload(itemsUploaded) {
      this._itemsUploaded = itemsUploaded;
    }
  }, {
    key: "handleAfterDelete",
    value: function handleAfterDelete(deletedItem) {
      this._itemsUploaded = this._itemsUploaded.filter(function (data) {
        return data.id !== deletedItem.id;
      });
    }
  }, {
    key: "handleDropOnWindow",
    value: function handleDropOnWindow(event) {
      this.preventDefaultAction(event);
      event.stopImmediatePropagation();
      var itemsToUpload = this.processUploadedFiles(event);

      // Covers the case when dragging and dropping page elements inside the browser,
      // like links, images, etc.
      if (!this.state.allowDropOnWindow || !itemsToUpload.length || this.state.udwOpened) {
        return;
      }
      this.configRootNode.removeEventListener('drop', this.handleDropOnWindow, false);
      this.configRootNode.removeEventListener('dragover', this.preventDefaultAction, false);
      this.setState(function (state) {
        return _objectSpread(_objectSpread({}, state), {}, {
          itemsToUpload: itemsToUpload,
          popupVisible: true,
          allowDropOnWindow: false
        });
      });
    }
  }, {
    key: "extractDroppedFilesList",
    value: function extractDroppedFilesList(event) {
      var list;
      if (event.nativeEvent) {
        list = event.nativeEvent.dataTransfer || event.nativeEvent.target;
      } else {
        list = event.dataTransfer;
      }
      return list;
    }
  }, {
    key: "processUploadedFiles",
    value: function processUploadedFiles(event) {
      var list = this.extractDroppedFilesList(event);
      return Array.from(list.files).map(function (file) {
        return {
          id: Math.floor(Math.random() * Date.now()),
          file: file
        };
      });
    }
  }, {
    key: "preventDefaultAction",
    value: function preventDefaultAction(event) {
      event.preventDefault();
      event.stopPropagation();
    }
  }, {
    key: "renderBtn",
    value: function renderBtn() {
      if (!this.props.withUploadButton) {
        return null;
      }
      var Translator = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_3__.getTranslator)();
      var uploadDisabled = this.state.uploadDisabled;
      var label = Translator.trans(/* @Desc("Upload") */'multi_file_upload_open_btn.label', {}, 'ibexa_multi_file_upload');
      var isTriggeredBySubitems = this.props.triggerId === SUBITEMS_TRIGGER_ID;
      var buttonType = isTriggeredBySubitems ? _ids_components_components_Button__WEBPACK_IMPORTED_MODULE_6__.ButtonType.TertiaryAlt : _ids_components_components_Button__WEBPACK_IMPORTED_MODULE_6__.ButtonType.Secondary;
      return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_ids_components_components_Button__WEBPACK_IMPORTED_MODULE_6__.Button, {
        type: buttonType,
        size: _ids_components_components_Button__WEBPACK_IMPORTED_MODULE_6__.ButtonSize.Small,
        icon: "upload",
        onClick: this.showUploadPopup,
        disabled: uploadDisabled
      }, label);
    }
  }, {
    key: "addItemsToUpload",
    value: function addItemsToUpload(items) {
      this.setState(function (prevState) {
        var newItems = items.filter(function (item) {
          return !prevState.itemsToUpload.find(function (stateItem) {
            return stateItem.id === item.id;
          });
        });
        if (newItems.length) {
          return {
            itemsToUpload: [].concat(_toConsumableArray(prevState.itemsToUpload), _toConsumableArray(newItems))
          };
        }
      });
    }
  }, {
    key: "removeItemsToUpload",
    value: function removeItemsToUpload(items) {
      var itemsIds = items.map(function (item) {
        return item.id;
      });
      this.setState(function (prevState) {
        var itemsToUpload = prevState.itemsToUpload.filter(function (stateItem) {
          return !itemsIds.includes(stateItem.id);
        });
        if (itemsToUpload.length !== prevState.itemsToUpload.length) {
          return {
            itemsToUpload: itemsToUpload
          };
        }
      });
    }
  }, {
    key: "renderPopup",
    value: function renderPopup() {
      if (!this.state.popupVisible) {
        return null;
      }
      var Translator = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_3__.getTranslator)();
      var subtitle = Translator.trans(/* @Desc("Under %name%") */'multi_file_upload_popup.subtitle', {
        name: this.props.parentInfo.name
      }, 'ibexa_multi_file_upload');
      var attrs = _objectSpread(_objectSpread({}, this.props), {}, {
        subtitle: this.props.parentInfo.name ? subtitle : '',
        visible: true,
        onClose: this.hidePopup,
        onConfirm: this.confirmPopup,
        itemsToUpload: this.state.itemsToUpload,
        uploadedItems: this._itemsUploaded,
        onAfterUpload: this.handleAfterUpload,
        onAfterDelete: this.handleAfterDelete,
        preventDefaultAction: this.preventDefaultAction,
        processUploadedFiles: this.processUploadedFiles,
        addItemsToUpload: this.addItemsToUpload,
        removeItemsToUpload: this.removeItemsToUpload,
        contentCreatePermissionsConfig: this.props.contentCreatePermissionsConfig,
        enableUploadedItemEdit: this.props.triggerId === SUBITEMS_TRIGGER_ID
      });
      return /*#__PURE__*/(0,react_dom__WEBPACK_IMPORTED_MODULE_1__.createPortal)(/*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_components_upload_popup_upload_popup_component__WEBPACK_IMPORTED_MODULE_4__["default"], attrs), this.configRootNode);
    }
  }, {
    key: "render",
    value: function render() {
      return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
        className: "m-mfu"
      }, this.renderBtn(), this.renderPopup());
    }
  }]);
}(react__WEBPACK_IMPORTED_MODULE_0__.Component);

MultiFileUploadModule.propTypes = {
  adminUiConfig: prop_types__WEBPACK_IMPORTED_MODULE_2___default().shape({
    multiFileUpload: prop_types__WEBPACK_IMPORTED_MODULE_2___default().shape({
      defaultMappings: prop_types__WEBPACK_IMPORTED_MODULE_2___default().arrayOf((prop_types__WEBPACK_IMPORTED_MODULE_2___default().object)).isRequired,
      fallbackContentType: (prop_types__WEBPACK_IMPORTED_MODULE_2___default().object).isRequired,
      locationMappings: prop_types__WEBPACK_IMPORTED_MODULE_2___default().arrayOf((prop_types__WEBPACK_IMPORTED_MODULE_2___default().object)).isRequired,
      maxFileSize: (prop_types__WEBPACK_IMPORTED_MODULE_2___default().number).isRequired
    }).isRequired
  }).isRequired,
  parentInfo: prop_types__WEBPACK_IMPORTED_MODULE_2___default().shape({
    contentTypeIdentifier: (prop_types__WEBPACK_IMPORTED_MODULE_2___default().string).isRequired,
    locationPath: (prop_types__WEBPACK_IMPORTED_MODULE_2___default().string).isRequired,
    language: (prop_types__WEBPACK_IMPORTED_MODULE_2___default().string).isRequired,
    name: (prop_types__WEBPACK_IMPORTED_MODULE_2___default().string).isRequired
  }).isRequired,
  checkCanUpload: (prop_types__WEBPACK_IMPORTED_MODULE_2___default().func),
  createFileStruct: (prop_types__WEBPACK_IMPORTED_MODULE_2___default().func),
  deleteFile: (prop_types__WEBPACK_IMPORTED_MODULE_2___default().func),
  onPopupClose: (prop_types__WEBPACK_IMPORTED_MODULE_2___default().func),
  onPopupConfirm: (prop_types__WEBPACK_IMPORTED_MODULE_2___default().func),
  publishFile: (prop_types__WEBPACK_IMPORTED_MODULE_2___default().func),
  itemsToUpload: (prop_types__WEBPACK_IMPORTED_MODULE_2___default().array),
  withUploadButton: (prop_types__WEBPACK_IMPORTED_MODULE_2___default().bool),
  contentCreatePermissionsConfig: (prop_types__WEBPACK_IMPORTED_MODULE_2___default().object),
  contentTypesMap: (prop_types__WEBPACK_IMPORTED_MODULE_2___default().object).isRequired,
  currentLanguage: (prop_types__WEBPACK_IMPORTED_MODULE_2___default().string),
  triggerId: (prop_types__WEBPACK_IMPORTED_MODULE_2___default().string)
};
MultiFileUploadModule.defaultProps = {
  checkCanUpload: _services_multi_file_upload_service__WEBPACK_IMPORTED_MODULE_5__.checkCanUpload,
  createFileStruct: _services_multi_file_upload_service__WEBPACK_IMPORTED_MODULE_5__.createFileStruct,
  deleteFile: _services_multi_file_upload_service__WEBPACK_IMPORTED_MODULE_5__.deleteFile,
  onPopupClose: function onPopupClose() {},
  onPopupConfirm: function onPopupConfirm() {},
  publishFile: _services_multi_file_upload_service__WEBPACK_IMPORTED_MODULE_5__.publishFile,
  itemsToUpload: [],
  withUploadButton: true,
  currentLanguage: '',
  contentCreatePermissionsConfig: {},
  triggerId: SUBITEMS_TRIGGER_ID
};

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/multi-file-upload/services/multi.file.upload.service.js":
/*!*************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/multi-file-upload/services/multi.file.upload.service.js ***!
  \*************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   checkCanUpload: function() { return /* binding */ checkCanUpload; },
/* harmony export */   createFileStruct: function() { return /* binding */ createFileStruct; },
/* harmony export */   deleteFile: function() { return /* binding */ deleteFile; },
/* harmony export */   publishFile: function() { return /* binding */ publishFile; }
/* harmony export */ });
/* harmony import */ var _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @ibexa-admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper.js");
/* harmony import */ var _Resources_public_js_scripts_helpers_request_helper__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../../../../../Resources/public/js/scripts/helpers/request.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/request.helper.js");


var handleOnReadyStateChange = function handleOnReadyStateChange(xhr, onSuccess, onError) {
  if (xhr.readyState !== 4) {
    return;
  }
  if (xhr.status === 0 && xhr.statusText === '') {
    // request aborted
    return;
  }
  if (xhr.status >= 400 || !xhr.status) {
    onError(xhr);
    return;
  }
  onSuccess(JSON.parse(xhr.response));
};
var handleRequestResponse = function handleRequestResponse(response) {
  if (!response.ok) {
    throw Error(response.text());
  }
  return response;
};
var readFile = function readFile(file, resolve, reject) {
  var _this = this;
  this.addEventListener('load', function () {
    return resolve({
      fileReader: _this,
      file: file
    });
  }, false);
  this.addEventListener('error', function () {
    return reject();
  }, false);
  this.readAsDataURL(file);
};
var findFileTypeMapping = function findFileTypeMapping(mappings, file) {
  return mappings.find(function (item) {
    return item.mimeTypes.find(function (type) {
      return type === file.type;
    });
  });
};
var checkIsFileWithinMimeTypes = function checkIsFileWithinMimeTypes(mimeTypes, file) {
  return !!mimeTypes.find(function (type) {
    return type === file.type;
  });
};
var isMimeTypeAllowed = function isMimeTypeAllowed(mappings, file) {
  return !!findFileTypeMapping(mappings, file);
};
var checkFileTypeAllowed = function checkFileTypeAllowed(file, locationMapping, config) {
  return !locationMapping ? config.defaultMappings.some(function (mapping) {
    return checkIsFileWithinMimeTypes(mapping.mimeTypes, file);
  }) : isMimeTypeAllowed(locationMapping.mappings, file);
};
var detectContentTypeMapping = function detectContentTypeMapping(file, parentInfo, config) {
  var locationMapping = config.locationMappings.find(function (item) {
    return item.contentTypeIdentifier === parentInfo.contentTypeIdentifier;
  });
  var mappings = locationMapping ? locationMapping.mappings : config.defaultMappings;
  return findFileTypeMapping(mappings, file) || config.fallbackContentType;
};
var getContentTypeByIdentifier = function getContentTypeByIdentifier(identifier) {
  var _getRestInfo = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_0__.getRestInfo)(),
    instanceUrl = _getRestInfo.instanceUrl,
    token = _getRestInfo.token,
    siteaccess = _getRestInfo.siteaccess,
    accessToken = _getRestInfo.accessToken;
  var request = new Request("".concat(instanceUrl, "/api/ibexa/v2/content/types?identifier=").concat(identifier), {
    method: 'GET',
    headers: (0,_Resources_public_js_scripts_helpers_request_helper__WEBPACK_IMPORTED_MODULE_1__.getRequestHeaders)({
      token: token,
      siteaccess: siteaccess,
      accessToken: accessToken,
      extraHeaders: {
        Accept: 'application/vnd.ibexa.api.ContentTypeInfoList+json'
      }
    }),
    credentials: 'same-origin',
    mode: (0,_Resources_public_js_scripts_helpers_request_helper__WEBPACK_IMPORTED_MODULE_1__.getRequestMode)({
      instanceUrl: instanceUrl
    })
  });
  return fetch(request).then(handleRequestResponse);
};
var getFieldDefinitionByIdentifier = function getFieldDefinitionByIdentifier(contentTypeId, fieldIdentifier) {
  var _getRestInfo2 = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_0__.getRestInfo)(),
    instanceUrl = _getRestInfo2.instanceUrl,
    token = _getRestInfo2.token,
    siteaccess = _getRestInfo2.siteaccess,
    accessToken = _getRestInfo2.accessToken;
  var request = new Request("".concat(instanceUrl, "/api/ibexa/v2/content/types/").concat(contentTypeId, "/fieldDefinition/").concat(fieldIdentifier), {
    method: 'GET',
    headers: (0,_Resources_public_js_scripts_helpers_request_helper__WEBPACK_IMPORTED_MODULE_1__.getRequestHeaders)({
      token: token,
      siteaccess: siteaccess,
      accessToken: accessToken,
      extraHeaders: {
        Accept: 'application/vnd.ibexa.api.FieldDefinition+json'
      }
    }),
    credentials: 'same-origin',
    mode: (0,_Resources_public_js_scripts_helpers_request_helper__WEBPACK_IMPORTED_MODULE_1__.getRequestMode)({
      instanceUrl: instanceUrl
    })
  });
  return fetch(request).then(handleRequestResponse);
};
var prepareStruct = function prepareStruct(_ref, data, contentErrorCallback) {
  var parentInfo = _ref.parentInfo,
    config = _ref.config,
    languageCode = _ref.languageCode;
  var Translator = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_0__.getTranslator)();
  var parentLocation = "/api/ibexa/v2/content/locations".concat(parentInfo.locationPath);
  parentLocation = parentLocation.endsWith('/') ? parentLocation.slice(0, -1) : parentLocation;
  var mapping = detectContentTypeMapping(data.file, parentInfo, config.multiFileUpload);
  return getContentTypeByIdentifier(mapping.contentTypeIdentifier).then(function (response) {
    return response.json();
  }).catch(function () {
    contentErrorCallback(Translator.trans(/* @Desc("Cannot get content type by identifier") */'cannot_get_content_type_identifier.message', {}, 'ibexa_multi_file_upload'));
  }).then(function (response) {
    var splitedFileNameNoExtension = data.file.name.split('.').slice(0, -1);
    var nameFieldValue = splitedFileNameNoExtension.join(' ');
    var fileValue = {
      fileName: data.file.name,
      data: data.fileReader.result.replace(/^.*;base64,/, '')
    };
    var contentType = response.ContentTypeInfoList.ContentType[0];
    var contentFieldIdentifier = mapping.contentFieldIdentifier;
    return getFieldDefinitionByIdentifier(contentType.id, contentFieldIdentifier).then(function (parsedResponse) {
      return parsedResponse.json();
    }).catch(function () {
      contentErrorCallback(Translator.trans(/* @Desc("Cannot get content type by identifier") */'cannot_get_content_type_identifier.message', {}, 'ibexa_multi_file_upload'));
    }).then(function (parsedResponse) {
      var fieldDefinition = parsedResponse.FieldDefinition;
      if (fieldDefinition.fieldType === 'ibexa_image') {
        fileValue.alternativeText = data.file.name;
      }
      var fields = [{
        fieldDefinitionIdentifier: mapping.nameFieldIdentifier,
        fieldValue: nameFieldValue
      }, {
        fieldDefinitionIdentifier: contentFieldIdentifier,
        fieldValue: fileValue
      }];
      var struct = {
        ContentCreate: {
          ContentType: {
            _href: contentType._href
          },
          mainLanguageCode: languageCode !== null && languageCode !== void 0 ? languageCode : parentInfo.language,
          LocationCreate: {
            ParentLocation: {
              _href: parentLocation
            },
            sortField: 'PATH',
            sortOrder: 'ASC'
          },
          Section: null,
          alwaysAvailable: true,
          remoteId: null,
          modificationDate: new Date().toISOString(),
          fields: {
            field: fields
          }
        }
      };
      return struct;
    }).catch(function () {
      contentErrorCallback(Translator.trans(/* @Desc("Cannot create content structure") */'cannot_create_content_structure.message', {}, 'ibexa_multi_file_upload'));
    });
  }).catch(function () {
    contentErrorCallback(Translator.trans(/* @Desc("Cannot create content structure") */'cannot_create_content_structure.message', {}, 'ibexa_multi_file_upload'));
  });
};
var createDraft = function createDraft(struct, requestEventHandlers) {
  var _getRestInfo3 = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_0__.getRestInfo)(),
    instanceUrl = _getRestInfo3.instanceUrl,
    token = _getRestInfo3.token,
    siteaccess = _getRestInfo3.siteaccess,
    accessToken = _getRestInfo3.accessToken;
  var xhr = new XMLHttpRequest();
  var body = JSON.stringify(struct);
  var headers = (0,_Resources_public_js_scripts_helpers_request_helper__WEBPACK_IMPORTED_MODULE_1__.getRequestHeaders)({
    token: token,
    siteaccess: siteaccess,
    accessToken: accessToken,
    extraHeaders: {
      Accept: 'application/vnd.ibexa.api.Content+json',
      'Content-Type': 'application/vnd.ibexa.api.ContentCreate+json'
    }
  });
  return new Promise(function (resolve, reject) {
    xhr.open('POST', "".concat(instanceUrl, "/api/ibexa/v2/content/objects"), true);
    xhr.onreadystatechange = handleOnReadyStateChange.bind(null, xhr, resolve, reject);
    if (requestEventHandlers && Object.keys(requestEventHandlers).length) {
      var uploadEvents = requestEventHandlers.upload;
      if (uploadEvents && Object.keys(uploadEvents).length) {
        xhr.upload.onabort = uploadEvents.onabort;
        xhr.upload.onerror = reject;
        xhr.upload.onload = uploadEvents.onload;
        xhr.upload.onprogress = uploadEvents.onprogress;
        xhr.upload.ontimeout = uploadEvents.ontimeout;
      }
      xhr.onerror = reject;
      xhr.onloadstart = requestEventHandlers.onloadstart;
    }
    for (var headerType in headers) {
      if (Object.prototype.hasOwnProperty.call(headers, headerType)) {
        xhr.setRequestHeader(headerType, headers[headerType]);
      }
    }
    xhr.send(body);
  });
};
var publishDraft = function publishDraft(data) {
  if (!(data !== null && data !== void 0 && data.Content)) {
    return Promise.reject('Cannot publish content based on an uploaded file');
  }
  var _getRestInfo4 = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_0__.getRestInfo)(),
    instanceUrl = _getRestInfo4.instanceUrl,
    token = _getRestInfo4.token,
    siteaccess = _getRestInfo4.siteaccess,
    accessToken = _getRestInfo4.accessToken;
  var request = new Request("".concat(instanceUrl).concat(data.Content.CurrentVersion.Version._href), {
    method: 'POST',
    headers: (0,_Resources_public_js_scripts_helpers_request_helper__WEBPACK_IMPORTED_MODULE_1__.getRequestHeaders)({
      token: token,
      siteaccess: siteaccess,
      accessToken: accessToken,
      extraHeaders: {
        'X-HTTP-Method-Override': 'PUBLISH'
      }
    }),
    mode: (0,_Resources_public_js_scripts_helpers_request_helper__WEBPACK_IMPORTED_MODULE_1__.getRequestMode)({
      instanceUrl: instanceUrl
    }),
    credentials: 'same-origin'
  });
  return fetch(request).then(handleRequestResponse);
};
var canCreateContent = function canCreateContent(file, parentInfo, config) {
  if (!Object.prototype.hasOwnProperty.call(config, 'contentCreatePermissionsConfig') || !config.contentCreatePermissionsConfig) {
    return true;
  }
  var contentTypeConfig = detectContentTypeMapping(file, parentInfo, config);
  return config.contentCreatePermissionsConfig[contentTypeConfig.contentTypeIdentifier];
};
var getMaxFileSize = function getMaxFileSize(file, parentInfo, config) {
  var _detectContentTypeMap = detectContentTypeMapping(file, parentInfo, config),
    contentMaxFileSize = _detectContentTypeMap.maxFileSize;
  return contentMaxFileSize || config.maxFileSize;
};
var checkCanUpload = function checkCanUpload(file, parentInfo, config, errorCallback) {
  var errorMsgs = [];
  var Translator = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_0__.getTranslator)();
  var locationMapping = config.locationMappings.find(function (item) {
    return item.contentTypeIdentifier === parentInfo.contentTypeIdentifier;
  });
  var maxFileSize = getMaxFileSize(file, parentInfo, config);
  if (!canCreateContent(file, parentInfo, config)) {
    errorMsgs.push(Translator.trans(/* @Desc("You don’t have permission to create this content item.") */'disallowed_content_type.message', {}, 'ibexa_multi_file_upload'));
  }
  if (!checkFileTypeAllowed(file, locationMapping, config)) {
    errorMsgs.push(Translator.trans(/* @Desc("File type is not allowed")*/'disallowed_type.message', {}, 'ibexa_multi_file_upload'));
  }
  if (file.size > maxFileSize) {
    errorMsgs.push(Translator.trans(/* @Desc("File size is not allowed") */'disallowed_size.message', {}, 'ibexa_multi_file_upload'));
  }
  if (errorMsgs.length) {
    errorCallback(errorMsgs);
    return false;
  }
  return true;
};
var createFileStruct = function createFileStruct(file, params, contentErrorCallback) {
  return new Promise(readFile.bind(new FileReader(), file)).then(function (fileData) {
    return prepareStruct(params, fileData, contentErrorCallback);
  });
};
var publishFile = function publishFile(data, requestEventHandlers, successCallback, contentErrorCallback) {
  createDraft(data, requestEventHandlers).then(publishDraft).then(successCallback).catch(function () {
    var Translator = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_0__.getTranslator)();
    contentErrorCallback(Translator.trans(/* @Desc("An error occurred while publishing a file") */'general.error.message', {}, 'ibexa_multi_file_upload'));
  });
};
var deleteFile = function deleteFile(struct, callback, contentErrorCallback) {
  var _getRestInfo5 = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_0__.getRestInfo)(),
    instanceUrl = _getRestInfo5.instanceUrl,
    token = _getRestInfo5.token,
    siteaccess = _getRestInfo5.siteaccess,
    accessToken = _getRestInfo5.accessToken;
  var request = new Request("".concat(instanceUrl).concat(struct.Content._href), {
    method: 'DELETE',
    headers: (0,_Resources_public_js_scripts_helpers_request_helper__WEBPACK_IMPORTED_MODULE_1__.getRequestHeaders)({
      token: token,
      siteaccess: siteaccess,
      accessToken: accessToken
    }),
    mode: (0,_Resources_public_js_scripts_helpers_request_helper__WEBPACK_IMPORTED_MODULE_1__.getRequestMode)({
      instanceUrl: instanceUrl
    }),
    credentials: 'same-origin'
  });
  fetch(request).then(handleRequestResponse).then(callback).catch(function () {
    var Translator = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_0__.getTranslator)();
    contentErrorCallback(Translator.trans(/* @Desc("An error occurred while deleting a file") */'delete.error.message', {}, 'ibexa_multi_file_upload'));
  });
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
;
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
;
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
;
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
;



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
/* harmony import */ var _common_design_system_design_system_provider__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../common/design-system/design.system.provider */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/design-system/design.system.provider.js");
/* harmony import */ var _common_helpers_deep_clone_helper__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ../common/helpers/deep.clone.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/helpers/deep.clone.helper.js");
/* harmony import */ var _common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ../common/helpers/css.class.names */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/helpers/css.class.names.js");
/* harmony import */ var _hooks_useLoadedLocationsReducer__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! ./hooks/useLoadedLocationsReducer */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/hooks/useLoadedLocationsReducer.js");
/* harmony import */ var _hooks_useSelectedLocationsReducer__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! ./hooks/useSelectedLocationsReducer */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/hooks/useSelectedLocationsReducer.js");
/* harmony import */ var _services_universal_discovery_service__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! ./services/universal.discovery.service */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/services/universal.discovery.service.js");
/* harmony import */ var _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_tooltips_helper__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(/*! @ibexa-admin-ui/src/bundle/Resources/public/js/scripts/helpers/tooltips.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/tooltips.helper.js");
/* harmony import */ var _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(/*! @ibexa-admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper.js");
/* harmony import */ var _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_icon_helper__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__(/*! @ibexa-admin-ui/src/bundle/Resources/public/js/scripts/helpers/icon.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/icon.helper.js");
/* harmony import */ var _ids_components_context_Assets__WEBPACK_IMPORTED_MODULE_12__ = __webpack_require__(/*! @ids-components/context/Assets */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/context/Assets/index.js");
/* harmony import */ var _ids_components_context_Assets__WEBPACK_IMPORTED_MODULE_12___default = /*#__PURE__*/__webpack_require__.n(_ids_components_context_Assets__WEBPACK_IMPORTED_MODULE_12__);
/* harmony import */ var _ids_components_context_Translator__WEBPACK_IMPORTED_MODULE_13__ = __webpack_require__(/*! @ids-components/context/Translator */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/context/Translator/index.js");
/* harmony import */ var _ids_components_context_Translator__WEBPACK_IMPORTED_MODULE_13___default = /*#__PURE__*/__webpack_require__.n(_ids_components_context_Translator__WEBPACK_IMPORTED_MODULE_13__);
/* harmony import */ var _hooks_useSelectedItemsReducer__WEBPACK_IMPORTED_MODULE_14__ = __webpack_require__(/*! ./hooks/useSelectedItemsReducer */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/hooks/useSelectedItemsReducer.js");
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
;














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
    var Translator = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_10__.getTranslator)();
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
      className: "c-simple-dropdown__option-label"
    }, Translator.trans(/* @Desc("Date") */'sorting.date.label', {}, 'ibexa_universal_discovery_widget'), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_common_icon_icon__WEBPACK_IMPORTED_MODULE_2__["default"], {
      name: "arrow-left",
      extraClasses: "c-simple-dropdown__arrow-down ibexa-icon--tiny-small"
    }));
  },
  selectedLabel: function selectedLabel() {
    var Translator = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_10__.getTranslator)();
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
      className: "c-simple-dropdown__option-label"
    }, Translator.trans(/* @Desc("Sort by date") */'sorting.date.selected_label', {}, 'ibexa_universal_discovery_widget'), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_common_icon_icon__WEBPACK_IMPORTED_MODULE_2__["default"], {
      name: "arrow-left",
      extraClasses: "c-simple-dropdown__arrow-down ibexa-icon--tiny-small"
    }));
  },
  sortClause: 'DatePublished',
  sortOrder: 'ascending'
}, {
  value: 'date:desc',
  getLabel: function getLabel() {
    var Translator = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_10__.getTranslator)();
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
      className: "c-simple-dropdown__option-label"
    }, Translator.trans(/* @Desc("Date") */'sorting.date.label', {}, 'ibexa_universal_discovery_widget'), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_common_icon_icon__WEBPACK_IMPORTED_MODULE_2__["default"], {
      name: "arrow-left",
      extraClasses: "c-simple-dropdown__arrow-up ibexa-icon--tiny-small"
    }));
  },
  selectedLabel: function selectedLabel() {
    var Translator = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_10__.getTranslator)();
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
      className: "c-simple-dropdown__option-label"
    }, Translator.trans(/* @Desc("Sort by date") */'sorting.date.selected_label', {}, 'ibexa_universal_discovery_widget'), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_common_icon_icon__WEBPACK_IMPORTED_MODULE_2__["default"], {
      name: "arrow-left",
      extraClasses: "c-simple-dropdown__arrow-up ibexa-icon--tiny-small"
    }));
  },
  sortClause: 'DatePublished',
  sortOrder: 'descending'
}, {
  value: 'name:asc',
  getLabel: function getLabel() {
    var Translator = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_10__.getTranslator)();
    return Translator.trans(/* @Desc("Name A-Z") */'sorting.name.asc.label', {}, 'ibexa_universal_discovery_widget');
  },
  selectedLabel: function selectedLabel() {
    var Translator = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_10__.getTranslator)();
    return Translator.trans(/* @Desc("Sort by name A-Z") */'sorting.name.asc.selected_label', {}, 'ibexa_universal_discovery_widget');
  },
  sortClause: 'ContentName',
  sortOrder: 'ascending'
}, {
  value: 'name:desc',
  getLabel: function getLabel() {
    var Translator = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_10__.getTranslator)();
    return Translator.trans(/* @Desc("Name Z-A") */'sorting.name.desc.label', {}, 'ibexa_universal_discovery_widget');
  },
  selectedLabel: function selectedLabel() {
    var Translator = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_10__.getTranslator)();
    return Translator.trans(/* @Desc("Sort by name Z-A") */'sorting.name.desc.selected_label', {}, 'ibexa_universal_discovery_widget');
  },
  sortClause: 'ContentName',
  sortOrder: 'descending'
}];
var VIEWS = [{
  value: 'finder',
  iconName: 'panels',
  getLabel: function getLabel() {
    var Translator = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_10__.getTranslator)();
    return Translator.trans(/* @Desc("Panels view") */'sorting.panels.view', {}, 'ibexa_universal_discovery_widget');
  }
}, {
  value: 'grid',
  iconName: 'view-grid',
  getLabel: function getLabel() {
    var Translator = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_10__.getTranslator)();
    return Translator.trans(/* @Desc("Grid view") */'sorting.grid.view', {}, 'ibexa_universal_discovery_widget');
  }
}, {
  value: 'tree',
  iconName: 'content-tree',
  getLabel: function getLabel() {
    var Translator = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_10__.getTranslator)();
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
  var Translator = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_10__.getTranslator)();
  var adminUiConfig = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_10__.getAdminUiConfig)();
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
  var _useLoadedLocationsRe = (0,_hooks_useLoadedLocationsReducer__WEBPACK_IMPORTED_MODULE_6__.useLoadedLocationsReducer)([{
      parentLocationId: rootLocationId,
      subitems: []
    }]),
    _useLoadedLocationsRe2 = _slicedToArray(_useLoadedLocationsRe, 2),
    loadedLocationsMap = _useLoadedLocationsRe2[0],
    dispatchLoadedLocationsAction = _useLoadedLocationsRe2[1];
  var _useSelectedLocations = (0,_hooks_useSelectedLocationsReducer__WEBPACK_IMPORTED_MODULE_7__.useSelectedLocationsReducer)(),
    _useSelectedLocations2 = _slicedToArray(_useSelectedLocations, 2),
    selectedLocationsState = _useSelectedLocations2[0],
    dispatchSelectedLocationsAction = _useSelectedLocations2[1];
  var _useSelectedItemsRedu = (0,_hooks_useSelectedItemsReducer__WEBPACK_IMPORTED_MODULE_14__.useSelectedItemsReducer)({
      isMultiple: multiple,
      multipleItemsLimit: multipleItemsLimit
    }),
    selectedItems = _useSelectedItemsRedu.selectedItems,
    dispatchSelectedItemsAction = _useSelectedItemsRedu.dispatchSelectedItemsAction;
  var activeTabConfig = tabs.find(function (tab) {
    return tab.id === currentActiveTab;
  });
  var Tab = activeTabConfig.component;
  var className = (0,_common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_5__.createCssClassNames)({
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
      ;(0,_services_universal_discovery_service__WEBPACK_IMPORTED_MODULE_8__.loadLocationsWithPermissions)(_objectSpread(_objectSpread({}, restInfo), {}, {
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
      (0,_services_universal_discovery_service__WEBPACK_IMPORTED_MODULE_8__.loadContentInfo)(_objectSpread(_objectSpread({}, restInfo), {}, {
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
      var clonedSelectedLocation = (0,_common_helpers_deep_clone_helper__WEBPACK_IMPORTED_MODULE_4__["default"])(selection);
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
        var clonedLocation = (0,_common_helpers_deep_clone_helper__WEBPACK_IMPORTED_MODULE_4__["default"])(selectedItem.location);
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
    (0,_services_universal_discovery_service__WEBPACK_IMPORTED_MODULE_8__.loadContentTypes)(restInfo, handleLoadContentTypes);
    document.body.dispatchEvent(new CustomEvent('ibexa-udw-opened'));
    (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_tooltips_helper__WEBPACK_IMPORTED_MODULE_9__.parse)(document.querySelector('.c-udw-tab'));
    return function () {
      document.body.dispatchEvent(new CustomEvent('ibexa-udw-closed'));
      (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_tooltips_helper__WEBPACK_IMPORTED_MODULE_9__.hideAll)();
    };
  }, []);
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(function () {
    if (!selectedLocations.length) {
      return;
    }
    ;(0,_services_universal_discovery_service__WEBPACK_IMPORTED_MODULE_8__.findLocationsById)(_objectSpread(_objectSpread({}, restInfo), {}, {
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
      var clonedSelectedLocation = (0,_common_helpers_deep_clone_helper__WEBPACK_IMPORTED_MODULE_4__["default"])(selectedLocationsState);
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
    if (!startingLocationId || startingLocationId === _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_10__.SYSTEM_ROOT_LOCATION_ID || startingLocationId === rootLocationId) {
      return;
    }
    ;(0,_services_universal_discovery_service__WEBPACK_IMPORTED_MODULE_8__.loadAccordionData)(_objectSpread(_objectSpread({}, restInfo), {}, {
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
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_ids_components_context_Assets__WEBPACK_IMPORTED_MODULE_12__.AssetsProvider, {
    value: {
      getIconPath: _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_icon_helper__WEBPACK_IMPORTED_MODULE_11__.getIconPath
    }
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_ids_components_context_Translator__WEBPACK_IMPORTED_MODULE_13__.TranslatorProvider, {
    value: (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_10__.getTranslator)()
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_common_design_system_design_system_provider__WEBPACK_IMPORTED_MODULE_3__["default"], null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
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
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(Tab, null))))))))))))))))))))))))))))))))))))))))));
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
/******/ var __webpack_exec__ = function(moduleId) { return __webpack_require__(moduleId); }
/******/ var __webpack_exports__ = (__webpack_exec__("./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/multi-file-upload/config.loader.js"));
/******/ }
]);