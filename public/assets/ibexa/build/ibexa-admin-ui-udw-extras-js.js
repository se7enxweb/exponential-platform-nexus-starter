"use strict";
(self["webpackChunk"] = self["webpackChunk"] || []).push([["ibexa-admin-ui-udw-extras-js"],{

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

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/Checkbox/CheckboxField/CheckboxField.js":
/*!*****************************************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/Checkbox/CheckboxField/CheckboxField.js ***!
  \*****************************************************************************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {



function _typeof(o) {
  "@babel/helpers - typeof";

  return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) {
    return typeof o;
  } : function (o) {
    return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o;
  }, _typeof(o);
}
Object.defineProperty(exports, "__esModule", ({
  value: true
}));
exports.CheckboxFieldStateful = exports.CheckboxField = void 0;
var _react = _interopRequireWildcard(__webpack_require__(/*! react */ "react"));
var _BaseChoiceInputField = __webpack_require__(/*! ../../../partials/BaseChoiceInputField */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/partials/BaseChoiceInputField/index.js");
var _CheckboxInput = __webpack_require__(/*! ../CheckboxInput */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/Checkbox/CheckboxInput/index.js");
var _idsCore = __webpack_require__(/*! @ids-core */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-core/dist/index.js");
var _withStateChecked = __webpack_require__(/*! ../../../hoc/withStateChecked */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/hoc/withStateChecked.js");
var _excluded = ["className", "label", "inputWrapperClassName", "labelClassName"];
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
var CheckboxField = exports.CheckboxField = function CheckboxField(_ref) {
  var _ref$className = _ref.className,
    className = _ref$className === void 0 ? '' : _ref$className,
    label = _ref.label,
    _ref$inputWrapperClas = _ref.inputWrapperClassName,
    inputWrapperClassName = _ref$inputWrapperClas === void 0 ? '' : _ref$inputWrapperClas,
    _ref$labelClassName = _ref.labelClassName,
    labelClassName = _ref$labelClassName === void 0 ? '' : _ref$labelClassName,
    inputProps = _objectWithoutProperties(_ref, _excluded);
  var fieldClassName = (0, _idsCore.createCssClassNames)(_defineProperty({
    'ids-checkbox-field': true
  }, className, !!className));
  var renderInput = (0, _react.useCallback)(function () {
    return /*#__PURE__*/_react["default"].createElement(_CheckboxInput.CheckboxInput, inputProps);
  }, [inputProps]);
  return /*#__PURE__*/_react["default"].createElement(_BaseChoiceInputField.BaseChoiceInputField, {
    className: fieldClassName,
    id: inputProps.id,
    inputWrapperClassName: inputWrapperClassName,
    labelClassName: labelClassName,
    renderInput: renderInput
  }, label);
};
var CheckboxFieldStateful = exports.CheckboxFieldStateful = (0, _withStateChecked.withStateChecked)(CheckboxField);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/Checkbox/CheckboxField/CheckboxField.types.js":
/*!***********************************************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/Checkbox/CheckboxField/CheckboxField.types.js ***!
  \***********************************************************************************************************************************************************/
/***/ (function(__unused_webpack_module, exports) {



Object.defineProperty(exports, "__esModule", ({
  value: true
}));

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/Checkbox/CheckboxField/index.js":
/*!*********************************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/Checkbox/CheckboxField/index.js ***!
  \*********************************************************************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {



Object.defineProperty(exports, "__esModule", ({
  value: true
}));
var _CheckboxField = __webpack_require__(/*! ./CheckboxField */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/Checkbox/CheckboxField/CheckboxField.js");
Object.keys(_CheckboxField).forEach(function (key) {
  if (key === "default" || key === "__esModule") return;
  if (key in exports && exports[key] === _CheckboxField[key]) return;
  Object.defineProperty(exports, key, {
    enumerable: true,
    get: function get() {
      return _CheckboxField[key];
    }
  });
});
var _CheckboxField2 = __webpack_require__(/*! ./CheckboxField.types */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/Checkbox/CheckboxField/CheckboxField.types.js");
Object.keys(_CheckboxField2).forEach(function (key) {
  if (key === "default" || key === "__esModule") return;
  if (key in exports && exports[key] === _CheckboxField2[key]) return;
  Object.defineProperty(exports, key, {
    enumerable: true,
    get: function get() {
      return _CheckboxField2[key];
    }
  });
});

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/Checkbox/CheckboxInput/CheckboxInput.js":
/*!*****************************************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/Checkbox/CheckboxInput/CheckboxInput.js ***!
  \*****************************************************************************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {



function _typeof(o) {
  "@babel/helpers - typeof";

  return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) {
    return typeof o;
  } : function (o) {
    return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o;
  }, _typeof(o);
}
Object.defineProperty(exports, "__esModule", ({
  value: true
}));
exports.CheckboxInputStateful = exports.CheckboxInput = void 0;
var _react = _interopRequireDefault(__webpack_require__(/*! react */ "react"));
var _BaseChoiceInput = __webpack_require__(/*! ../../../partials/BaseChoiceInput */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/partials/BaseChoiceInput/index.js");
var _idsCore = __webpack_require__(/*! @ids-core */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-core/dist/index.js");
var _withStateChecked = __webpack_require__(/*! ../../../hoc/withStateChecked */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/hoc/withStateChecked.js");
var _excluded = ["className", "indeterminate"];
function _interopRequireDefault(e) {
  return e && e.__esModule ? e : {
    "default": e
  };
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
var CheckboxInput = exports.CheckboxInput = function CheckboxInput(_ref) {
  var _ref$className = _ref.className,
    className = _ref$className === void 0 ? '' : _ref$className,
    _ref$indeterminate = _ref.indeterminate,
    indeterminate = _ref$indeterminate === void 0 ? false : _ref$indeterminate,
    restProps = _objectWithoutProperties(_ref, _excluded);
  var checkboxClassName = (0, _idsCore.createCssClassNames)(_defineProperty(_defineProperty({}, className, !!className), 'ids-input--indeterminate', indeterminate));
  return /*#__PURE__*/_react["default"].createElement(_BaseChoiceInput.BaseChoiceInput, _extends({
    className: checkboxClassName,
    ref: function ref(node) {
      if (node) {
        node.indeterminate = indeterminate; // eslint-disable-line no-param-reassign
      }
    },
    type: "checkbox"
  }, restProps));
};
var CheckboxInputStateful = exports.CheckboxInputStateful = (0, _withStateChecked.withStateChecked)(CheckboxInput);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/Checkbox/CheckboxInput/CheckboxInput.types.js":
/*!***********************************************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/Checkbox/CheckboxInput/CheckboxInput.types.js ***!
  \***********************************************************************************************************************************************************/
/***/ (function(__unused_webpack_module, exports) {



Object.defineProperty(exports, "__esModule", ({
  value: true
}));

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/Checkbox/CheckboxInput/index.js":
/*!*********************************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/Checkbox/CheckboxInput/index.js ***!
  \*********************************************************************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {



Object.defineProperty(exports, "__esModule", ({
  value: true
}));
var _CheckboxInput = __webpack_require__(/*! ./CheckboxInput */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/Checkbox/CheckboxInput/CheckboxInput.js");
Object.keys(_CheckboxInput).forEach(function (key) {
  if (key === "default" || key === "__esModule") return;
  if (key in exports && exports[key] === _CheckboxInput[key]) return;
  Object.defineProperty(exports, key, {
    enumerable: true,
    get: function get() {
      return _CheckboxInput[key];
    }
  });
});
var _CheckboxInput2 = __webpack_require__(/*! ./CheckboxInput.types */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/Checkbox/CheckboxInput/CheckboxInput.types.js");
Object.keys(_CheckboxInput2).forEach(function (key) {
  if (key === "default" || key === "__esModule") return;
  if (key in exports && exports[key] === _CheckboxInput2[key]) return;
  Object.defineProperty(exports, key, {
    enumerable: true,
    get: function get() {
      return _CheckboxInput2[key];
    }
  });
});

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/Checkbox/CheckboxesListField/CheckboxesListField.js":
/*!*****************************************************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/Checkbox/CheckboxesListField/CheckboxesListField.js ***!
  \*****************************************************************************************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {



Object.defineProperty(exports, "__esModule", ({
  value: true
}));
exports.CheckboxesListFieldStateful = exports.CheckboxesListField = void 0;
var _react = _interopRequireWildcard(__webpack_require__(/*! react */ "react"));
var _BaseInputsList = __webpack_require__(/*! ../../../partials/BaseInputsList */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/partials/BaseInputsList/index.js");
var _CheckboxField = __webpack_require__(/*! ../CheckboxField */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/Checkbox/CheckboxField/index.js");
var _HelperText = __webpack_require__(/*! ../../HelperText */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/HelperText/index.js");
var _idsCore = __webpack_require__(/*! @ids-core */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-core/dist/index.js");
var _withStateValue = __webpack_require__(/*! ../../../hoc/withStateValue */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/hoc/withStateValue.js");
var _CheckboxesListField = __webpack_require__(/*! ./CheckboxesListField.types */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/Checkbox/CheckboxesListField/CheckboxesListField.types.js");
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
function _extends() {
  return _extends = Object.assign ? Object.assign.bind() : function (n) {
    for (var e = 1; e < arguments.length; e++) {
      var t = arguments[e];
      for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]);
    }
    return n;
  }, _extends.apply(null, arguments);
}
function _toConsumableArray(r) {
  var a = _iterableToArray(r);
  return a === r ? _arrayLikeToArray(r) : a || _unsupportedIterableToArray(r) || _nonIterableSpread();
}
function _nonIterableSpread() {
  throw new TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.");
}
function _unsupportedIterableToArray(r, a) {
  if (r) {
    if ("string" == typeof r) return _arrayLikeToArray(r, a);
    var t = {}.toString.call(r).slice(8, -1);
    return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0;
  }
}
function _iterableToArray(r) {
  var e = "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"];
  if (Array.isArray(r) && (null == e || e === ("undefined" != typeof Symbol && [][Symbol.iterator]) || e === []["@@iterator"])) return r;
  if (null != e) {
    for (var t, o = [], a = e.call(r); !(t = a.next()).done;) o.push(t.value);
    return o;
  }
}
function _arrayLikeToArray(r, a) {
  (null == a || a > r.length) && (a = r.length);
  for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e];
  return n;
}
function ownKeys(e, r) {
  var t = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var o = Object.getOwnPropertySymbols(e);
    r && (o = o.filter(function (r) {
      return Object.getOwnPropertyDescriptor(e, r).enumerable;
    })), t.push.apply(t, o);
  }
  return t;
}
function _objectSpread(e) {
  for (var r = 1; r < arguments.length; r++) {
    var t = null != arguments[r] ? arguments[r] : {};
    r % 2 ? ownKeys(Object(t), !0).forEach(function (r) {
      _defineProperty(e, r, t[r]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys(Object(t)).forEach(function (r) {
      Object.defineProperty(e, r, Object.getOwnPropertyDescriptor(t, r));
    });
  }
  return e;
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
var CheckboxesListField = exports.CheckboxesListField = function CheckboxesListField(_ref) {
  var _ref$className = _ref.className,
    className = _ref$className === void 0 ? '' : _ref$className,
    _ref$direction = _ref.direction,
    direction = _ref$direction === void 0 ? _CheckboxesListField.CheckboxesListFieldDirection.Vertical : _ref$direction,
    helperText = _ref.helperText,
    _ref$helperTextExtra = _ref.helperTextExtra,
    helperTextExtra = _ref$helperTextExtra === void 0 ? {} : _ref$helperTextExtra,
    id = _ref.id,
    items = _ref.items,
    label = _ref.label,
    _ref$labelExtra = _ref.labelExtra,
    labelExtra = _ref$labelExtra === void 0 ? {} : _ref$labelExtra,
    name = _ref.name,
    _ref$onChange = _ref.onChange,
    _onChange = _ref$onChange === void 0 ? function () {
      return undefined;
    } : _ref$onChange,
    _ref$required = _ref.required,
    required = _ref$required === void 0 ? false : _ref$required,
    _ref$value = _ref.value,
    value = _ref$value === void 0 ? [] : _ref$value;
  var componentClassName = (0, _idsCore.createCssClassNames)(_defineProperty({
    'ids-checkboxes-list-field': true
  }, className, !!className));
  var helperTextProps = _objectSpread({
    children: helperText,
    type: _HelperText.HelperTextType.Default
  }, helperTextExtra);
  var labelProps = _objectSpread({
    children: label,
    error: false,
    htmlFor: id,
    required: required
  }, labelExtra);
  var addOrRemoveItem = (0, _react.useCallback)(function (itemValue, itemAdded) {
    if (itemAdded) {
      return [].concat(_toConsumableArray(value), [itemValue]);
    }
    return value.filter(function (checkedValue) {
      return checkedValue !== itemValue;
    });
  }, [value]);
  var renderItem = (0, _react.useCallback)(function (item) {
    return /*#__PURE__*/_react["default"].createElement(_CheckboxField.CheckboxField, _extends({}, item, {
      checked: value.includes(item.value),
      key: item.id,
      name: name,
      onChange: function onChange() {
        var _item$onChange;
        for (var _len = arguments.length, args = new Array(_len), _key = 0; _key < _len; _key++) {
          args[_key] = arguments[_key];
        }
        var itemAdded = args[0];
        var nextValue = addOrRemoveItem(item.value, itemAdded);
        var actionPerformed = itemAdded ? _CheckboxesListField.CheckboxesListFieldAction.Check : _CheckboxesListField.CheckboxesListFieldAction.Uncheck;
        _onChange(nextValue, item.value, actionPerformed);
        (_item$onChange = item.onChange) === null || _item$onChange === void 0 || _item$onChange.call.apply(_item$onChange, [item].concat(args));
      }
    }));
  }, [addOrRemoveItem, name, _onChange, value]);
  return /*#__PURE__*/_react["default"].createElement(_BaseInputsList.BaseInputsList, {
    className: componentClassName,
    direction: direction,
    helperTextProps: helperTextProps,
    items: items,
    labelProps: labelProps,
    renderItem: renderItem
  });
};
var CheckboxesListFieldStateful = exports.CheckboxesListFieldStateful = (0, _withStateValue.withStateValue)(CheckboxesListField);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/Checkbox/CheckboxesListField/CheckboxesListField.types.js":
/*!***********************************************************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/Checkbox/CheckboxesListField/CheckboxesListField.types.js ***!
  \***********************************************************************************************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {



Object.defineProperty(exports, "__esModule", ({
  value: true
}));
exports.CheckboxesListFieldAction = void 0;
Object.defineProperty(exports, "CheckboxesListFieldDirection", ({
  enumerable: true,
  get: function get() {
    return _BaseInputsList.Direction;
  }
}));
var _BaseInputsList = __webpack_require__(/*! ../../../partials/BaseInputsList/BaseInputsList.types */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/partials/BaseInputsList/BaseInputsList.types.js");
var CheckboxesListFieldAction = exports.CheckboxesListFieldAction = /*#__PURE__*/function (CheckboxesListFieldAction) {
  CheckboxesListFieldAction["Check"] = "check";
  CheckboxesListFieldAction["Uncheck"] = "uncheck";
  return CheckboxesListFieldAction;
}({});

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/Checkbox/CheckboxesListField/index.js":
/*!***************************************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/Checkbox/CheckboxesListField/index.js ***!
  \***************************************************************************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {



Object.defineProperty(exports, "__esModule", ({
  value: true
}));
var _CheckboxesListField = __webpack_require__(/*! ./CheckboxesListField */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/Checkbox/CheckboxesListField/CheckboxesListField.js");
Object.keys(_CheckboxesListField).forEach(function (key) {
  if (key === "default" || key === "__esModule") return;
  if (key in exports && exports[key] === _CheckboxesListField[key]) return;
  Object.defineProperty(exports, key, {
    enumerable: true,
    get: function get() {
      return _CheckboxesListField[key];
    }
  });
});
var _CheckboxesListField2 = __webpack_require__(/*! ./CheckboxesListField.types */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/Checkbox/CheckboxesListField/CheckboxesListField.types.js");
Object.keys(_CheckboxesListField2).forEach(function (key) {
  if (key === "default" || key === "__esModule") return;
  if (key in exports && exports[key] === _CheckboxesListField2[key]) return;
  Object.defineProperty(exports, key, {
    enumerable: true,
    get: function get() {
      return _CheckboxesListField2[key];
    }
  });
});

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/Checkbox/index.js":
/*!*******************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/Checkbox/index.js ***!
  \*******************************************************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {



Object.defineProperty(exports, "__esModule", ({
  value: true
}));
var _CheckboxField = __webpack_require__(/*! ./CheckboxField */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/Checkbox/CheckboxField/index.js");
Object.keys(_CheckboxField).forEach(function (key) {
  if (key === "default" || key === "__esModule") return;
  if (key in exports && exports[key] === _CheckboxField[key]) return;
  Object.defineProperty(exports, key, {
    enumerable: true,
    get: function get() {
      return _CheckboxField[key];
    }
  });
});
var _CheckboxInput = __webpack_require__(/*! ./CheckboxInput */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/Checkbox/CheckboxInput/index.js");
Object.keys(_CheckboxInput).forEach(function (key) {
  if (key === "default" || key === "__esModule") return;
  if (key in exports && exports[key] === _CheckboxInput[key]) return;
  Object.defineProperty(exports, key, {
    enumerable: true,
    get: function get() {
      return _CheckboxInput[key];
    }
  });
});
var _CheckboxesListField = __webpack_require__(/*! ./CheckboxesListField */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/Checkbox/CheckboxesListField/index.js");
Object.keys(_CheckboxesListField).forEach(function (key) {
  if (key === "default" || key === "__esModule") return;
  if (key in exports && exports[key] === _CheckboxesListField[key]) return;
  Object.defineProperty(exports, key, {
    enumerable: true,
    get: function get() {
      return _CheckboxesListField[key];
    }
  });
});

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/ChoiceInputLabel/ChoiceInputLabel.js":
/*!**************************************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/ChoiceInputLabel/ChoiceInputLabel.js ***!
  \**************************************************************************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {



Object.defineProperty(exports, "__esModule", ({
  value: true
}));
exports.ChoiceInputLabel = void 0;
var _react = _interopRequireDefault(__webpack_require__(/*! react */ "react"));
var _idsCore = __webpack_require__(/*! @ids-core */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-core/dist/index.js");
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
var ChoiceInputLabel = exports.ChoiceInputLabel = function ChoiceInputLabel(_ref) {
  var children = _ref.children,
    htmlFor = _ref.htmlFor,
    _ref$className = _ref.className,
    className = _ref$className === void 0 ? '' : _ref$className,
    _ref$title = _ref.title,
    title = _ref$title === void 0 ? '' : _ref$title;
  var labelClassName = (0, _idsCore.createCssClassNames)(_defineProperty({
    'ids-choice-input-label': true
  }, className, !!className));
  return /*#__PURE__*/_react["default"].createElement("label", {
    className: labelClassName,
    htmlFor: htmlFor,
    title: title
  }, children);
};

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/ChoiceInputLabel/ChoiceInputLabel.types.js":
/*!********************************************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/ChoiceInputLabel/ChoiceInputLabel.types.js ***!
  \********************************************************************************************************************************************************/
/***/ (function(__unused_webpack_module, exports) {



Object.defineProperty(exports, "__esModule", ({
  value: true
}));

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/ChoiceInputLabel/index.js":
/*!***************************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/ChoiceInputLabel/index.js ***!
  \***************************************************************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {



Object.defineProperty(exports, "__esModule", ({
  value: true
}));
var _ChoiceInputLabel = __webpack_require__(/*! ./ChoiceInputLabel */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/ChoiceInputLabel/ChoiceInputLabel.js");
Object.keys(_ChoiceInputLabel).forEach(function (key) {
  if (key === "default" || key === "__esModule") return;
  if (key in exports && exports[key] === _ChoiceInputLabel[key]) return;
  Object.defineProperty(exports, key, {
    enumerable: true,
    get: function get() {
      return _ChoiceInputLabel[key];
    }
  });
});
var _ChoiceInputLabel2 = __webpack_require__(/*! ./ChoiceInputLabel.types */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/ChoiceInputLabel/ChoiceInputLabel.types.js");
Object.keys(_ChoiceInputLabel2).forEach(function (key) {
  if (key === "default" || key === "__esModule") return;
  if (key in exports && exports[key] === _ChoiceInputLabel2[key]) return;
  Object.defineProperty(exports, key, {
    enumerable: true,
    get: function get() {
      return _ChoiceInputLabel2[key];
    }
  });
});

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/HelperText/HelperText.js":
/*!**************************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/HelperText/HelperText.js ***!
  \**************************************************************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {



Object.defineProperty(exports, "__esModule", ({
  value: true
}));
exports.HelperText = void 0;
var _react = _interopRequireDefault(__webpack_require__(/*! react */ "react"));
var _Icon = __webpack_require__(/*! ../Icon */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/Icon/index.js");
var _idsCore = __webpack_require__(/*! @ids-core */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-core/dist/index.js");
var _HelperText = __webpack_require__(/*! ./HelperText.types */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/HelperText/HelperText.types.js");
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
var ICONS_TYPE_MAP = {
  "default": 'info-circle',
  error: 'alert-error'
};
var HelperText = exports.HelperText = function HelperText(_ref) {
  var children = _ref.children,
    _ref$className = _ref.className,
    className = _ref$className === void 0 ? '' : _ref$className,
    _ref$title = _ref.title,
    title = _ref$title === void 0 ? '' : _ref$title,
    _ref$type = _ref.type,
    type = _ref$type === void 0 ? _HelperText.HelperTextType.Default : _ref$type;
  if (!children) {
    return null;
  }
  var componentClassName = (0, _idsCore.createCssClassNames)(_defineProperty(_defineProperty({
    'ids-helper-text': true
  }, "ids-helper-text--".concat(type), !!type), className, !!className));
  return /*#__PURE__*/_react["default"].createElement("div", {
    className: componentClassName,
    title: title
  }, /*#__PURE__*/_react["default"].createElement("div", {
    className: "ids-helper-text__icon-wrapper"
  }, /*#__PURE__*/_react["default"].createElement(_Icon.Icon, {
    className: "ids-helper-text__icon",
    name: ICONS_TYPE_MAP[type],
    size: _Icon.IconSize.TinySmall
  })), /*#__PURE__*/_react["default"].createElement("div", {
    className: "ids-helper-text__content-wrapper"
  }, children));
};

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/HelperText/HelperText.types.js":
/*!********************************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/HelperText/HelperText.types.js ***!
  \********************************************************************************************************************************************/
/***/ (function(__unused_webpack_module, exports) {



Object.defineProperty(exports, "__esModule", ({
  value: true
}));
exports.HelperTextType = void 0;
var HelperTextType = exports.HelperTextType = /*#__PURE__*/function (HelperTextType) {
  HelperTextType["Default"] = "default";
  HelperTextType["Error"] = "error";
  return HelperTextType;
}({});

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/HelperText/index.js":
/*!*********************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/HelperText/index.js ***!
  \*********************************************************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {



Object.defineProperty(exports, "__esModule", ({
  value: true
}));
var _HelperText = __webpack_require__(/*! ./HelperText */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/HelperText/HelperText.js");
Object.keys(_HelperText).forEach(function (key) {
  if (key === "default" || key === "__esModule") return;
  if (key in exports && exports[key] === _HelperText[key]) return;
  Object.defineProperty(exports, key, {
    enumerable: true,
    get: function get() {
      return _HelperText[key];
    }
  });
});
var _HelperText2 = __webpack_require__(/*! ./HelperText.types */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/HelperText/HelperText.types.js");
Object.keys(_HelperText2).forEach(function (key) {
  if (key === "default" || key === "__esModule") return;
  if (key in exports && exports[key] === _HelperText2[key]) return;
  Object.defineProperty(exports, key, {
    enumerable: true,
    get: function get() {
      return _HelperText2[key];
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

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/InputText/InputTextField/InputTextField.js":
/*!********************************************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/InputText/InputTextField/InputTextField.js ***!
  \********************************************************************************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {



Object.defineProperty(exports, "__esModule", ({
  value: true
}));
exports.InputTextFieldStateful = exports.InputTextField = void 0;
var _react = _interopRequireWildcard(__webpack_require__(/*! react */ "react"));
var _InputTextField = __webpack_require__(/*! ./InputTextField.utils */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/InputText/InputTextField/InputTextField.utils.js");
var _BaseField = __webpack_require__(/*! ../../../partials/BaseField */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/partials/BaseField/index.js");
var _HelperText = __webpack_require__(/*! ../../HelperText */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/HelperText/index.js");
var _InputTextInput = __webpack_require__(/*! ../InputTextInput */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/InputText/InputTextInput/index.js");
var _idsCore = __webpack_require__(/*! @ids-core */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-core/dist/index.js");
var _withStateValue = __webpack_require__(/*! ../../../hoc/withStateValue */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/hoc/withStateValue.js");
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
function ownKeys(e, r) {
  var t = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var o = Object.getOwnPropertySymbols(e);
    r && (o = o.filter(function (r) {
      return Object.getOwnPropertyDescriptor(e, r).enumerable;
    })), t.push.apply(t, o);
  }
  return t;
}
function _objectSpread(e) {
  for (var r = 1; r < arguments.length; r++) {
    var t = null != arguments[r] ? arguments[r] : {};
    r % 2 ? ownKeys(Object(t), !0).forEach(function (r) {
      _defineProperty(e, r, t[r]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys(Object(t)).forEach(function (r) {
      Object.defineProperty(e, r, Object.getOwnPropertyDescriptor(t, r));
    });
  }
  return e;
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
var InputTextField = exports.InputTextField = function InputTextField(_ref) {
  var _ref$className = _ref.className,
    className = _ref$className === void 0 ? '' : _ref$className,
    helperText = _ref.helperText,
    _ref$helperTextExtra = _ref.helperTextExtra,
    helperTextExtra = _ref$helperTextExtra === void 0 ? {} : _ref$helperTextExtra,
    id = _ref.id,
    _ref$input = _ref.input,
    input = _ref$input === void 0 ? {} : _ref$input,
    label = _ref.label,
    _ref$labelExtra = _ref.labelExtra,
    labelExtra = _ref$labelExtra === void 0 ? {} : _ref$labelExtra,
    name = _ref.name,
    _ref$onChange = _ref.onChange,
    onChange = _ref$onChange === void 0 ? function () {
      return undefined;
    } : _ref$onChange,
    _ref$onValidate = _ref.onValidate,
    onValidate = _ref$onValidate === void 0 ? function () {
      return undefined;
    } : _ref$onValidate,
    _ref$required = _ref.required,
    required = _ref$required === void 0 ? false : _ref$required,
    _ref$value = _ref.value,
    value = _ref$value === void 0 ? '' : _ref$value;
  var componentClassName = (0, _idsCore.createCssClassNames)(_defineProperty({
    'ids-input-text-field': true
  }, className, !!className));
  var validators = (0, _InputTextField.useInitValidators)({
    required: required
  });
  var _useValidateInput = (0, _InputTextField.useValidateInput)({
      validators: validators,
      value: value
    }),
    isValid = _useValidateInput.isValid,
    messages = _useValidateInput.messages;
  var helperTextProps = _objectSpread({
    children: isValid ? helperText : messages.join(', '),
    type: isValid ? _HelperText.HelperTextType.Default : _HelperText.HelperTextType.Error
  }, helperTextExtra);
  var labelProps = _objectSpread({
    children: label,
    error: !isValid,
    htmlFor: id,
    required: required
  }, labelExtra);
  var inputProps = _objectSpread(_objectSpread({}, input), {}, {
    error: !isValid,
    id: id,
    name: name,
    onChange: onChange,
    value: value
  });
  (0, _react.useEffect)(function () {
    onValidate(isValid, messages);
  }, [isValid, messages, onValidate]);
  return /*#__PURE__*/_react["default"].createElement(_BaseField.BaseField, {
    className: componentClassName,
    helperText: helperTextProps,
    label: labelProps,
    type: "input-text"
  }, /*#__PURE__*/_react["default"].createElement(_InputTextInput.InputTextInput, inputProps));
};
var InputTextFieldStateful = exports.InputTextFieldStateful = (0, _withStateValue.withStateValue)(InputTextField);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/InputText/InputTextField/InputTextField.types.js":
/*!**************************************************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/InputText/InputTextField/InputTextField.types.js ***!
  \**************************************************************************************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {



Object.defineProperty(exports, "__esModule", ({
  value: true
}));
Object.defineProperty(exports, "InputTextFieldSize", ({
  enumerable: true,
  get: function get() {
    return _InputTextInput.InputTextInputSize;
  }
}));
var _InputTextInput = __webpack_require__(/*! ../InputTextInput/InputTextInput.types */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/InputText/InputTextInput/InputTextInput.types.js");

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/InputText/InputTextField/InputTextField.utils.js":
/*!**************************************************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/InputText/InputTextField/InputTextField.utils.js ***!
  \**************************************************************************************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {



Object.defineProperty(exports, "__esModule", ({
  value: true
}));
exports.useValidateInput = exports.useInitValidators = void 0;
var _react = __webpack_require__(/*! react */ "react");
var _idsCore = __webpack_require__(/*! @ids-core */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-core/dist/index.js");
var _Translator = __webpack_require__(/*! ../../../context/Translator */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/context/Translator/index.js");
var _validators = __webpack_require__(/*! ../../../shared/validators */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/shared/validators.js");
function _slicedToArray(r, e) {
  return _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest();
}
function _nonIterableRest() {
  throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.");
}
function _unsupportedIterableToArray(r, a) {
  if (r) {
    if ("string" == typeof r) return _arrayLikeToArray(r, a);
    var t = {}.toString.call(r).slice(8, -1);
    return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0;
  }
}
function _arrayLikeToArray(r, a) {
  (null == a || a > r.length) && (a = r.length);
  for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e];
  return n;
}
function _iterableToArrayLimit(r, l) {
  var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"];
  if (Array.isArray(r) && (null == t || t === ("undefined" != typeof Symbol && [][Symbol.iterator]) || t === []["@@iterator"])) return r;
  if (null != t) {
    var e,
      n,
      i,
      a,
      o = [],
      u = !0,
      f = !1;
    try {
      if (i = (t = t.call(r)).next, 0 === l) {
        if (Object(t) !== t) return;
        u = !1;
      } else for (; !(u = (e = i.call(t)).done) && (o.push(e.value), o.length !== l); u = !0);
    } catch (r) {
      f = !0, n = r;
    } finally {
      try {
        if (!u && null != (a = t["return"]) && (a = a.call(t), Object(a) !== a)) return;
      } finally {
        if (f) throw n;
      }
    }
    return o;
  }
}
var useInitValidators = exports.useInitValidators = function useInitValidators(_ref) {
  var required = _ref.required;
  var translator = (0, _react.useContext)(_Translator.TranslatorContext);
  var validators = (0, _react.useMemo)(function () {
    var validatorsList = [];
    if (required) {
      validatorsList.push(new _idsCore.IsEmptyStringValidator(translator));
    }
    return validatorsList;
  }, [required, translator]);
  return validators;
};
var useValidateInput = exports.useValidateInput = function useValidateInput(_ref2) {
  var validators = _ref2.validators,
    value = _ref2.value;
  var initialValue = (0, _react.useRef)(value);
  var _useState = (0, _react.useState)(false),
    _useState2 = _slicedToArray(_useState, 2),
    isDirty = _useState2[0],
    setIsDirty = _useState2[1];
  (0, _react.useEffect)(function () {
    if (initialValue.current !== value) {
      setIsDirty(true);
    }
    initialValue.current = value;
  }, [value]);
  return (0, _react.useMemo)(function () {
    if (!isDirty) {
      return {
        isValid: true,
        messages: []
      };
    }
    return (0, _validators.validateInput)(value, validators);
  }, [initialValue.current, value, validators]);
};

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/InputText/InputTextField/index.js":
/*!***********************************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/InputText/InputTextField/index.js ***!
  \***********************************************************************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {



Object.defineProperty(exports, "__esModule", ({
  value: true
}));
var _InputTextField = __webpack_require__(/*! ./InputTextField */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/InputText/InputTextField/InputTextField.js");
Object.keys(_InputTextField).forEach(function (key) {
  if (key === "default" || key === "__esModule") return;
  if (key in exports && exports[key] === _InputTextField[key]) return;
  Object.defineProperty(exports, key, {
    enumerable: true,
    get: function get() {
      return _InputTextField[key];
    }
  });
});
var _InputTextField2 = __webpack_require__(/*! ./InputTextField.types */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/InputText/InputTextField/InputTextField.types.js");
Object.keys(_InputTextField2).forEach(function (key) {
  if (key === "default" || key === "__esModule") return;
  if (key in exports && exports[key] === _InputTextField2[key]) return;
  Object.defineProperty(exports, key, {
    enumerable: true,
    get: function get() {
      return _InputTextField2[key];
    }
  });
});

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/InputText/InputTextInput/InputTextInput.js":
/*!********************************************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/InputText/InputTextInput/InputTextInput.js ***!
  \********************************************************************************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {



function _typeof(o) {
  "@babel/helpers - typeof";

  return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) {
    return typeof o;
  } : function (o) {
    return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o;
  }, _typeof(o);
}
Object.defineProperty(exports, "__esModule", ({
  value: true
}));
exports.InputTextInputStateful = exports.InputTextInput = void 0;
var _react = _interopRequireWildcard(__webpack_require__(/*! react */ "react"));
var _Icon = __webpack_require__(/*! ../../Icon */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/Icon/index.js");
var _BaseInput = __webpack_require__(/*! ../../../partials/BaseInput */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/partials/BaseInput/index.js");
var _ClearBtn = __webpack_require__(/*! ../../../ui/ClearBtn */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/ui/ClearBtn/index.js");
var _Translator = __webpack_require__(/*! ../../../context/Translator */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/context/Translator/index.js");
var _idsCore = __webpack_require__(/*! @ids-core */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-core/dist/index.js");
var _withStateValue = __webpack_require__(/*! ../../../hoc/withStateValue */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/hoc/withStateValue.js");
var _InputTextInput = __webpack_require__(/*! ./InputTextInput.types */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/InputText/InputTextInput/InputTextInput.types.js");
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
function ownKeys(e, r) {
  var t = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var o = Object.getOwnPropertySymbols(e);
    r && (o = o.filter(function (r) {
      return Object.getOwnPropertyDescriptor(e, r).enumerable;
    })), t.push.apply(t, o);
  }
  return t;
}
function _objectSpread(e) {
  for (var r = 1; r < arguments.length; r++) {
    var t = null != arguments[r] ? arguments[r] : {};
    r % 2 ? ownKeys(Object(t), !0).forEach(function (r) {
      _defineProperty(e, r, t[r]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys(Object(t)).forEach(function (r) {
      Object.defineProperty(e, r, Object.getOwnPropertyDescriptor(t, r));
    });
  }
  return e;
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
function _slicedToArray(r, e) {
  return _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest();
}
function _nonIterableRest() {
  throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.");
}
function _unsupportedIterableToArray(r, a) {
  if (r) {
    if ("string" == typeof r) return _arrayLikeToArray(r, a);
    var t = {}.toString.call(r).slice(8, -1);
    return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0;
  }
}
function _arrayLikeToArray(r, a) {
  (null == a || a > r.length) && (a = r.length);
  for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e];
  return n;
}
function _iterableToArrayLimit(r, l) {
  var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"];
  if (Array.isArray(r) && (null == t || t === ("undefined" != typeof Symbol && [][Symbol.iterator]) || t === []["@@iterator"])) return r;
  if (null != t) {
    var e,
      n,
      i,
      a,
      o = [],
      u = !0,
      f = !1;
    try {
      if (i = (t = t.call(r)).next, 0 === l) {
        if (Object(t) !== t) return;
        u = !1;
      } else for (; !(u = (e = i.call(t)).done) && (o.push(e.value), o.length !== l); u = !0);
    } catch (r) {
      f = !0, n = r;
    } finally {
      try {
        if (!u && null != (a = t["return"]) && (a = a.call(t), Object(a) !== a)) return;
      } finally {
        if (f) throw n;
      }
    }
    return o;
  }
}
var InputTextInput = exports.InputTextInput = function InputTextInput(_ref) {
  var name = _ref.name,
    _ref$onBlur = _ref.onBlur,
    onBlur = _ref$onBlur === void 0 ? function () {
      return undefined;
    } : _ref$onBlur,
    _ref$onChange = _ref.onChange,
    onChange = _ref$onChange === void 0 ? function () {
      return undefined;
    } : _ref$onChange,
    _ref$onFocus = _ref.onFocus,
    onFocus = _ref$onFocus === void 0 ? function () {
      return undefined;
    } : _ref$onFocus,
    _ref$onInput = _ref.onInput,
    onInput = _ref$onInput === void 0 ? function () {
      return undefined;
    } : _ref$onInput,
    _ref$disabled = _ref.disabled,
    disabled = _ref$disabled === void 0 ? false : _ref$disabled,
    _ref$error = _ref.error,
    error = _ref$error === void 0 ? false : _ref$error,
    _ref$extraAria = _ref.extraAria,
    extraAria = _ref$extraAria === void 0 ? {} : _ref$extraAria,
    _ref$extraInputAttrs = _ref.extraInputAttrs,
    extraInputAttrs = _ref$extraInputAttrs === void 0 ? {} : _ref$extraInputAttrs,
    _ref$hasSearchAction = _ref.hasSearchAction,
    hasSearchAction = _ref$hasSearchAction === void 0 ? false : _ref$hasSearchAction,
    _ref$className = _ref.className,
    className = _ref$className === void 0 ? '' : _ref$className,
    id = _ref.id,
    _ref$placeholder = _ref.placeholder,
    placeholder = _ref$placeholder === void 0 ? '' : _ref$placeholder,
    _ref$processActions = _ref.processActions,
    processActions = _ref$processActions === void 0 ? function (actions) {
      return actions;
    } : _ref$processActions,
    _ref$readOnly = _ref.readOnly,
    readOnly = _ref$readOnly === void 0 ? false : _ref$readOnly,
    _ref$ref = _ref.ref,
    ref = _ref$ref === void 0 ? null : _ref$ref,
    _ref$required = _ref.required,
    required = _ref$required === void 0 ? false : _ref$required,
    _ref$searchButtonType = _ref.searchButtonType,
    searchButtonType = _ref$searchButtonType === void 0 ? 'submit' : _ref$searchButtonType,
    _ref$size = _ref.size,
    size = _ref$size === void 0 ? _InputTextInput.InputTextInputSize.Medium : _ref$size,
    _ref$title = _ref.title,
    title = _ref$title === void 0 ? '' : _ref$title,
    _ref$type = _ref.type,
    type = _ref$type === void 0 ? 'text' : _ref$type,
    _ref$value = _ref.value,
    value = _ref$value === void 0 ? '' : _ref$value;
  var Translator = (0, _react.useContext)(_Translator.TranslatorContext);
  var actionsRef = (0, _react.useRef)(null);
  var _useState = (0, _react.useState)(0),
    _useState2 = _slicedToArray(_useState, 2),
    sourcePadding = _useState2[0],
    setSourcePadding = _useState2[1];
  var _useState3 = (0, _react.useState)(type),
    _useState4 = _slicedToArray(_useState3, 2),
    resolvedType = _useState4[0],
    setResolvedType = _useState4[1];
  var inputTextClassName = (0, _idsCore.createCssClassNames)(_defineProperty({
    'ids-input-text': true
  }, className, true));
  var showPasswordToggle = type === 'password' && !hasSearchAction;
  var showSearchAction = hasSearchAction && type !== 'password';
  var searchMsg = Translator.trans(/*@Desc("Search")*/'ids.search-button.label');
  var passwordVisibilityMsg = Translator.trans(/*@Desc("Toggle password visibility")*/'ids.show-password.label');
  var componentOnBlur = function componentOnBlur(event) {
    onBlur(event);
  };
  var componentOnChange = function componentOnChange(event) {
    onChange(event.target.value, event);
  };
  var componentOnFocus = function componentOnFocus(event) {
    onFocus(event);
  };
  var componentOnInput = function componentOnInput(event) {
    onInput(event);
  };
  var handleClear = function handleClear() {
    onChange('');
  };
  var handlePasswordToggle = function handlePasswordToggle() {
    setResolvedType(function (currentType) {
      return currentType === 'password' ? 'text' : 'password';
    });
  };
  var renderPasswordToggle = function renderPasswordToggle(isPasswordVisible) {
    return /*#__PURE__*/_react["default"].createElement("button", {
      "aria-label": passwordVisibilityMsg,
      className: "ids-btn ids-btn--tertiary-alt ids-btn--small ids-btn--icon-only ids-input-text__password-toggler",
      disabled: disabled,
      onClick: handlePasswordToggle,
      title: passwordVisibilityMsg,
      type: "button"
    }, /*#__PURE__*/_react["default"].createElement("span", {
      className: "ids-btn__icon"
    }, /*#__PURE__*/_react["default"].createElement("span", {
      className: (0, _idsCore.createCssClassNames)({
        'ids-input-text__password-icon': true,
        'ids-input-text__password-icon--show': true
      }),
      hidden: isPasswordVisible
    }, /*#__PURE__*/_react["default"].createElement(_Icon.Icon, {
      name: "visibility",
      size: _Icon.IconSize.TinySmall
    })), /*#__PURE__*/_react["default"].createElement("span", {
      className: (0, _idsCore.createCssClassNames)({
        'ids-input-text__password-icon': true,
        'ids-input-text__password-icon--hide': true
      }),
      hidden: !isPasswordVisible
    }, /*#__PURE__*/_react["default"].createElement(_Icon.Icon, {
      name: "visibility-hidden",
      size: _Icon.IconSize.TinySmall
    }))));
  };
  var renderSearchAction = function renderSearchAction() {
    return /*#__PURE__*/_react["default"].createElement("button", {
      "aria-label": searchMsg,
      className: "ids-btn ids-btn--tertiary-alt ids-btn--small ids-btn--icon-only ids-input-text__search-btn",
      disabled: disabled,
      title: searchMsg,
      type: searchButtonType
    }, /*#__PURE__*/_react["default"].createElement("span", {
      className: "ids-btn__icon"
    }, /*#__PURE__*/_react["default"].createElement(_Icon.Icon, {
      name: "search",
      size: _Icon.IconSize.TinySmall
    })));
  };
  var actions = function () {
    var baseActions = [];
    if (value) {
      baseActions.push({
        component: /*#__PURE__*/_react["default"].createElement(_ClearBtn.ClearBtn, {
          disabled: disabled,
          onClick: handleClear
        }),
        id: 'clear'
      });
    }
    if (showPasswordToggle) {
      var isPasswordVisible = resolvedType !== 'password';
      baseActions.push({
        component: renderPasswordToggle(isPasswordVisible),
        id: 'password-toggle'
      });
    }
    if (showSearchAction) {
      baseActions.push({
        component: renderSearchAction(),
        id: 'search'
      });
    }
    return processActions(baseActions);
  }();
  var renderActions = function renderActions() {
    if (actions.length === 0) {
      return null;
    }
    return /*#__PURE__*/_react["default"].createElement("div", {
      className: "ids-input-text__actions",
      ref: actionsRef
    }, actions.map(function (action) {
      return /*#__PURE__*/_react["default"].createElement("div", {
        className: "ids-input-text__action",
        key: action.id
      }, action.component);
    }));
  };
  var updateSourcePadding = function updateSourcePadding() {
    var _actionsRef$current$o, _actionsRef$current;
    var actionsWidth = (_actionsRef$current$o = (_actionsRef$current = actionsRef.current) === null || _actionsRef$current === void 0 ? void 0 : _actionsRef$current.offsetWidth) !== null && _actionsRef$current$o !== void 0 ? _actionsRef$current$o : 0;
    if (actionsWidth === 0) {
      return;
    }
    setSourcePadding(actionsWidth);
  };
  var actionsResizeObserver = (0, _react.useMemo)(function () {
    return new ResizeObserver(function () {
      updateSourcePadding();
    });
  }, []);
  (0, _react.useLayoutEffect)(function () {
    updateSourcePadding();
  }, [actions, value]);
  (0, _react.useEffect)(function () {
    if (actionsRef.current) {
      actionsResizeObserver.observe(actionsRef.current);
    }
    return function () {
      actionsResizeObserver.disconnect();
    };
  }, []);
  (0, _react.useEffect)(function () {
    setResolvedType(type);
  }, [type]);
  return /*#__PURE__*/_react["default"].createElement("div", {
    className: inputTextClassName
  }, /*#__PURE__*/_react["default"].createElement("div", {
    className: "ids-input-text__source"
  }, /*#__PURE__*/_react["default"].createElement(_BaseInput.BaseInput, {
    disabled: disabled,
    error: error,
    extraInputAttrs: _objectSpread(_objectSpread({
      onBlur: componentOnBlur,
      onChange: componentOnChange,
      onFocus: componentOnFocus,
      onInput: componentOnInput,
      placeholder: placeholder,
      readOnly: readOnly,
      style: {
        paddingRight: "".concat(sourcePadding, "px")
      }
    }, extraAria), extraInputAttrs),
    id: id,
    name: name,
    ref: ref,
    required: required,
    size: size,
    title: title,
    type: resolvedType,
    value: value
  })), renderActions());
};
var InputTextInputStateful = exports.InputTextInputStateful = (0, _withStateValue.withStateValue)(InputTextInput);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/InputText/InputTextInput/InputTextInput.types.js":
/*!**************************************************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/InputText/InputTextInput/InputTextInput.types.js ***!
  \**************************************************************************************************************************************************************/
/***/ (function(__unused_webpack_module, exports) {



Object.defineProperty(exports, "__esModule", ({
  value: true
}));
exports.InputTextInputSize = exports.INPUT_TEXT_TYPE_VALUES = void 0;
var InputTextInputSize = exports.InputTextInputSize = /*#__PURE__*/function (InputTextInputSize) {
  InputTextInputSize["Medium"] = "medium";
  InputTextInputSize["Small"] = "small";
  return InputTextInputSize;
}({});
var INPUT_TEXT_TYPE_VALUES = exports.INPUT_TEXT_TYPE_VALUES = ['text', 'password', 'email', 'number', 'tel', 'search', 'url'];

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/InputText/InputTextInput/index.js":
/*!***********************************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/InputText/InputTextInput/index.js ***!
  \***********************************************************************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {



Object.defineProperty(exports, "__esModule", ({
  value: true
}));
var _InputTextInput = __webpack_require__(/*! ./InputTextInput */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/InputText/InputTextInput/InputTextInput.js");
Object.keys(_InputTextInput).forEach(function (key) {
  if (key === "default" || key === "__esModule") return;
  if (key in exports && exports[key] === _InputTextInput[key]) return;
  Object.defineProperty(exports, key, {
    enumerable: true,
    get: function get() {
      return _InputTextInput[key];
    }
  });
});
var _InputTextInput2 = __webpack_require__(/*! ./InputTextInput.types */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/InputText/InputTextInput/InputTextInput.types.js");
Object.keys(_InputTextInput2).forEach(function (key) {
  if (key === "default" || key === "__esModule") return;
  if (key in exports && exports[key] === _InputTextInput2[key]) return;
  Object.defineProperty(exports, key, {
    enumerable: true,
    get: function get() {
      return _InputTextInput2[key];
    }
  });
});

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/InputText/index.js":
/*!********************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/InputText/index.js ***!
  \********************************************************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {



Object.defineProperty(exports, "__esModule", ({
  value: true
}));
var _InputTextField = __webpack_require__(/*! ./InputTextField */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/InputText/InputTextField/index.js");
Object.keys(_InputTextField).forEach(function (key) {
  if (key === "default" || key === "__esModule") return;
  if (key in exports && exports[key] === _InputTextField[key]) return;
  Object.defineProperty(exports, key, {
    enumerable: true,
    get: function get() {
      return _InputTextField[key];
    }
  });
});
var _InputTextInput = __webpack_require__(/*! ./InputTextInput */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/InputText/InputTextInput/index.js");
Object.keys(_InputTextInput).forEach(function (key) {
  if (key === "default" || key === "__esModule") return;
  if (key in exports && exports[key] === _InputTextInput[key]) return;
  Object.defineProperty(exports, key, {
    enumerable: true,
    get: function get() {
      return _InputTextInput[key];
    }
  });
});

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/Label/Label.js":
/*!****************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/Label/Label.js ***!
  \****************************************************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {



Object.defineProperty(exports, "__esModule", ({
  value: true
}));
exports.Label = void 0;
var _react = _interopRequireDefault(__webpack_require__(/*! react */ "react"));
var _idsCore = __webpack_require__(/*! @ids-core */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-core/dist/index.js");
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
var Label = exports.Label = function Label(_ref) {
  var children = _ref.children,
    htmlFor = _ref.htmlFor,
    _ref$error = _ref.error,
    error = _ref$error === void 0 ? false : _ref$error,
    _ref$className = _ref.className,
    className = _ref$className === void 0 ? '' : _ref$className,
    _ref$required = _ref.required,
    required = _ref$required === void 0 ? false : _ref$required,
    _ref$title = _ref.title,
    title = _ref$title === void 0 ? '' : _ref$title;
  var componentClassName = (0, _idsCore.createCssClassNames)(_defineProperty({
    'ids-label': true,
    'ids-label--error': error,
    'ids-label--required': required
  }, className, !!className));
  return /*#__PURE__*/_react["default"].createElement("label", {
    className: componentClassName,
    htmlFor: htmlFor,
    title: title
  }, children);
};

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/Label/Label.types.js":
/*!**********************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/Label/Label.types.js ***!
  \**********************************************************************************************************************************/
/***/ (function(__unused_webpack_module, exports) {



Object.defineProperty(exports, "__esModule", ({
  value: true
}));

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/Label/index.js":
/*!****************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/Label/index.js ***!
  \****************************************************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {



Object.defineProperty(exports, "__esModule", ({
  value: true
}));
var _Label = __webpack_require__(/*! ./Label */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/Label/Label.js");
Object.keys(_Label).forEach(function (key) {
  if (key === "default" || key === "__esModule") return;
  if (key in exports && exports[key] === _Label[key]) return;
  Object.defineProperty(exports, key, {
    enumerable: true,
    get: function get() {
      return _Label[key];
    }
  });
});
var _Label2 = __webpack_require__(/*! ./Label.types */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/Label/Label.types.js");
Object.keys(_Label2).forEach(function (key) {
  if (key === "default" || key === "__esModule") return;
  if (key in exports && exports[key] === _Label2[key]) return;
  Object.defineProperty(exports, key, {
    enumerable: true,
    get: function get() {
      return _Label2[key];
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

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/hoc/withStateChecked.js":
/*!**************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/hoc/withStateChecked.js ***!
  \**************************************************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {



Object.defineProperty(exports, "__esModule", ({
  value: true
}));
exports.withStateChecked = void 0;
var _react = _interopRequireWildcard(__webpack_require__(/*! react */ "react"));
var _excluded = ["checked", "onChange"];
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
function _extends() {
  return _extends = Object.assign ? Object.assign.bind() : function (n) {
    for (var e = 1; e < arguments.length; e++) {
      var t = arguments[e];
      for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]);
    }
    return n;
  }, _extends.apply(null, arguments);
}
function _slicedToArray(r, e) {
  return _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest();
}
function _nonIterableRest() {
  throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.");
}
function _unsupportedIterableToArray(r, a) {
  if (r) {
    if ("string" == typeof r) return _arrayLikeToArray(r, a);
    var t = {}.toString.call(r).slice(8, -1);
    return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0;
  }
}
function _arrayLikeToArray(r, a) {
  (null == a || a > r.length) && (a = r.length);
  for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e];
  return n;
}
function _iterableToArrayLimit(r, l) {
  var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"];
  if (Array.isArray(r) && (null == t || t === ("undefined" != typeof Symbol && [][Symbol.iterator]) || t === []["@@iterator"])) return r;
  if (null != t) {
    var e,
      n,
      i,
      a,
      o = [],
      u = !0,
      f = !1;
    try {
      if (i = (t = t.call(r)).next, 0 === l) {
        if (Object(t) !== t) return;
        u = !1;
      } else for (; !(u = (e = i.call(t)).done) && (o.push(e.value), o.length !== l); u = !0);
    } catch (r) {
      f = !0, n = r;
    } finally {
      try {
        if (!u && null != (a = t["return"]) && (a = a.call(t), Object(a) !== a)) return;
      } finally {
        if (f) throw n;
      }
    }
    return o;
  }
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
// eslint-disable-line @typescript-eslint/no-explicit-any

// eslint-disable-next-line @typescript-eslint/no-explicit-any
var withStateChecked = exports.withStateChecked = function withStateChecked(WrappedComponent) {
  var _WrappedComponent$dis;
  var WrapperComponent = function WrapperComponent(_ref) {
    var checked = _ref.checked,
      onChange = _ref.onChange,
      restProps = _objectWithoutProperties(_ref, _excluded);
    var _useState = (0, _react.useState)(checked),
      _useState2 = _slicedToArray(_useState, 2),
      componentChecked = _useState2[0],
      setComponentChecked = _useState2[1];
    var handleChange = function handleChange() {
      setComponentChecked(arguments.length <= 0 ? undefined : arguments[0]);
      if (onChange) {
        onChange.apply(void 0, arguments);
      }
    };
    (0, _react.useEffect)(function () {
      setComponentChecked(checked);
    }, [checked]);
    return /*#__PURE__*/_react["default"].createElement(WrappedComponent, _extends({}, restProps, {
      checked: componentChecked,
      onChange: handleChange
    }));
  };
  WrapperComponent.displayName = "withStateChecked(".concat((_WrappedComponent$dis = WrappedComponent.displayName) !== null && _WrappedComponent$dis !== void 0 ? _WrappedComponent$dis : WrappedComponent.name, ")");
  return WrapperComponent;
};

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/hoc/withStateValue.js":
/*!************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/hoc/withStateValue.js ***!
  \************************************************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {



Object.defineProperty(exports, "__esModule", ({
  value: true
}));
exports.withStateValue = void 0;
var _react = _interopRequireWildcard(__webpack_require__(/*! react */ "react"));
var _excluded = ["value", "onChange"];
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
function _extends() {
  return _extends = Object.assign ? Object.assign.bind() : function (n) {
    for (var e = 1; e < arguments.length; e++) {
      var t = arguments[e];
      for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]);
    }
    return n;
  }, _extends.apply(null, arguments);
}
function _slicedToArray(r, e) {
  return _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest();
}
function _nonIterableRest() {
  throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.");
}
function _unsupportedIterableToArray(r, a) {
  if (r) {
    if ("string" == typeof r) return _arrayLikeToArray(r, a);
    var t = {}.toString.call(r).slice(8, -1);
    return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0;
  }
}
function _arrayLikeToArray(r, a) {
  (null == a || a > r.length) && (a = r.length);
  for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e];
  return n;
}
function _iterableToArrayLimit(r, l) {
  var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"];
  if (Array.isArray(r) && (null == t || t === ("undefined" != typeof Symbol && [][Symbol.iterator]) || t === []["@@iterator"])) return r;
  if (null != t) {
    var e,
      n,
      i,
      a,
      o = [],
      u = !0,
      f = !1;
    try {
      if (i = (t = t.call(r)).next, 0 === l) {
        if (Object(t) !== t) return;
        u = !1;
      } else for (; !(u = (e = i.call(t)).done) && (o.push(e.value), o.length !== l); u = !0);
    } catch (r) {
      f = !0, n = r;
    } finally {
      try {
        if (!u && null != (a = t["return"]) && (a = a.call(t), Object(a) !== a)) return;
      } finally {
        if (f) throw n;
      }
    }
    return o;
  }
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
// eslint-disable-line @typescript-eslint/no-explicit-any

// eslint-disable-next-line @typescript-eslint/no-explicit-any
var withStateValue = exports.withStateValue = function withStateValue(WrappedComponent) {
  var _WrappedComponent$dis;
  var WrapperComponent = function WrapperComponent(_ref) {
    var value = _ref.value,
      onChange = _ref.onChange,
      restProps = _objectWithoutProperties(_ref, _excluded);
    var _useState = (0, _react.useState)(value),
      _useState2 = _slicedToArray(_useState, 2),
      componentValue = _useState2[0],
      setComponentValue = _useState2[1];
    var handleChange = function handleChange() {
      setComponentValue(arguments.length <= 0 ? undefined : arguments[0]);
      if (onChange) {
        onChange.apply(void 0, arguments);
      }
    };
    (0, _react.useEffect)(function () {
      setComponentValue(value);
    }, [value]);
    return /*#__PURE__*/_react["default"].createElement(WrappedComponent, _extends({}, restProps, {
      onChange: handleChange,
      value: componentValue
    }));
  };
  WrapperComponent.displayName = "withStateValue(".concat((_WrappedComponent$dis = WrappedComponent.displayName) !== null && _WrappedComponent$dis !== void 0 ? _WrappedComponent$dis : WrappedComponent.name, ")");
  return WrapperComponent;
};

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/hooks/generators.js":
/*!**********************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/hooks/generators.js ***!
  \**********************************************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {



Object.defineProperty(exports, "__esModule", ({
  value: true
}));
exports.useGetOrCreateId = void 0;
var _react = __webpack_require__(/*! react */ "react");
var useGetOrCreateId = exports.useGetOrCreateId = function useGetOrCreateId(id) {
  var generatedId = (0, _react.useId)();
  return id !== null && id !== void 0 ? id : generatedId;
};

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/partials/BaseChoiceInput/BaseChoiceInput.js":
/*!**********************************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/partials/BaseChoiceInput/BaseChoiceInput.js ***!
  \**********************************************************************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {



Object.defineProperty(exports, "__esModule", ({
  value: true
}));
exports.BaseChoiceInput = void 0;
var _react = _interopRequireDefault(__webpack_require__(/*! react */ "react"));
var _BaseInput = __webpack_require__(/*! ../BaseInput */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/partials/BaseInput/index.js");
var _idsCore = __webpack_require__(/*! @ids-core */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-core/dist/index.js");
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
function ownKeys(e, r) {
  var t = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var o = Object.getOwnPropertySymbols(e);
    r && (o = o.filter(function (r) {
      return Object.getOwnPropertyDescriptor(e, r).enumerable;
    })), t.push.apply(t, o);
  }
  return t;
}
function _objectSpread(e) {
  for (var r = 1; r < arguments.length; r++) {
    var t = null != arguments[r] ? arguments[r] : {};
    r % 2 ? ownKeys(Object(t), !0).forEach(function (r) {
      _defineProperty(e, r, t[r]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys(Object(t)).forEach(function (r) {
      Object.defineProperty(e, r, Object.getOwnPropertyDescriptor(t, r));
    });
  }
  return e;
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
var BaseChoiceInput = exports.BaseChoiceInput = function BaseChoiceInput(_ref) {
  var name = _ref.name,
    type = _ref.type,
    _ref$onBlur = _ref.onBlur,
    onBlur = _ref$onBlur === void 0 ? function () {
      return undefined;
    } : _ref$onBlur,
    _ref$onChange = _ref.onChange,
    onChange = _ref$onChange === void 0 ? function () {
      return undefined;
    } : _ref$onChange,
    _ref$onFocus = _ref.onFocus,
    onFocus = _ref$onFocus === void 0 ? function () {
      return undefined;
    } : _ref$onFocus,
    _ref$onInput = _ref.onInput,
    onInput = _ref$onInput === void 0 ? function () {
      return undefined;
    } : _ref$onInput,
    _ref$checked = _ref.checked,
    checked = _ref$checked === void 0 ? false : _ref$checked,
    _ref$className = _ref.className,
    className = _ref$className === void 0 ? '' : _ref$className,
    _ref$disabled = _ref.disabled,
    disabled = _ref$disabled === void 0 ? false : _ref$disabled,
    _ref$error = _ref.error,
    error = _ref$error === void 0 ? false : _ref$error,
    _ref$extraAria = _ref.extraAria,
    extraAria = _ref$extraAria === void 0 ? {} : _ref$extraAria,
    id = _ref.id,
    ref = _ref.ref,
    _ref$title = _ref.title,
    title = _ref$title === void 0 ? '' : _ref$title,
    _ref$value = _ref.value,
    value = _ref$value === void 0 ? '' : _ref$value;
  var componentClassName = (0, _idsCore.createCssClassNames)(_defineProperty({}, className, !!className));
  var componentOnBlur = function componentOnBlur(event) {
    onBlur(event);
  };
  var componentOnChange = function componentOnChange(event) {
    onChange(event.target.checked, event);
  };
  var componentOnFocus = function componentOnFocus(event) {
    onFocus(event);
  };
  var componentOnInput = function componentOnInput(event) {
    onInput(event);
  };
  return /*#__PURE__*/_react["default"].createElement(_BaseInput.BaseInput, {
    className: componentClassName,
    disabled: disabled,
    error: error,
    extraInputAttrs: _objectSpread({
      checked: checked,
      onBlur: componentOnBlur,
      onChange: componentOnChange,
      onFocus: componentOnFocus,
      onInput: componentOnInput
    }, extraAria),
    id: id,
    name: name,
    ref: ref,
    title: title,
    type: type,
    value: value
  });
};

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/partials/BaseChoiceInput/BaseChoiceInput.types.js":
/*!****************************************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/partials/BaseChoiceInput/BaseChoiceInput.types.js ***!
  \****************************************************************************************************************************************************/
/***/ (function(__unused_webpack_module, exports) {



Object.defineProperty(exports, "__esModule", ({
  value: true
}));
exports.INPUT_CHOICE_TYPE_VALUES = void 0;
var INPUT_CHOICE_TYPE_VALUES = exports.INPUT_CHOICE_TYPE_VALUES = ['checkbox', 'radio'];

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/partials/BaseChoiceInput/index.js":
/*!************************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/partials/BaseChoiceInput/index.js ***!
  \************************************************************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {



Object.defineProperty(exports, "__esModule", ({
  value: true
}));
var _BaseChoiceInput = __webpack_require__(/*! ./BaseChoiceInput */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/partials/BaseChoiceInput/BaseChoiceInput.js");
Object.keys(_BaseChoiceInput).forEach(function (key) {
  if (key === "default" || key === "__esModule") return;
  if (key in exports && exports[key] === _BaseChoiceInput[key]) return;
  Object.defineProperty(exports, key, {
    enumerable: true,
    get: function get() {
      return _BaseChoiceInput[key];
    }
  });
});
var _BaseChoiceInput2 = __webpack_require__(/*! ./BaseChoiceInput.types */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/partials/BaseChoiceInput/BaseChoiceInput.types.js");
Object.keys(_BaseChoiceInput2).forEach(function (key) {
  if (key === "default" || key === "__esModule") return;
  if (key in exports && exports[key] === _BaseChoiceInput2[key]) return;
  Object.defineProperty(exports, key, {
    enumerable: true,
    get: function get() {
      return _BaseChoiceInput2[key];
    }
  });
});

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/partials/BaseChoiceInputField/BaseChoiceInputField.js":
/*!********************************************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/partials/BaseChoiceInputField/BaseChoiceInputField.js ***!
  \********************************************************************************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {



Object.defineProperty(exports, "__esModule", ({
  value: true
}));
exports.BaseChoiceInputField = void 0;
var _react = _interopRequireDefault(__webpack_require__(/*! react */ "react"));
var _ChoiceInputLabel = __webpack_require__(/*! ../../components/ChoiceInputLabel */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/ChoiceInputLabel/index.js");
var _idsCore = __webpack_require__(/*! @ids-core */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-core/dist/index.js");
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
var BaseChoiceInputField = exports.BaseChoiceInputField = function BaseChoiceInputField(_ref) {
  var children = _ref.children,
    _ref$className = _ref.className,
    className = _ref$className === void 0 ? '' : _ref$className,
    _ref$disabled = _ref.disabled,
    disabled = _ref$disabled === void 0 ? false : _ref$disabled,
    _ref$error = _ref.error,
    error = _ref$error === void 0 ? false : _ref$error,
    id = _ref.id,
    _ref$inputWrapperClas = _ref.inputWrapperClassName,
    inputWrapperClassName = _ref$inputWrapperClas === void 0 ? '' : _ref$inputWrapperClas,
    _ref$labelClassName = _ref.labelClassName,
    labelClassName = _ref$labelClassName === void 0 ? '' : _ref$labelClassName,
    renderInput = _ref.renderInput;
  var componentClassName = (0, _idsCore.createCssClassNames)(_defineProperty({
    'ids-choice-input-field': true,
    'ids-choice-input-field--disabled': disabled,
    'ids-choice-input-field--error': error
  }, className, true));
  var componentInputWrapperClassName = (0, _idsCore.createCssClassNames)(_defineProperty({
    'ids-choice-input-field__input-wrapper': true
  }, inputWrapperClassName, true));
  var componentLabelClassName = (0, _idsCore.createCssClassNames)(_defineProperty({
    'ids-choice-input-field__label': true
  }, labelClassName, true));
  return /*#__PURE__*/_react["default"].createElement("div", {
    className: componentClassName
  }, /*#__PURE__*/_react["default"].createElement("div", {
    className: componentInputWrapperClassName
  }, renderInput()), /*#__PURE__*/_react["default"].createElement(_ChoiceInputLabel.ChoiceInputLabel, {
    className: componentLabelClassName,
    htmlFor: id
  }, children));
};

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/partials/BaseChoiceInputField/BaseChoiceInputField.types.js":
/*!**************************************************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/partials/BaseChoiceInputField/BaseChoiceInputField.types.js ***!
  \**************************************************************************************************************************************************************/
/***/ (function(__unused_webpack_module, exports) {



Object.defineProperty(exports, "__esModule", ({
  value: true
}));

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/partials/BaseChoiceInputField/index.js":
/*!*****************************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/partials/BaseChoiceInputField/index.js ***!
  \*****************************************************************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {



Object.defineProperty(exports, "__esModule", ({
  value: true
}));
var _BaseChoiceInputField = __webpack_require__(/*! ./BaseChoiceInputField */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/partials/BaseChoiceInputField/BaseChoiceInputField.js");
Object.keys(_BaseChoiceInputField).forEach(function (key) {
  if (key === "default" || key === "__esModule") return;
  if (key in exports && exports[key] === _BaseChoiceInputField[key]) return;
  Object.defineProperty(exports, key, {
    enumerable: true,
    get: function get() {
      return _BaseChoiceInputField[key];
    }
  });
});
var _BaseChoiceInputField2 = __webpack_require__(/*! ./BaseChoiceInputField.types */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/partials/BaseChoiceInputField/BaseChoiceInputField.types.js");
Object.keys(_BaseChoiceInputField2).forEach(function (key) {
  if (key === "default" || key === "__esModule") return;
  if (key in exports && exports[key] === _BaseChoiceInputField2[key]) return;
  Object.defineProperty(exports, key, {
    enumerable: true,
    get: function get() {
      return _BaseChoiceInputField2[key];
    }
  });
});

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/partials/BaseField/BaseField.js":
/*!**********************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/partials/BaseField/BaseField.js ***!
  \**********************************************************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {



Object.defineProperty(exports, "__esModule", ({
  value: true
}));
exports.BaseField = void 0;
var _react = _interopRequireDefault(__webpack_require__(/*! react */ "react"));
var _HelperText = __webpack_require__(/*! ../../components/HelperText */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/HelperText/index.js");
var _Label = __webpack_require__(/*! ../../components/Label */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/Label/index.js");
var _idsCore = __webpack_require__(/*! @ids-core */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-core/dist/index.js");
var _excluded = ["children"],
  _excluded2 = ["children"];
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
var BaseField = exports.BaseField = function BaseField(_ref) {
  var children = _ref.children,
    _ref$className = _ref.className,
    className = _ref$className === void 0 ? '' : _ref$className,
    helperText = _ref.helperText,
    label = _ref.label,
    type = _ref.type;
  var classes = (0, _idsCore.createCssClassNames)(_defineProperty(_defineProperty({
    'ids-field': true
  }, "ids-field--".concat(type), true), className, !!className));
  var renderLabel = function renderLabel() {
    if (!label) {
      return null;
    }
    var labelContent = label.children,
      labelProps = _objectWithoutProperties(label, _excluded);
    return /*#__PURE__*/_react["default"].createElement("div", {
      className: "ids-field__label-wrapper"
    }, /*#__PURE__*/_react["default"].createElement(_Label.Label, labelProps, labelContent));
  };
  var renderHelperText = function renderHelperText() {
    if (!helperText) {
      return null;
    }
    var helperTextContent = helperText.children,
      helperTextProps = _objectWithoutProperties(helperText, _excluded2);
    return /*#__PURE__*/_react["default"].createElement("div", {
      className: "ids-field__helper-text-wrapper"
    }, /*#__PURE__*/_react["default"].createElement(_HelperText.HelperText, helperTextProps, helperTextContent));
  };
  return /*#__PURE__*/_react["default"].createElement("div", {
    className: classes
  }, renderLabel(), /*#__PURE__*/_react["default"].createElement("div", {
    className: "ids-field__source-wrapper"
  }, children), renderHelperText());
};

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/partials/BaseField/BaseField.types.js":
/*!****************************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/partials/BaseField/BaseField.types.js ***!
  \****************************************************************************************************************************************/
/***/ (function(__unused_webpack_module, exports) {



Object.defineProperty(exports, "__esModule", ({
  value: true
}));

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/partials/BaseField/index.js":
/*!******************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/partials/BaseField/index.js ***!
  \******************************************************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {



Object.defineProperty(exports, "__esModule", ({
  value: true
}));
var _BaseField = __webpack_require__(/*! ./BaseField */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/partials/BaseField/BaseField.js");
Object.keys(_BaseField).forEach(function (key) {
  if (key === "default" || key === "__esModule") return;
  if (key in exports && exports[key] === _BaseField[key]) return;
  Object.defineProperty(exports, key, {
    enumerable: true,
    get: function get() {
      return _BaseField[key];
    }
  });
});
var _BaseField2 = __webpack_require__(/*! ./BaseField.types */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/partials/BaseField/BaseField.types.js");
Object.keys(_BaseField2).forEach(function (key) {
  if (key === "default" || key === "__esModule") return;
  if (key in exports && exports[key] === _BaseField2[key]) return;
  Object.defineProperty(exports, key, {
    enumerable: true,
    get: function get() {
      return _BaseField2[key];
    }
  });
});

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/partials/BaseInput/BaseInput.js":
/*!**********************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/partials/BaseInput/BaseInput.js ***!
  \**********************************************************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {



function _typeof(o) {
  "@babel/helpers - typeof";

  return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) {
    return typeof o;
  } : function (o) {
    return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o;
  }, _typeof(o);
}
Object.defineProperty(exports, "__esModule", ({
  value: true
}));
exports.BaseInput = void 0;
var _react = _interopRequireDefault(__webpack_require__(/*! react */ "react"));
var _idsCore = __webpack_require__(/*! @ids-core */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-core/dist/index.js");
var _generators = __webpack_require__(/*! ../../hooks/generators */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/hooks/generators.js");
var _excluded = ["className"];
function _interopRequireDefault(e) {
  return e && e.__esModule ? e : {
    "default": e
  };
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
var BaseInput = exports.BaseInput = function BaseInput(_ref) {
  var name = _ref.name,
    _ref$disabled = _ref.disabled,
    disabled = _ref$disabled === void 0 ? false : _ref$disabled,
    _ref$error = _ref.error,
    error = _ref$error === void 0 ? false : _ref$error,
    _ref$className = _ref.className,
    className = _ref$className === void 0 ? '' : _ref$className,
    _ref$extraInputAttrs = _ref.extraInputAttrs,
    extraInputAttrs = _ref$extraInputAttrs === void 0 ? {} : _ref$extraInputAttrs,
    id = _ref.id,
    ref = _ref.ref,
    _ref$required = _ref.required,
    required = _ref$required === void 0 ? false : _ref$required,
    _ref$size = _ref.size,
    size = _ref$size === void 0 ? 'medium' : _ref$size,
    _ref$title = _ref.title,
    title = _ref$title === void 0 ? '' : _ref$title,
    _ref$type = _ref.type,
    type = _ref$type === void 0 ? 'text' : _ref$type,
    _ref$value = _ref.value,
    value = _ref$value === void 0 ? '' : _ref$value;
  var componentId = (0, _generators.useGetOrCreateId)(id);
  var _extraInputAttrs$clas = extraInputAttrs.className,
    extraInputClassName = _extraInputAttrs$clas === void 0 ? '' : _extraInputAttrs$clas,
    restExtraInputAttrs = _objectWithoutProperties(extraInputAttrs, _excluded);
  var componentClassName = (0, _idsCore.createCssClassNames)(_defineProperty(_defineProperty(_defineProperty(_defineProperty(_defineProperty(_defineProperty(_defineProperty({
    'ids-input': true
  }, "ids-input--".concat(type), true), "ids-input--".concat(size), true), 'ids-input--disabled', disabled), 'ids-input--error', error), 'ids-input--required', required), className, !!className), extraInputClassName, !!extraInputClassName));
  return /*#__PURE__*/_react["default"].createElement("input", _extends({
    "aria-invalid": error,
    "aria-required": required,
    className: componentClassName,
    disabled: disabled,
    id: componentId,
    name: name,
    ref: ref,
    title: title,
    type: type,
    value: value
  }, restExtraInputAttrs));
};

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/partials/BaseInput/BaseInput.types.js":
/*!****************************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/partials/BaseInput/BaseInput.types.js ***!
  \****************************************************************************************************************************************/
/***/ (function(__unused_webpack_module, exports) {



Object.defineProperty(exports, "__esModule", ({
  value: true
}));
exports.BASE_INPUT_TYPE_VALUES = void 0;
var BASE_INPUT_TYPE_VALUES = exports.BASE_INPUT_TYPE_VALUES = ['text', 'password', 'email', 'number', 'tel', 'search', 'url', 'checkbox', 'radio', 'hidden'];

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/partials/BaseInput/index.js":
/*!******************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/partials/BaseInput/index.js ***!
  \******************************************************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {



Object.defineProperty(exports, "__esModule", ({
  value: true
}));
var _BaseInput = __webpack_require__(/*! ./BaseInput */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/partials/BaseInput/BaseInput.js");
Object.keys(_BaseInput).forEach(function (key) {
  if (key === "default" || key === "__esModule") return;
  if (key in exports && exports[key] === _BaseInput[key]) return;
  Object.defineProperty(exports, key, {
    enumerable: true,
    get: function get() {
      return _BaseInput[key];
    }
  });
});
var _BaseInput2 = __webpack_require__(/*! ./BaseInput.types */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/partials/BaseInput/BaseInput.types.js");
Object.keys(_BaseInput2).forEach(function (key) {
  if (key === "default" || key === "__esModule") return;
  if (key in exports && exports[key] === _BaseInput2[key]) return;
  Object.defineProperty(exports, key, {
    enumerable: true,
    get: function get() {
      return _BaseInput2[key];
    }
  });
});

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/partials/BaseInputsList/BaseInputsList.js":
/*!********************************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/partials/BaseInputsList/BaseInputsList.js ***!
  \********************************************************************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {



Object.defineProperty(exports, "__esModule", ({
  value: true
}));
exports.BaseInputsList = void 0;
var _react = _interopRequireDefault(__webpack_require__(/*! react */ "react"));
var _BaseField = __webpack_require__(/*! ../BaseField */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/partials/BaseField/index.js");
var _idsCore = __webpack_require__(/*! @ids-core */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-core/dist/index.js");
var _BaseInputsList = __webpack_require__(/*! ./BaseInputsList.types */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/partials/BaseInputsList/BaseInputsList.types.js");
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
var BaseInputsList = exports.BaseInputsList = function BaseInputsList(_ref) {
  var items = _ref.items,
    renderItem = _ref.renderItem,
    _ref$className = _ref.className,
    className = _ref$className === void 0 ? '' : _ref$className,
    _ref$direction = _ref.direction,
    direction = _ref$direction === void 0 ? _BaseInputsList.Direction.Vertical : _ref$direction,
    helperTextProps = _ref.helperTextProps,
    labelProps = _ref.labelProps;
  var listClassName = (0, _idsCore.createCssClassNames)(_defineProperty(_defineProperty({
    'ids-choice-inputs-list': true
  }, "ids-choice-inputs-list--".concat(direction), true), className, true));
  return /*#__PURE__*/_react["default"].createElement(_BaseField.BaseField, {
    className: listClassName,
    helperText: helperTextProps,
    label: labelProps,
    type: "list"
  }, /*#__PURE__*/_react["default"].createElement("div", {
    className: "ids-choice-inputs-list__items"
  }, items.map(function (item) {
    return renderItem(item);
  })));
};

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/partials/BaseInputsList/BaseInputsList.types.js":
/*!**************************************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/partials/BaseInputsList/BaseInputsList.types.js ***!
  \**************************************************************************************************************************************************/
/***/ (function(__unused_webpack_module, exports) {



Object.defineProperty(exports, "__esModule", ({
  value: true
}));
exports.Direction = void 0;
var Direction = exports.Direction = /*#__PURE__*/function (Direction) {
  Direction["Horizontal"] = "horizontal";
  Direction["Vertical"] = "vertical";
  return Direction;
}({});

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/partials/BaseInputsList/index.js":
/*!***********************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/partials/BaseInputsList/index.js ***!
  \***********************************************************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {



Object.defineProperty(exports, "__esModule", ({
  value: true
}));
var _BaseInputsList = __webpack_require__(/*! ./BaseInputsList */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/partials/BaseInputsList/BaseInputsList.js");
Object.keys(_BaseInputsList).forEach(function (key) {
  if (key === "default" || key === "__esModule") return;
  if (key in exports && exports[key] === _BaseInputsList[key]) return;
  Object.defineProperty(exports, key, {
    enumerable: true,
    get: function get() {
      return _BaseInputsList[key];
    }
  });
});
var _BaseInputsList2 = __webpack_require__(/*! ./BaseInputsList.types */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/partials/BaseInputsList/BaseInputsList.types.js");
Object.keys(_BaseInputsList2).forEach(function (key) {
  if (key === "default" || key === "__esModule") return;
  if (key in exports && exports[key] === _BaseInputsList2[key]) return;
  Object.defineProperty(exports, key, {
    enumerable: true,
    get: function get() {
      return _BaseInputsList2[key];
    }
  });
});

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/shared/validators.js":
/*!***********************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/shared/validators.js ***!
  \***********************************************************************************************************************/
/***/ (function(__unused_webpack_module, exports) {



Object.defineProperty(exports, "__esModule", ({
  value: true
}));
exports.validateInput = void 0;
function _toConsumableArray(r) {
  var a = _iterableToArray(r);
  return a === r ? _arrayLikeToArray(r) : a || _unsupportedIterableToArray(r) || _nonIterableSpread();
}
function _nonIterableSpread() {
  throw new TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.");
}
function _unsupportedIterableToArray(r, a) {
  if (r) {
    if ("string" == typeof r) return _arrayLikeToArray(r, a);
    var t = {}.toString.call(r).slice(8, -1);
    return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0;
  }
}
function _iterableToArray(r) {
  var e = "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"];
  if (Array.isArray(r) && (null == e || e === ("undefined" != typeof Symbol && [][Symbol.iterator]) || e === []["@@iterator"])) return r;
  if (null != e) {
    for (var t, o = [], a = e.call(r); !(t = a.next()).done;) o.push(t.value);
    return o;
  }
}
function _arrayLikeToArray(r, a) {
  (null == a || a > r.length) && (a = r.length);
  for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e];
  return n;
}
var validateInput = exports.validateInput = function validateInput(value, validators) {
  var errors = validators.reduce(function (errorsAcc, validator) {
    if (!validator.validate(value)) {
      return [].concat(_toConsumableArray(errorsAcc), [validator.getErrorMessage()]);
    }
    return errorsAcc;
  }, []);
  return {
    isValid: !errors.length,
    messages: errors
  };
};

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/ui/ClearBtn/ClearBtn.js":
/*!**************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/ui/ClearBtn/ClearBtn.js ***!
  \**************************************************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {



Object.defineProperty(exports, "__esModule", ({
  value: true
}));
exports.ClearBtn = void 0;
var _react = _interopRequireWildcard(__webpack_require__(/*! react */ "react"));
var _Button = __webpack_require__(/*! ../../components/Button */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/Button/index.js");
var _Translator = __webpack_require__(/*! ../../context/Translator */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/context/Translator/index.js");
var _idsCore = __webpack_require__(/*! @ids-core */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-core/dist/index.js");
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
var ClearBtn = exports.ClearBtn = function ClearBtn(_ref) {
  var onClick = _ref.onClick,
    _ref$disabled = _ref.disabled,
    disabled = _ref$disabled === void 0 ? false : _ref$disabled;
  var Translator = (0, _react.useContext)(_Translator.TranslatorContext);
  var clearMsg = Translator.trans(/*@Desc("Clear")*/'ids.clear_btn.label');
  var componentClassName = (0, _idsCore.createCssClassNames)({
    'ids-clear-btn': true
  });
  return /*#__PURE__*/_react["default"].createElement(_Button.Button, {
    ariaLabel: clearMsg,
    className: componentClassName,
    disabled: disabled,
    icon: "discard",
    onClick: onClick,
    size: _Button.ButtonSize.Small,
    title: clearMsg,
    type: _Button.ButtonType.TertiaryAlt
  });
};

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/ui/ClearBtn/ClearBtn.types.js":
/*!********************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/ui/ClearBtn/ClearBtn.types.js ***!
  \********************************************************************************************************************************/
/***/ (function(__unused_webpack_module, exports) {



Object.defineProperty(exports, "__esModule", ({
  value: true
}));

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/ui/ClearBtn/index.js":
/*!***********************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/ui/ClearBtn/index.js ***!
  \***********************************************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {



Object.defineProperty(exports, "__esModule", ({
  value: true
}));
var _ClearBtn = __webpack_require__(/*! ./ClearBtn */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/ui/ClearBtn/ClearBtn.js");
Object.keys(_ClearBtn).forEach(function (key) {
  if (key === "default" || key === "__esModule") return;
  if (key in exports && exports[key] === _ClearBtn[key]) return;
  Object.defineProperty(exports, key, {
    enumerable: true,
    get: function get() {
      return _ClearBtn[key];
    }
  });
});
var _ClearBtn2 = __webpack_require__(/*! ./ClearBtn.types */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/ui/ClearBtn/ClearBtn.types.js");
Object.keys(_ClearBtn2).forEach(function (key) {
  if (key === "default" || key === "__esModule") return;
  if (key in exports && exports[key] === _ClearBtn2[key]) return;
  Object.defineProperty(exports, key, {
    enumerable: true,
    get: function get() {
      return _ClearBtn2[key];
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
;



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
      name: "form-check",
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
;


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
;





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
    name: "add",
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
/* harmony import */ var _translation_selector_translation_selector__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../translation-selector/translation.selector */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/translation-selector/translation.selector.js");
/* harmony import */ var _ids_components_components_Button__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! @ids-components/components/Button */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/Button/index.js");
/* harmony import */ var _ids_components_components_Button__WEBPACK_IMPORTED_MODULE_3___default = /*#__PURE__*/__webpack_require__.n(_ids_components_components_Button__WEBPACK_IMPORTED_MODULE_3__);
/* harmony import */ var _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! @ibexa-admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper.js");
/* harmony import */ var _services_universal_discovery_service__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ../../services/universal.discovery.service */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/services/universal.discovery.service.js");
/* harmony import */ var _universal_discovery_module__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! ../..//universal.discovery.module */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/universal.discovery.module.js");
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
;






var ContentEditButton = function ContentEditButton(_ref) {
  var version = _ref.version,
    location = _ref.location,
    isDisabled = _ref.isDisabled,
    _ref$label = _ref.label,
    label = _ref$label === void 0 ? null : _ref$label;
  var Routing = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_4__.getRouting)();
  var adminUiConfig = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_4__.getAdminUiConfig)();
  var restInfo = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_6__.RestInfoContext);
  var allowRedirects = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_6__.AllowRedirectsContext);
  var _useContext = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_6__.EditOnTheFlyDataContext),
    _useContext2 = _slicedToArray(_useContext, 2),
    setEditOnTheFlyData = _useContext2[1];
  var _useContext3 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_6__.ActiveTabContext),
    _useContext4 = _slicedToArray(_useContext3, 2),
    setActiveTab = _useContext4[1];
  var contentTypesMap = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_6__.ContentTypesMapContext);
  var _useState = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(false),
    _useState2 = _slicedToArray(_useState, 2),
    isTranslationSelectorVisible = _useState2[0],
    setIsTranslationSelectorVisible = _useState2[1];
  var contentTypeInfo = contentTypesMap[location.ContentInfo.Content.ContentType._href];
  var isUserContentType = adminUiConfig.userContentTypes.includes(contentTypeInfo.identifier);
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
    ;(0,_services_universal_discovery_service__WEBPACK_IMPORTED_MODULE_5__.createDraft)(_objectSpread(_objectSpread({}, restInfo), {}, {
      contentId: contentId
    }), function (response) {
      return redirectToContentEdit(contentId, response.Version.VersionInfo.versionNo, languageCode, location.id);
    });
  };
  var renderTranslationSelector = function renderTranslationSelector() {
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_translation_selector_translation_selector__WEBPACK_IMPORTED_MODULE_2__["default"], {
      hideTranslationSelector: hideTranslationSelector,
      selectTranslation: editContent,
      version: version,
      isOpen: isTranslationSelectorVisible && version
    });
  };
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "c-content-edit-button"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_ids_components_components_Button__WEBPACK_IMPORTED_MODULE_3__.Button, {
    type: _ids_components_components_Button__WEBPACK_IMPORTED_MODULE_3__.ButtonType.TertiaryAlt,
    size: _ids_components_components_Button__WEBPACK_IMPORTED_MODULE_3__.ButtonSize.Small,
    icon: "edit",
    onClick: toggleTranslationSelectorVisibility,
    disabled: !version || isDisabled,
    className: "c-content-edit-button__btn",
    extraAria: {
      'data-tooltip-container-selector': '.c-udw-tab'
    }
  }, label), renderTranslationSelector());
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
;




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
/* harmony import */ var _ids_components_components_Checkbox__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @ids-components/components/Checkbox */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/Checkbox/index.js");
/* harmony import */ var _ids_components_components_Checkbox__WEBPACK_IMPORTED_MODULE_2___default = /*#__PURE__*/__webpack_require__.n(_ids_components_components_Checkbox__WEBPACK_IMPORTED_MODULE_2__);
/* harmony import */ var _common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../../../common/helpers/css.class.names */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/helpers/css.class.names.js");
/* harmony import */ var _universal_discovery_module__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ../../universal.discovery.module */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/universal.discovery.module.js");
function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t.return && (u = t.return(), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }
;




var ToggleSelection = function ToggleSelection(_ref) {
  var multiple = _ref.multiple,
    location = _ref.location,
    _ref$isDisabled = _ref.isDisabled,
    isDisabled = _ref$isDisabled === void 0 ? false : _ref$isDisabled,
    _ref$isHidden = _ref.isHidden,
    isHidden = _ref$isHidden === void 0 ? false : _ref$isHidden;
  var _useContext = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_universal_discovery_module__WEBPACK_IMPORTED_MODULE_4__.SelectedLocationsContext),
    _useContext2 = _slicedToArray(_useContext, 2),
    selectedLocations = _useContext2[0],
    dispatchSelectedLocationsAction = _useContext2[1];
  var isSelected = selectedLocations.some(function (selectedItem) {
    return selectedItem.location.id === location.id;
  });
  var className = (0,_common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_3__.createCssClassNames)({
    'c-udw-toggle-selection ids-input ids-input--checkbox': true,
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
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_ids_components_components_Checkbox__WEBPACK_IMPORTED_MODULE_2__.CheckboxInput, {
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
/* harmony import */ var _ids_components_components_InputText__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @ids-components/components/InputText */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/InputText/index.js");
/* harmony import */ var _ids_components_components_InputText__WEBPACK_IMPORTED_MODULE_2___default = /*#__PURE__*/__webpack_require__.n(_ids_components_components_InputText__WEBPACK_IMPORTED_MODULE_2__);
/* harmony import */ var _common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../../../common/helpers/css.class.names */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/helpers/css.class.names.js");
/* harmony import */ var _ids_components_components_Button__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! @ids-components/components/Button */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/Button/index.js");
/* harmony import */ var _ids_components_components_Button__WEBPACK_IMPORTED_MODULE_4___default = /*#__PURE__*/__webpack_require__.n(_ids_components_components_Button__WEBPACK_IMPORTED_MODULE_4__);
/* harmony import */ var _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! @ibexa-admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper.js");
function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t.return && (u = t.return(), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }
;





var MIN_ITEMS_WITH_SEARCH = 10;
var TranslationSelectorButton = function TranslationSelectorButton(_ref) {
  var hideTranslationSelector = _ref.hideTranslationSelector,
    selectTranslation = _ref.selectTranslation,
    version = _ref.version,
    isOpen = _ref.isOpen;
  var Translator = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_5__.getTranslator)();
  var adminUiConfig = (0,_ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_context_helper__WEBPACK_IMPORTED_MODULE_5__.getAdminUiConfig)();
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
  var containerClassName = (0,_common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_3__.createCssClassNames)({
    'c-translation-selector': true,
    'ibexa-extra-actions': true,
    'ibexa-extra-actions--edit': true,
    'ibexa-extra-actions--full-height': true,
    'ibexa-extra-actions--hidden': !isOpen,
    'ibexa-extra-actions--has-search': isSearchEnabled
  });
  var searchInputWrapperClassName = (0,_common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_3__.createCssClassNames)({
    'ibexa-instant-filter__input-wrapper': true,
    'ibexa-instant-filter__input-wrapper--hidden': !isSearchEnabled
  });
  var renderLanguages = function renderLanguages() {
    return filteredLanguageCodes.map(function (languageCode) {
      var languageNodeClassName = (0,_common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_3__.createCssClassNames)({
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
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_ids_components_components_InputText__WEBPACK_IMPORTED_MODULE_2__.InputTextInput, {
    extraInputAttrs: {
      className: 'ibexa-instant-filter__input'
    },
    name: "translation-filter",
    onChange: setFilterQuery,
    placeholder: Translator.trans(/*@Desc("Search...")*/'instant.filter.languages.placeholder', {}, 'ibexa_universal_discovery_widget'),
    value: filterQuery
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "ibexa-instant-filter__desc"
  }, Translator.trans(/*@Desc("Languages")*/'meta_preview.instant.filter.languages.select_language.desc', {}, 'ibexa_universal_discovery_widget')), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "ibexa-instant-filter__items"
  }, renderLanguages()))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: "ibexa-extra-actions__confirm-wrapper"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_ids_components_components_Button__WEBPACK_IMPORTED_MODULE_4__.Button, {
    type: _ids_components_components_Button__WEBPACK_IMPORTED_MODULE_4__.ButtonType.Primary,
    className: "ibexa-extra-actions__confirm-btn",
    disabled: !activeLanguage,
    onClick: function onClick() {
      return selectTranslation(activeLanguage);
    }
  }, Translator.trans(/*@Desc("Edit")*/'meta_preview.edit.languages.edit', {}, 'ibexa_universal_discovery_widget')), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_ids_components_components_Button__WEBPACK_IMPORTED_MODULE_4__.Button, {
    type: _ids_components_components_Button__WEBPACK_IMPORTED_MODULE_4__.ButtonType.Secondary,
    onClick: hideTranslationSelector,
    className: "ids-btn--close"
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
;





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
;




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

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/content.meta.preview.module.js":
/*!********************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/content.meta.preview.module.js ***!
  \********************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _common_thumbnail_thumbnail__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../common/thumbnail/thumbnail */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/thumbnail/thumbnail.tsx");
/* harmony import */ var _common_thumbnail_thumbnail__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(_common_thumbnail_thumbnail__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../common/helpers/css.class.names */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/helpers/css.class.names.js");
/* harmony import */ var _common_spinner_spinner__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../common/spinner/spinner */ "./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/common/spinner/spinner.js");
/* harmony import */ var _ids_components_components_Button__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! @ids-components/components/Button */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-components/dist/components/Button/index.js");
/* harmony import */ var _ids_components_components_Button__WEBPACK_IMPORTED_MODULE_4___default = /*#__PURE__*/__webpack_require__.n(_ids_components_components_Button__WEBPACK_IMPORTED_MODULE_4__);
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
;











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
  var bookmarkIconName = bookmarked ? 'favourite-filled' : 'favourite-outline';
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
    var bookmarksAddLabel = Translator.trans(/* @Desc("Add to favourites") */'meta_preview.bookmarks_add', {}, 'ibexa_universal_discovery_widget');
    var bookmarksRemoveLabel = Translator.trans(/* @Desc("Remove from favourites") */'meta_preview.bookrmarks_remove', {}, 'ibexa_universal_discovery_widget');
    var previewButton = allowRedirects ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
      className: "c-content-meta-preview__action-item"
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_ids_components_components_Button__WEBPACK_IMPORTED_MODULE_4__.Button, {
      type: _ids_components_components_Button__WEBPACK_IMPORTED_MODULE_4__.ButtonType.TertiaryAlt,
      size: _ids_components_components_Button__WEBPACK_IMPORTED_MODULE_4__.ButtonSize.Small,
      icon: "visibility",
      onClick: previewContent,
      className: "c-content-meta-preview__preview-button"
    }, previewLabel)) : null;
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
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_ids_components_components_Button__WEBPACK_IMPORTED_MODULE_4__.Button, {
      type: _ids_components_components_Button__WEBPACK_IMPORTED_MODULE_4__.ButtonType.TertiaryAlt,
      size: _ids_components_components_Button__WEBPACK_IMPORTED_MODULE_4__.ButtonSize.Small,
      icon: bookmarkIconName,
      onClick: toggleBookmarked,
      className: "c-content-meta-preview__toggle-bookmark-button"
    }, bookmarked ? bookmarksRemoveLabel : bookmarksAddLabel)));
  };
  var renderMetaPreviewLoadingSpinner = function renderMetaPreviewLoadingSpinner() {
    var spinnerWrapperClassName = (0,_common_helpers_css_class_names__WEBPACK_IMPORTED_MODULE_2__.createCssClassNames)({
      'c-content-meta-preview__loading-spinner-wrapper': true,
      'c-content-meta-preview__loading-spinner-wrapper--hidden': isLocationDataLoaded
    });
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
      className: spinnerWrapperClassName
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_common_spinner_spinner__WEBPACK_IMPORTED_MODULE_3__["default"], null));
  };
  var renderMetaPreview = function renderMetaPreview() {
    if (!isLocationDataLoaded) {
      return;
    }
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement((react__WEBPACK_IMPORTED_MODULE_0___default().Fragment), null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
      className: "c-content-meta-preview__preview"
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement((_common_thumbnail_thumbnail__WEBPACK_IMPORTED_MODULE_1___default()), {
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

/***/ })

},
/******/ function(__webpack_require__) { // webpackRuntimeModules
/******/ var __webpack_exec__ = function(moduleId) { return __webpack_require__(moduleId); }
/******/ var __webpack_exports__ = (__webpack_exec__("./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/content.meta.preview.module.js"), __webpack_exec__("./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/content-create-button/content.create.button.js"), __webpack_exec__("./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/content-edit-button/selected.item.edit.button.js"), __webpack_exec__("./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/sort-switcher/sort.switcher.js"), __webpack_exec__("./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/view-switcher/view.switcher.js"), __webpack_exec__("./vendor/se7enxweb/admin-ui/src/bundle/ui-dev/src/modules/universal-discovery/components/tree-item-toggle-selection/tree.item.toggle.selection.js"));
/******/ }
]);