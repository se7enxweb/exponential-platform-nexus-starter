(self["webpackChunk"] = self["webpackChunk"] || []).push([["ibexa-admin-ui-reset-password-js"],{

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/createPopper.js":
/*!*****************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/createPopper.js ***!
  \*****************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   createPopper: function() { return /* binding */ createPopper; },
/* harmony export */   detectOverflow: function() { return /* reexport safe */ _utils_detectOverflow_js__WEBPACK_IMPORTED_MODULE_7__["default"]; },
/* harmony export */   popperGenerator: function() { return /* binding */ popperGenerator; }
/* harmony export */ });
/* harmony import */ var _dom_utils_getCompositeRect_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./dom-utils/getCompositeRect.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getCompositeRect.js");
/* harmony import */ var _dom_utils_getLayoutRect_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./dom-utils/getLayoutRect.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getLayoutRect.js");
/* harmony import */ var _dom_utils_listScrollParents_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./dom-utils/listScrollParents.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/listScrollParents.js");
/* harmony import */ var _dom_utils_getOffsetParent_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./dom-utils/getOffsetParent.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getOffsetParent.js");
/* harmony import */ var _utils_orderModifiers_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ./utils/orderModifiers.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/utils/orderModifiers.js");
/* harmony import */ var _utils_debounce_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ./utils/debounce.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/utils/debounce.js");
/* harmony import */ var _utils_mergeByName_js__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! ./utils/mergeByName.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/utils/mergeByName.js");
/* harmony import */ var _utils_detectOverflow_js__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! ./utils/detectOverflow.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/utils/detectOverflow.js");
/* harmony import */ var _dom_utils_instanceOf_js__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! ./dom-utils/instanceOf.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/instanceOf.js");









var DEFAULT_OPTIONS = {
  placement: 'bottom',
  modifiers: [],
  strategy: 'absolute'
};
function areValidElements() {
  for (var _len = arguments.length, args = new Array(_len), _key = 0; _key < _len; _key++) {
    args[_key] = arguments[_key];
  }
  return !args.some(function (element) {
    return !(element && typeof element.getBoundingClientRect === 'function');
  });
}
function popperGenerator(generatorOptions) {
  if (generatorOptions === void 0) {
    generatorOptions = {};
  }
  var _generatorOptions = generatorOptions,
    _generatorOptions$def = _generatorOptions.defaultModifiers,
    defaultModifiers = _generatorOptions$def === void 0 ? [] : _generatorOptions$def,
    _generatorOptions$def2 = _generatorOptions.defaultOptions,
    defaultOptions = _generatorOptions$def2 === void 0 ? DEFAULT_OPTIONS : _generatorOptions$def2;
  return function createPopper(reference, popper, options) {
    if (options === void 0) {
      options = defaultOptions;
    }
    var state = {
      placement: 'bottom',
      orderedModifiers: [],
      options: Object.assign({}, DEFAULT_OPTIONS, defaultOptions),
      modifiersData: {},
      elements: {
        reference: reference,
        popper: popper
      },
      attributes: {},
      styles: {}
    };
    var effectCleanupFns = [];
    var isDestroyed = false;
    var instance = {
      state: state,
      setOptions: function setOptions(setOptionsAction) {
        var options = typeof setOptionsAction === 'function' ? setOptionsAction(state.options) : setOptionsAction;
        cleanupModifierEffects();
        state.options = Object.assign({}, defaultOptions, state.options, options);
        state.scrollParents = {
          reference: (0,_dom_utils_instanceOf_js__WEBPACK_IMPORTED_MODULE_8__.isElement)(reference) ? (0,_dom_utils_listScrollParents_js__WEBPACK_IMPORTED_MODULE_2__["default"])(reference) : reference.contextElement ? (0,_dom_utils_listScrollParents_js__WEBPACK_IMPORTED_MODULE_2__["default"])(reference.contextElement) : [],
          popper: (0,_dom_utils_listScrollParents_js__WEBPACK_IMPORTED_MODULE_2__["default"])(popper)
        }; // Orders the modifiers based on their dependencies and `phase`
        // properties

        var orderedModifiers = (0,_utils_orderModifiers_js__WEBPACK_IMPORTED_MODULE_4__["default"])((0,_utils_mergeByName_js__WEBPACK_IMPORTED_MODULE_6__["default"])([].concat(defaultModifiers, state.options.modifiers))); // Strip out disabled modifiers

        state.orderedModifiers = orderedModifiers.filter(function (m) {
          return m.enabled;
        });
        runModifierEffects();
        return instance.update();
      },
      // Sync update – it will always be executed, even if not necessary. This
      // is useful for low frequency updates where sync behavior simplifies the
      // logic.
      // For high frequency updates (e.g. `resize` and `scroll` events), always
      // prefer the async Popper#update method
      forceUpdate: function forceUpdate() {
        if (isDestroyed) {
          return;
        }
        var _state$elements = state.elements,
          reference = _state$elements.reference,
          popper = _state$elements.popper; // Don't proceed if `reference` or `popper` are not valid elements
        // anymore

        if (!areValidElements(reference, popper)) {
          return;
        } // Store the reference and popper rects to be read by modifiers

        state.rects = {
          reference: (0,_dom_utils_getCompositeRect_js__WEBPACK_IMPORTED_MODULE_0__["default"])(reference, (0,_dom_utils_getOffsetParent_js__WEBPACK_IMPORTED_MODULE_3__["default"])(popper), state.options.strategy === 'fixed'),
          popper: (0,_dom_utils_getLayoutRect_js__WEBPACK_IMPORTED_MODULE_1__["default"])(popper)
        }; // Modifiers have the ability to reset the current update cycle. The
        // most common use case for this is the `flip` modifier changing the
        // placement, which then needs to re-run all the modifiers, because the
        // logic was previously ran for the previous placement and is therefore
        // stale/incorrect

        state.reset = false;
        state.placement = state.options.placement; // On each update cycle, the `modifiersData` property for each modifier
        // is filled with the initial data specified by the modifier. This means
        // it doesn't persist and is fresh on each update.
        // To ensure persistent data, use `${name}#persistent`

        state.orderedModifiers.forEach(function (modifier) {
          return state.modifiersData[modifier.name] = Object.assign({}, modifier.data);
        });
        for (var index = 0; index < state.orderedModifiers.length; index++) {
          if (state.reset === true) {
            state.reset = false;
            index = -1;
            continue;
          }
          var _state$orderedModifie = state.orderedModifiers[index],
            fn = _state$orderedModifie.fn,
            _state$orderedModifie2 = _state$orderedModifie.options,
            _options = _state$orderedModifie2 === void 0 ? {} : _state$orderedModifie2,
            name = _state$orderedModifie.name;
          if (typeof fn === 'function') {
            state = fn({
              state: state,
              options: _options,
              name: name,
              instance: instance
            }) || state;
          }
        }
      },
      // Async and optimistically optimized update – it will not be executed if
      // not necessary (debounced to run at most once-per-tick)
      update: (0,_utils_debounce_js__WEBPACK_IMPORTED_MODULE_5__["default"])(function () {
        return new Promise(function (resolve) {
          instance.forceUpdate();
          resolve(state);
        });
      }),
      destroy: function destroy() {
        cleanupModifierEffects();
        isDestroyed = true;
      }
    };
    if (!areValidElements(reference, popper)) {
      return instance;
    }
    instance.setOptions(options).then(function (state) {
      if (!isDestroyed && options.onFirstUpdate) {
        options.onFirstUpdate(state);
      }
    }); // Modifiers have the ability to execute arbitrary code before the first
    // update cycle runs. They will be executed in the same order as the update
    // cycle. This is useful when a modifier adds some persistent data that
    // other modifiers need to use, but the modifier is run after the dependent
    // one.

    function runModifierEffects() {
      state.orderedModifiers.forEach(function (_ref) {
        var name = _ref.name,
          _ref$options = _ref.options,
          options = _ref$options === void 0 ? {} : _ref$options,
          effect = _ref.effect;
        if (typeof effect === 'function') {
          var cleanupFn = effect({
            state: state,
            name: name,
            instance: instance,
            options: options
          });
          var noopFn = function noopFn() {};
          effectCleanupFns.push(cleanupFn || noopFn);
        }
      });
    }
    function cleanupModifierEffects() {
      effectCleanupFns.forEach(function (fn) {
        return fn();
      });
      effectCleanupFns = [];
    }
    return instance;
  };
}
var createPopper = /*#__PURE__*/popperGenerator(); // eslint-disable-next-line import/no-unused-modules



/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/contains.js":
/*!***********************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/contains.js ***!
  \***********************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": function() { return /* binding */ contains; }
/* harmony export */ });
/* harmony import */ var _instanceOf_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./instanceOf.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/instanceOf.js");

function contains(parent, child) {
  var rootNode = child.getRootNode && child.getRootNode(); // First, attempt with faster native method

  if (parent.contains(child)) {
    return true;
  } // then fallback to custom implementation with Shadow DOM support
  else if (rootNode && (0,_instanceOf_js__WEBPACK_IMPORTED_MODULE_0__.isShadowRoot)(rootNode)) {
    var next = child;
    do {
      if (next && parent.isSameNode(next)) {
        return true;
      } // $FlowFixMe[prop-missing]: need a better way to handle this...

      next = next.parentNode || next.host;
    } while (next);
  } // Give up, the result is false

  return false;
}

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getBoundingClientRect.js":
/*!************************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getBoundingClientRect.js ***!
  \************************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": function() { return /* binding */ getBoundingClientRect; }
/* harmony export */ });
/* harmony import */ var _instanceOf_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./instanceOf.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/instanceOf.js");
/* harmony import */ var _utils_math_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../utils/math.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/utils/math.js");
/* harmony import */ var _getWindow_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./getWindow.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getWindow.js");
/* harmony import */ var _isLayoutViewport_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./isLayoutViewport.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/isLayoutViewport.js");




function getBoundingClientRect(element, includeScale, isFixedStrategy) {
  if (includeScale === void 0) {
    includeScale = false;
  }
  if (isFixedStrategy === void 0) {
    isFixedStrategy = false;
  }
  var clientRect = element.getBoundingClientRect();
  var scaleX = 1;
  var scaleY = 1;
  if (includeScale && (0,_instanceOf_js__WEBPACK_IMPORTED_MODULE_0__.isHTMLElement)(element)) {
    scaleX = element.offsetWidth > 0 ? (0,_utils_math_js__WEBPACK_IMPORTED_MODULE_1__.round)(clientRect.width) / element.offsetWidth || 1 : 1;
    scaleY = element.offsetHeight > 0 ? (0,_utils_math_js__WEBPACK_IMPORTED_MODULE_1__.round)(clientRect.height) / element.offsetHeight || 1 : 1;
  }
  var _ref = (0,_instanceOf_js__WEBPACK_IMPORTED_MODULE_0__.isElement)(element) ? (0,_getWindow_js__WEBPACK_IMPORTED_MODULE_2__["default"])(element) : window,
    visualViewport = _ref.visualViewport;
  var addVisualOffsets = !(0,_isLayoutViewport_js__WEBPACK_IMPORTED_MODULE_3__["default"])() && isFixedStrategy;
  var x = (clientRect.left + (addVisualOffsets && visualViewport ? visualViewport.offsetLeft : 0)) / scaleX;
  var y = (clientRect.top + (addVisualOffsets && visualViewport ? visualViewport.offsetTop : 0)) / scaleY;
  var width = clientRect.width / scaleX;
  var height = clientRect.height / scaleY;
  return {
    width: width,
    height: height,
    top: y,
    right: x + width,
    bottom: y + height,
    left: x,
    x: x,
    y: y
  };
}

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getClippingRect.js":
/*!******************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getClippingRect.js ***!
  \******************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": function() { return /* binding */ getClippingRect; }
/* harmony export */ });
/* harmony import */ var _enums_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ../enums.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/enums.js");
/* harmony import */ var _getViewportRect_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./getViewportRect.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getViewportRect.js");
/* harmony import */ var _getDocumentRect_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./getDocumentRect.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getDocumentRect.js");
/* harmony import */ var _listScrollParents_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./listScrollParents.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/listScrollParents.js");
/* harmony import */ var _getOffsetParent_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ./getOffsetParent.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getOffsetParent.js");
/* harmony import */ var _getDocumentElement_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ./getDocumentElement.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getDocumentElement.js");
/* harmony import */ var _getComputedStyle_js__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! ./getComputedStyle.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getComputedStyle.js");
/* harmony import */ var _instanceOf_js__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! ./instanceOf.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/instanceOf.js");
/* harmony import */ var _getBoundingClientRect_js__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! ./getBoundingClientRect.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getBoundingClientRect.js");
/* harmony import */ var _getParentNode_js__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(/*! ./getParentNode.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getParentNode.js");
/* harmony import */ var _contains_js__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(/*! ./contains.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/contains.js");
/* harmony import */ var _getNodeName_js__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__(/*! ./getNodeName.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getNodeName.js");
/* harmony import */ var _utils_rectToClientRect_js__WEBPACK_IMPORTED_MODULE_12__ = __webpack_require__(/*! ../utils/rectToClientRect.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/utils/rectToClientRect.js");
/* harmony import */ var _utils_math_js__WEBPACK_IMPORTED_MODULE_13__ = __webpack_require__(/*! ../utils/math.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/utils/math.js");














function getInnerBoundingClientRect(element, strategy) {
  var rect = (0,_getBoundingClientRect_js__WEBPACK_IMPORTED_MODULE_8__["default"])(element, false, strategy === 'fixed');
  rect.top = rect.top + element.clientTop;
  rect.left = rect.left + element.clientLeft;
  rect.bottom = rect.top + element.clientHeight;
  rect.right = rect.left + element.clientWidth;
  rect.width = element.clientWidth;
  rect.height = element.clientHeight;
  rect.x = rect.left;
  rect.y = rect.top;
  return rect;
}
function getClientRectFromMixedType(element, clippingParent, strategy) {
  return clippingParent === _enums_js__WEBPACK_IMPORTED_MODULE_0__.viewport ? (0,_utils_rectToClientRect_js__WEBPACK_IMPORTED_MODULE_12__["default"])((0,_getViewportRect_js__WEBPACK_IMPORTED_MODULE_1__["default"])(element, strategy)) : (0,_instanceOf_js__WEBPACK_IMPORTED_MODULE_7__.isElement)(clippingParent) ? getInnerBoundingClientRect(clippingParent, strategy) : (0,_utils_rectToClientRect_js__WEBPACK_IMPORTED_MODULE_12__["default"])((0,_getDocumentRect_js__WEBPACK_IMPORTED_MODULE_2__["default"])((0,_getDocumentElement_js__WEBPACK_IMPORTED_MODULE_5__["default"])(element)));
} // A "clipping parent" is an overflowable container with the characteristic of
// clipping (or hiding) overflowing elements with a position different from
// `initial`

function getClippingParents(element) {
  var clippingParents = (0,_listScrollParents_js__WEBPACK_IMPORTED_MODULE_3__["default"])((0,_getParentNode_js__WEBPACK_IMPORTED_MODULE_9__["default"])(element));
  var canEscapeClipping = ['absolute', 'fixed'].indexOf((0,_getComputedStyle_js__WEBPACK_IMPORTED_MODULE_6__["default"])(element).position) >= 0;
  var clipperElement = canEscapeClipping && (0,_instanceOf_js__WEBPACK_IMPORTED_MODULE_7__.isHTMLElement)(element) ? (0,_getOffsetParent_js__WEBPACK_IMPORTED_MODULE_4__["default"])(element) : element;
  if (!(0,_instanceOf_js__WEBPACK_IMPORTED_MODULE_7__.isElement)(clipperElement)) {
    return [];
  } // $FlowFixMe[incompatible-return]: https://github.com/facebook/flow/issues/1414

  return clippingParents.filter(function (clippingParent) {
    return (0,_instanceOf_js__WEBPACK_IMPORTED_MODULE_7__.isElement)(clippingParent) && (0,_contains_js__WEBPACK_IMPORTED_MODULE_10__["default"])(clippingParent, clipperElement) && (0,_getNodeName_js__WEBPACK_IMPORTED_MODULE_11__["default"])(clippingParent) !== 'body';
  });
} // Gets the maximum area that the element is visible in due to any number of
// clipping parents

function getClippingRect(element, boundary, rootBoundary, strategy) {
  var mainClippingParents = boundary === 'clippingParents' ? getClippingParents(element) : [].concat(boundary);
  var clippingParents = [].concat(mainClippingParents, [rootBoundary]);
  var firstClippingParent = clippingParents[0];
  var clippingRect = clippingParents.reduce(function (accRect, clippingParent) {
    var rect = getClientRectFromMixedType(element, clippingParent, strategy);
    accRect.top = (0,_utils_math_js__WEBPACK_IMPORTED_MODULE_13__.max)(rect.top, accRect.top);
    accRect.right = (0,_utils_math_js__WEBPACK_IMPORTED_MODULE_13__.min)(rect.right, accRect.right);
    accRect.bottom = (0,_utils_math_js__WEBPACK_IMPORTED_MODULE_13__.min)(rect.bottom, accRect.bottom);
    accRect.left = (0,_utils_math_js__WEBPACK_IMPORTED_MODULE_13__.max)(rect.left, accRect.left);
    return accRect;
  }, getClientRectFromMixedType(element, firstClippingParent, strategy));
  clippingRect.width = clippingRect.right - clippingRect.left;
  clippingRect.height = clippingRect.bottom - clippingRect.top;
  clippingRect.x = clippingRect.left;
  clippingRect.y = clippingRect.top;
  return clippingRect;
}

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getCompositeRect.js":
/*!*******************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getCompositeRect.js ***!
  \*******************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": function() { return /* binding */ getCompositeRect; }
/* harmony export */ });
/* harmony import */ var _getBoundingClientRect_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./getBoundingClientRect.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getBoundingClientRect.js");
/* harmony import */ var _getNodeScroll_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./getNodeScroll.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getNodeScroll.js");
/* harmony import */ var _getNodeName_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./getNodeName.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getNodeName.js");
/* harmony import */ var _instanceOf_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./instanceOf.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/instanceOf.js");
/* harmony import */ var _getWindowScrollBarX_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ./getWindowScrollBarX.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getWindowScrollBarX.js");
/* harmony import */ var _getDocumentElement_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ./getDocumentElement.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getDocumentElement.js");
/* harmony import */ var _isScrollParent_js__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! ./isScrollParent.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/isScrollParent.js");
/* harmony import */ var _utils_math_js__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! ../utils/math.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/utils/math.js");








function isElementScaled(element) {
  var rect = element.getBoundingClientRect();
  var scaleX = (0,_utils_math_js__WEBPACK_IMPORTED_MODULE_7__.round)(rect.width) / element.offsetWidth || 1;
  var scaleY = (0,_utils_math_js__WEBPACK_IMPORTED_MODULE_7__.round)(rect.height) / element.offsetHeight || 1;
  return scaleX !== 1 || scaleY !== 1;
} // Returns the composite rect of an element relative to its offsetParent.
// Composite means it takes into account transforms as well as layout.

function getCompositeRect(elementOrVirtualElement, offsetParent, isFixed) {
  if (isFixed === void 0) {
    isFixed = false;
  }
  var isOffsetParentAnElement = (0,_instanceOf_js__WEBPACK_IMPORTED_MODULE_3__.isHTMLElement)(offsetParent);
  var offsetParentIsScaled = (0,_instanceOf_js__WEBPACK_IMPORTED_MODULE_3__.isHTMLElement)(offsetParent) && isElementScaled(offsetParent);
  var documentElement = (0,_getDocumentElement_js__WEBPACK_IMPORTED_MODULE_5__["default"])(offsetParent);
  var rect = (0,_getBoundingClientRect_js__WEBPACK_IMPORTED_MODULE_0__["default"])(elementOrVirtualElement, offsetParentIsScaled, isFixed);
  var scroll = {
    scrollLeft: 0,
    scrollTop: 0
  };
  var offsets = {
    x: 0,
    y: 0
  };
  if (isOffsetParentAnElement || !isOffsetParentAnElement && !isFixed) {
    if ((0,_getNodeName_js__WEBPACK_IMPORTED_MODULE_2__["default"])(offsetParent) !== 'body' ||
    // https://github.com/popperjs/popper-core/issues/1078
    (0,_isScrollParent_js__WEBPACK_IMPORTED_MODULE_6__["default"])(documentElement)) {
      scroll = (0,_getNodeScroll_js__WEBPACK_IMPORTED_MODULE_1__["default"])(offsetParent);
    }
    if ((0,_instanceOf_js__WEBPACK_IMPORTED_MODULE_3__.isHTMLElement)(offsetParent)) {
      offsets = (0,_getBoundingClientRect_js__WEBPACK_IMPORTED_MODULE_0__["default"])(offsetParent, true);
      offsets.x += offsetParent.clientLeft;
      offsets.y += offsetParent.clientTop;
    } else if (documentElement) {
      offsets.x = (0,_getWindowScrollBarX_js__WEBPACK_IMPORTED_MODULE_4__["default"])(documentElement);
    }
  }
  return {
    x: rect.left + scroll.scrollLeft - offsets.x,
    y: rect.top + scroll.scrollTop - offsets.y,
    width: rect.width,
    height: rect.height
  };
}

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getComputedStyle.js":
/*!*******************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getComputedStyle.js ***!
  \*******************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": function() { return /* binding */ getComputedStyle; }
/* harmony export */ });
/* harmony import */ var _getWindow_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./getWindow.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getWindow.js");

function getComputedStyle(element) {
  return (0,_getWindow_js__WEBPACK_IMPORTED_MODULE_0__["default"])(element).getComputedStyle(element);
}

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getDocumentElement.js":
/*!*********************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getDocumentElement.js ***!
  \*********************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": function() { return /* binding */ getDocumentElement; }
/* harmony export */ });
/* harmony import */ var _instanceOf_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./instanceOf.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/instanceOf.js");

function getDocumentElement(element) {
  // $FlowFixMe[incompatible-return]: assume body is always available
  return (((0,_instanceOf_js__WEBPACK_IMPORTED_MODULE_0__.isElement)(element) ? element.ownerDocument :
  // $FlowFixMe[prop-missing]
  element.document) || window.document).documentElement;
}

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getDocumentRect.js":
/*!******************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getDocumentRect.js ***!
  \******************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": function() { return /* binding */ getDocumentRect; }
/* harmony export */ });
/* harmony import */ var _getDocumentElement_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./getDocumentElement.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getDocumentElement.js");
/* harmony import */ var _getComputedStyle_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./getComputedStyle.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getComputedStyle.js");
/* harmony import */ var _getWindowScrollBarX_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./getWindowScrollBarX.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getWindowScrollBarX.js");
/* harmony import */ var _getWindowScroll_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./getWindowScroll.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getWindowScroll.js");
/* harmony import */ var _utils_math_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ../utils/math.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/utils/math.js");




 // Gets the entire size of the scrollable document area, even extending outside
// of the `<html>` and `<body>` rect bounds if horizontally scrollable

function getDocumentRect(element) {
  var _element$ownerDocumen;
  var html = (0,_getDocumentElement_js__WEBPACK_IMPORTED_MODULE_0__["default"])(element);
  var winScroll = (0,_getWindowScroll_js__WEBPACK_IMPORTED_MODULE_3__["default"])(element);
  var body = (_element$ownerDocumen = element.ownerDocument) == null ? void 0 : _element$ownerDocumen.body;
  var width = (0,_utils_math_js__WEBPACK_IMPORTED_MODULE_4__.max)(html.scrollWidth, html.clientWidth, body ? body.scrollWidth : 0, body ? body.clientWidth : 0);
  var height = (0,_utils_math_js__WEBPACK_IMPORTED_MODULE_4__.max)(html.scrollHeight, html.clientHeight, body ? body.scrollHeight : 0, body ? body.clientHeight : 0);
  var x = -winScroll.scrollLeft + (0,_getWindowScrollBarX_js__WEBPACK_IMPORTED_MODULE_2__["default"])(element);
  var y = -winScroll.scrollTop;
  if ((0,_getComputedStyle_js__WEBPACK_IMPORTED_MODULE_1__["default"])(body || html).direction === 'rtl') {
    x += (0,_utils_math_js__WEBPACK_IMPORTED_MODULE_4__.max)(html.clientWidth, body ? body.clientWidth : 0) - width;
  }
  return {
    width: width,
    height: height,
    x: x,
    y: y
  };
}

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getHTMLElementScroll.js":
/*!***********************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getHTMLElementScroll.js ***!
  \***********************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": function() { return /* binding */ getHTMLElementScroll; }
/* harmony export */ });
function getHTMLElementScroll(element) {
  return {
    scrollLeft: element.scrollLeft,
    scrollTop: element.scrollTop
  };
}

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getLayoutRect.js":
/*!****************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getLayoutRect.js ***!
  \****************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": function() { return /* binding */ getLayoutRect; }
/* harmony export */ });
/* harmony import */ var _getBoundingClientRect_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./getBoundingClientRect.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getBoundingClientRect.js");
 // Returns the layout rect of an element relative to its offsetParent. Layout
// means it doesn't take into account transforms.

function getLayoutRect(element) {
  var clientRect = (0,_getBoundingClientRect_js__WEBPACK_IMPORTED_MODULE_0__["default"])(element); // Use the clientRect sizes if it's not been transformed.
  // Fixes https://github.com/popperjs/popper-core/issues/1223

  var width = element.offsetWidth;
  var height = element.offsetHeight;
  if (Math.abs(clientRect.width - width) <= 1) {
    width = clientRect.width;
  }
  if (Math.abs(clientRect.height - height) <= 1) {
    height = clientRect.height;
  }
  return {
    x: element.offsetLeft,
    y: element.offsetTop,
    width: width,
    height: height
  };
}

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getNodeName.js":
/*!**************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getNodeName.js ***!
  \**************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": function() { return /* binding */ getNodeName; }
/* harmony export */ });
function getNodeName(element) {
  return element ? (element.nodeName || '').toLowerCase() : null;
}

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getNodeScroll.js":
/*!****************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getNodeScroll.js ***!
  \****************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": function() { return /* binding */ getNodeScroll; }
/* harmony export */ });
/* harmony import */ var _getWindowScroll_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./getWindowScroll.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getWindowScroll.js");
/* harmony import */ var _getWindow_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./getWindow.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getWindow.js");
/* harmony import */ var _instanceOf_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./instanceOf.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/instanceOf.js");
/* harmony import */ var _getHTMLElementScroll_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./getHTMLElementScroll.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getHTMLElementScroll.js");




function getNodeScroll(node) {
  if (node === (0,_getWindow_js__WEBPACK_IMPORTED_MODULE_1__["default"])(node) || !(0,_instanceOf_js__WEBPACK_IMPORTED_MODULE_2__.isHTMLElement)(node)) {
    return (0,_getWindowScroll_js__WEBPACK_IMPORTED_MODULE_0__["default"])(node);
  } else {
    return (0,_getHTMLElementScroll_js__WEBPACK_IMPORTED_MODULE_3__["default"])(node);
  }
}

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getOffsetParent.js":
/*!******************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getOffsetParent.js ***!
  \******************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": function() { return /* binding */ getOffsetParent; }
/* harmony export */ });
/* harmony import */ var _getWindow_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./getWindow.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getWindow.js");
/* harmony import */ var _getNodeName_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./getNodeName.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getNodeName.js");
/* harmony import */ var _getComputedStyle_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./getComputedStyle.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getComputedStyle.js");
/* harmony import */ var _instanceOf_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./instanceOf.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/instanceOf.js");
/* harmony import */ var _isTableElement_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ./isTableElement.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/isTableElement.js");
/* harmony import */ var _getParentNode_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ./getParentNode.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getParentNode.js");
/* harmony import */ var _utils_userAgent_js__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! ../utils/userAgent.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/utils/userAgent.js");







function getTrueOffsetParent(element) {
  if (!(0,_instanceOf_js__WEBPACK_IMPORTED_MODULE_3__.isHTMLElement)(element) ||
  // https://github.com/popperjs/popper-core/issues/837
  (0,_getComputedStyle_js__WEBPACK_IMPORTED_MODULE_2__["default"])(element).position === 'fixed') {
    return null;
  }
  return element.offsetParent;
} // `.offsetParent` reports `null` for fixed elements, while absolute elements
// return the containing block

function getContainingBlock(element) {
  var isFirefox = /firefox/i.test((0,_utils_userAgent_js__WEBPACK_IMPORTED_MODULE_6__["default"])());
  var isIE = /Trident/i.test((0,_utils_userAgent_js__WEBPACK_IMPORTED_MODULE_6__["default"])());
  if (isIE && (0,_instanceOf_js__WEBPACK_IMPORTED_MODULE_3__.isHTMLElement)(element)) {
    // In IE 9, 10 and 11 fixed elements containing block is always established by the viewport
    var elementCss = (0,_getComputedStyle_js__WEBPACK_IMPORTED_MODULE_2__["default"])(element);
    if (elementCss.position === 'fixed') {
      return null;
    }
  }
  var currentNode = (0,_getParentNode_js__WEBPACK_IMPORTED_MODULE_5__["default"])(element);
  if ((0,_instanceOf_js__WEBPACK_IMPORTED_MODULE_3__.isShadowRoot)(currentNode)) {
    currentNode = currentNode.host;
  }
  while ((0,_instanceOf_js__WEBPACK_IMPORTED_MODULE_3__.isHTMLElement)(currentNode) && ['html', 'body'].indexOf((0,_getNodeName_js__WEBPACK_IMPORTED_MODULE_1__["default"])(currentNode)) < 0) {
    var css = (0,_getComputedStyle_js__WEBPACK_IMPORTED_MODULE_2__["default"])(currentNode); // This is non-exhaustive but covers the most common CSS properties that
    // create a containing block.
    // https://developer.mozilla.org/en-US/docs/Web/CSS/Containing_block#identifying_the_containing_block

    if (css.transform !== 'none' || css.perspective !== 'none' || css.contain === 'paint' || ['transform', 'perspective'].indexOf(css.willChange) !== -1 || isFirefox && css.willChange === 'filter' || isFirefox && css.filter && css.filter !== 'none') {
      return currentNode;
    } else {
      currentNode = currentNode.parentNode;
    }
  }
  return null;
} // Gets the closest ancestor positioned element. Handles some edge cases,
// such as table ancestors and cross browser bugs.

function getOffsetParent(element) {
  var window = (0,_getWindow_js__WEBPACK_IMPORTED_MODULE_0__["default"])(element);
  var offsetParent = getTrueOffsetParent(element);
  while (offsetParent && (0,_isTableElement_js__WEBPACK_IMPORTED_MODULE_4__["default"])(offsetParent) && (0,_getComputedStyle_js__WEBPACK_IMPORTED_MODULE_2__["default"])(offsetParent).position === 'static') {
    offsetParent = getTrueOffsetParent(offsetParent);
  }
  if (offsetParent && ((0,_getNodeName_js__WEBPACK_IMPORTED_MODULE_1__["default"])(offsetParent) === 'html' || (0,_getNodeName_js__WEBPACK_IMPORTED_MODULE_1__["default"])(offsetParent) === 'body' && (0,_getComputedStyle_js__WEBPACK_IMPORTED_MODULE_2__["default"])(offsetParent).position === 'static')) {
    return window;
  }
  return offsetParent || getContainingBlock(element) || window;
}

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getParentNode.js":
/*!****************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getParentNode.js ***!
  \****************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": function() { return /* binding */ getParentNode; }
/* harmony export */ });
/* harmony import */ var _getNodeName_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./getNodeName.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getNodeName.js");
/* harmony import */ var _getDocumentElement_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./getDocumentElement.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getDocumentElement.js");
/* harmony import */ var _instanceOf_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./instanceOf.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/instanceOf.js");



function getParentNode(element) {
  if ((0,_getNodeName_js__WEBPACK_IMPORTED_MODULE_0__["default"])(element) === 'html') {
    return element;
  }
  return (
    // this is a quicker (but less type safe) way to save quite some bytes from the bundle
    // $FlowFixMe[incompatible-return]
    // $FlowFixMe[prop-missing]
    element.assignedSlot ||
    // step into the shadow DOM of the parent of a slotted node
    element.parentNode || (
    // DOM Element detected
    (0,_instanceOf_js__WEBPACK_IMPORTED_MODULE_2__.isShadowRoot)(element) ? element.host : null) ||
    // ShadowRoot detected
    // $FlowFixMe[incompatible-call]: HTMLElement is a Node
    (0,_getDocumentElement_js__WEBPACK_IMPORTED_MODULE_1__["default"])(element) // fallback
  );
}

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getScrollParent.js":
/*!******************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getScrollParent.js ***!
  \******************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": function() { return /* binding */ getScrollParent; }
/* harmony export */ });
/* harmony import */ var _getParentNode_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./getParentNode.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getParentNode.js");
/* harmony import */ var _isScrollParent_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./isScrollParent.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/isScrollParent.js");
/* harmony import */ var _getNodeName_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./getNodeName.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getNodeName.js");
/* harmony import */ var _instanceOf_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./instanceOf.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/instanceOf.js");




function getScrollParent(node) {
  if (['html', 'body', '#document'].indexOf((0,_getNodeName_js__WEBPACK_IMPORTED_MODULE_2__["default"])(node)) >= 0) {
    // $FlowFixMe[incompatible-return]: assume body is always available
    return node.ownerDocument.body;
  }
  if ((0,_instanceOf_js__WEBPACK_IMPORTED_MODULE_3__.isHTMLElement)(node) && (0,_isScrollParent_js__WEBPACK_IMPORTED_MODULE_1__["default"])(node)) {
    return node;
  }
  return getScrollParent((0,_getParentNode_js__WEBPACK_IMPORTED_MODULE_0__["default"])(node));
}

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getViewportRect.js":
/*!******************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getViewportRect.js ***!
  \******************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": function() { return /* binding */ getViewportRect; }
/* harmony export */ });
/* harmony import */ var _getWindow_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./getWindow.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getWindow.js");
/* harmony import */ var _getDocumentElement_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./getDocumentElement.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getDocumentElement.js");
/* harmony import */ var _getWindowScrollBarX_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./getWindowScrollBarX.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getWindowScrollBarX.js");
/* harmony import */ var _isLayoutViewport_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./isLayoutViewport.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/isLayoutViewport.js");




function getViewportRect(element, strategy) {
  var win = (0,_getWindow_js__WEBPACK_IMPORTED_MODULE_0__["default"])(element);
  var html = (0,_getDocumentElement_js__WEBPACK_IMPORTED_MODULE_1__["default"])(element);
  var visualViewport = win.visualViewport;
  var width = html.clientWidth;
  var height = html.clientHeight;
  var x = 0;
  var y = 0;
  if (visualViewport) {
    width = visualViewport.width;
    height = visualViewport.height;
    var layoutViewport = (0,_isLayoutViewport_js__WEBPACK_IMPORTED_MODULE_3__["default"])();
    if (layoutViewport || !layoutViewport && strategy === 'fixed') {
      x = visualViewport.offsetLeft;
      y = visualViewport.offsetTop;
    }
  }
  return {
    width: width,
    height: height,
    x: x + (0,_getWindowScrollBarX_js__WEBPACK_IMPORTED_MODULE_2__["default"])(element),
    y: y
  };
}

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getWindow.js":
/*!************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getWindow.js ***!
  \************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": function() { return /* binding */ getWindow; }
/* harmony export */ });
function getWindow(node) {
  if (node == null) {
    return window;
  }
  if (node.toString() !== '[object Window]') {
    var ownerDocument = node.ownerDocument;
    return ownerDocument ? ownerDocument.defaultView || window : window;
  }
  return node;
}

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getWindowScroll.js":
/*!******************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getWindowScroll.js ***!
  \******************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": function() { return /* binding */ getWindowScroll; }
/* harmony export */ });
/* harmony import */ var _getWindow_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./getWindow.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getWindow.js");

function getWindowScroll(node) {
  var win = (0,_getWindow_js__WEBPACK_IMPORTED_MODULE_0__["default"])(node);
  var scrollLeft = win.pageXOffset;
  var scrollTop = win.pageYOffset;
  return {
    scrollLeft: scrollLeft,
    scrollTop: scrollTop
  };
}

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getWindowScrollBarX.js":
/*!**********************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getWindowScrollBarX.js ***!
  \**********************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": function() { return /* binding */ getWindowScrollBarX; }
/* harmony export */ });
/* harmony import */ var _getBoundingClientRect_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./getBoundingClientRect.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getBoundingClientRect.js");
/* harmony import */ var _getDocumentElement_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./getDocumentElement.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getDocumentElement.js");
/* harmony import */ var _getWindowScroll_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./getWindowScroll.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getWindowScroll.js");



function getWindowScrollBarX(element) {
  // If <html> has a CSS width greater than the viewport, then this will be
  // incorrect for RTL.
  // Popper 1 is broken in this case and never had a bug report so let's assume
  // it's not an issue. I don't think anyone ever specifies width on <html>
  // anyway.
  // Browsers where the left scrollbar doesn't cause an issue report `0` for
  // this (e.g. Edge 2019, IE11, Safari)
  return (0,_getBoundingClientRect_js__WEBPACK_IMPORTED_MODULE_0__["default"])((0,_getDocumentElement_js__WEBPACK_IMPORTED_MODULE_1__["default"])(element)).left + (0,_getWindowScroll_js__WEBPACK_IMPORTED_MODULE_2__["default"])(element).scrollLeft;
}

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/instanceOf.js":
/*!*************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/instanceOf.js ***!
  \*************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   isElement: function() { return /* binding */ isElement; },
/* harmony export */   isHTMLElement: function() { return /* binding */ isHTMLElement; },
/* harmony export */   isShadowRoot: function() { return /* binding */ isShadowRoot; }
/* harmony export */ });
/* harmony import */ var _getWindow_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./getWindow.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getWindow.js");

function isElement(node) {
  var OwnElement = (0,_getWindow_js__WEBPACK_IMPORTED_MODULE_0__["default"])(node).Element;
  return node instanceof OwnElement || node instanceof Element;
}
function isHTMLElement(node) {
  var OwnElement = (0,_getWindow_js__WEBPACK_IMPORTED_MODULE_0__["default"])(node).HTMLElement;
  return node instanceof OwnElement || node instanceof HTMLElement;
}
function isShadowRoot(node) {
  // IE 11 has no ShadowRoot
  if (typeof ShadowRoot === 'undefined') {
    return false;
  }
  var OwnElement = (0,_getWindow_js__WEBPACK_IMPORTED_MODULE_0__["default"])(node).ShadowRoot;
  return node instanceof OwnElement || node instanceof ShadowRoot;
}


/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/isLayoutViewport.js":
/*!*******************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/isLayoutViewport.js ***!
  \*******************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": function() { return /* binding */ isLayoutViewport; }
/* harmony export */ });
/* harmony import */ var _utils_userAgent_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ../utils/userAgent.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/utils/userAgent.js");

function isLayoutViewport() {
  return !/^((?!chrome|android).)*safari/i.test((0,_utils_userAgent_js__WEBPACK_IMPORTED_MODULE_0__["default"])());
}

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/isScrollParent.js":
/*!*****************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/isScrollParent.js ***!
  \*****************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": function() { return /* binding */ isScrollParent; }
/* harmony export */ });
/* harmony import */ var _getComputedStyle_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./getComputedStyle.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getComputedStyle.js");

function isScrollParent(element) {
  // Firefox wants us to check `-x` and `-y` variations as well
  var _getComputedStyle = (0,_getComputedStyle_js__WEBPACK_IMPORTED_MODULE_0__["default"])(element),
    overflow = _getComputedStyle.overflow,
    overflowX = _getComputedStyle.overflowX,
    overflowY = _getComputedStyle.overflowY;
  return /auto|scroll|overlay|hidden/.test(overflow + overflowY + overflowX);
}

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/isTableElement.js":
/*!*****************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/isTableElement.js ***!
  \*****************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": function() { return /* binding */ isTableElement; }
/* harmony export */ });
/* harmony import */ var _getNodeName_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./getNodeName.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getNodeName.js");

function isTableElement(element) {
  return ['table', 'td', 'th'].indexOf((0,_getNodeName_js__WEBPACK_IMPORTED_MODULE_0__["default"])(element)) >= 0;
}

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/listScrollParents.js":
/*!********************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/listScrollParents.js ***!
  \********************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": function() { return /* binding */ listScrollParents; }
/* harmony export */ });
/* harmony import */ var _getScrollParent_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./getScrollParent.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getScrollParent.js");
/* harmony import */ var _getParentNode_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./getParentNode.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getParentNode.js");
/* harmony import */ var _getWindow_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./getWindow.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getWindow.js");
/* harmony import */ var _isScrollParent_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./isScrollParent.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/isScrollParent.js");




/*
given a DOM element, return the list of all scroll parents, up the list of ancesors
until we get to the top window object. This list is what we attach scroll listeners
to, because if any of these parent elements scroll, we'll need to re-calculate the
reference element's position.
*/

function listScrollParents(element, list) {
  var _element$ownerDocumen;
  if (list === void 0) {
    list = [];
  }
  var scrollParent = (0,_getScrollParent_js__WEBPACK_IMPORTED_MODULE_0__["default"])(element);
  var isBody = scrollParent === ((_element$ownerDocumen = element.ownerDocument) == null ? void 0 : _element$ownerDocumen.body);
  var win = (0,_getWindow_js__WEBPACK_IMPORTED_MODULE_2__["default"])(scrollParent);
  var target = isBody ? [win].concat(win.visualViewport || [], (0,_isScrollParent_js__WEBPACK_IMPORTED_MODULE_3__["default"])(scrollParent) ? scrollParent : []) : scrollParent;
  var updatedList = list.concat(target);
  return isBody ? updatedList :
  // $FlowFixMe[incompatible-call]: isBody tells us target will be an HTMLElement here
  updatedList.concat(listScrollParents((0,_getParentNode_js__WEBPACK_IMPORTED_MODULE_1__["default"])(target)));
}

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/enums.js":
/*!**********************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/enums.js ***!
  \**********************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   afterMain: function() { return /* binding */ afterMain; },
/* harmony export */   afterRead: function() { return /* binding */ afterRead; },
/* harmony export */   afterWrite: function() { return /* binding */ afterWrite; },
/* harmony export */   auto: function() { return /* binding */ auto; },
/* harmony export */   basePlacements: function() { return /* binding */ basePlacements; },
/* harmony export */   beforeMain: function() { return /* binding */ beforeMain; },
/* harmony export */   beforeRead: function() { return /* binding */ beforeRead; },
/* harmony export */   beforeWrite: function() { return /* binding */ beforeWrite; },
/* harmony export */   bottom: function() { return /* binding */ bottom; },
/* harmony export */   clippingParents: function() { return /* binding */ clippingParents; },
/* harmony export */   end: function() { return /* binding */ end; },
/* harmony export */   left: function() { return /* binding */ left; },
/* harmony export */   main: function() { return /* binding */ main; },
/* harmony export */   modifierPhases: function() { return /* binding */ modifierPhases; },
/* harmony export */   placements: function() { return /* binding */ placements; },
/* harmony export */   popper: function() { return /* binding */ popper; },
/* harmony export */   read: function() { return /* binding */ read; },
/* harmony export */   reference: function() { return /* binding */ reference; },
/* harmony export */   right: function() { return /* binding */ right; },
/* harmony export */   start: function() { return /* binding */ start; },
/* harmony export */   top: function() { return /* binding */ top; },
/* harmony export */   variationPlacements: function() { return /* binding */ variationPlacements; },
/* harmony export */   viewport: function() { return /* binding */ viewport; },
/* harmony export */   write: function() { return /* binding */ write; }
/* harmony export */ });
var top = 'top';
var bottom = 'bottom';
var right = 'right';
var left = 'left';
var auto = 'auto';
var basePlacements = [top, bottom, right, left];
var start = 'start';
var end = 'end';
var clippingParents = 'clippingParents';
var viewport = 'viewport';
var popper = 'popper';
var reference = 'reference';
var variationPlacements = /*#__PURE__*/basePlacements.reduce(function (acc, placement) {
  return acc.concat([placement + "-" + start, placement + "-" + end]);
}, []);
var placements = /*#__PURE__*/[].concat(basePlacements, [auto]).reduce(function (acc, placement) {
  return acc.concat([placement, placement + "-" + start, placement + "-" + end]);
}, []); // modifiers that need to read the DOM

var beforeRead = 'beforeRead';
var read = 'read';
var afterRead = 'afterRead'; // pure-logic modifiers

var beforeMain = 'beforeMain';
var main = 'main';
var afterMain = 'afterMain'; // modifier with the purpose to write to the DOM (or write into a framework state)

var beforeWrite = 'beforeWrite';
var write = 'write';
var afterWrite = 'afterWrite';
var modifierPhases = [beforeRead, read, afterRead, beforeMain, main, afterMain, beforeWrite, write, afterWrite];

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/index.js":
/*!**********************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/index.js ***!
  \**********************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   afterMain: function() { return /* reexport safe */ _enums_js__WEBPACK_IMPORTED_MODULE_0__.afterMain; },
/* harmony export */   afterRead: function() { return /* reexport safe */ _enums_js__WEBPACK_IMPORTED_MODULE_0__.afterRead; },
/* harmony export */   afterWrite: function() { return /* reexport safe */ _enums_js__WEBPACK_IMPORTED_MODULE_0__.afterWrite; },
/* harmony export */   applyStyles: function() { return /* reexport safe */ _modifiers_index_js__WEBPACK_IMPORTED_MODULE_1__.applyStyles; },
/* harmony export */   arrow: function() { return /* reexport safe */ _modifiers_index_js__WEBPACK_IMPORTED_MODULE_1__.arrow; },
/* harmony export */   auto: function() { return /* reexport safe */ _enums_js__WEBPACK_IMPORTED_MODULE_0__.auto; },
/* harmony export */   basePlacements: function() { return /* reexport safe */ _enums_js__WEBPACK_IMPORTED_MODULE_0__.basePlacements; },
/* harmony export */   beforeMain: function() { return /* reexport safe */ _enums_js__WEBPACK_IMPORTED_MODULE_0__.beforeMain; },
/* harmony export */   beforeRead: function() { return /* reexport safe */ _enums_js__WEBPACK_IMPORTED_MODULE_0__.beforeRead; },
/* harmony export */   beforeWrite: function() { return /* reexport safe */ _enums_js__WEBPACK_IMPORTED_MODULE_0__.beforeWrite; },
/* harmony export */   bottom: function() { return /* reexport safe */ _enums_js__WEBPACK_IMPORTED_MODULE_0__.bottom; },
/* harmony export */   clippingParents: function() { return /* reexport safe */ _enums_js__WEBPACK_IMPORTED_MODULE_0__.clippingParents; },
/* harmony export */   computeStyles: function() { return /* reexport safe */ _modifiers_index_js__WEBPACK_IMPORTED_MODULE_1__.computeStyles; },
/* harmony export */   createPopper: function() { return /* reexport safe */ _popper_js__WEBPACK_IMPORTED_MODULE_4__.createPopper; },
/* harmony export */   createPopperBase: function() { return /* reexport safe */ _createPopper_js__WEBPACK_IMPORTED_MODULE_2__.createPopper; },
/* harmony export */   createPopperLite: function() { return /* reexport safe */ _popper_lite_js__WEBPACK_IMPORTED_MODULE_5__.createPopper; },
/* harmony export */   detectOverflow: function() { return /* reexport safe */ _createPopper_js__WEBPACK_IMPORTED_MODULE_3__["default"]; },
/* harmony export */   end: function() { return /* reexport safe */ _enums_js__WEBPACK_IMPORTED_MODULE_0__.end; },
/* harmony export */   eventListeners: function() { return /* reexport safe */ _modifiers_index_js__WEBPACK_IMPORTED_MODULE_1__.eventListeners; },
/* harmony export */   flip: function() { return /* reexport safe */ _modifiers_index_js__WEBPACK_IMPORTED_MODULE_1__.flip; },
/* harmony export */   hide: function() { return /* reexport safe */ _modifiers_index_js__WEBPACK_IMPORTED_MODULE_1__.hide; },
/* harmony export */   left: function() { return /* reexport safe */ _enums_js__WEBPACK_IMPORTED_MODULE_0__.left; },
/* harmony export */   main: function() { return /* reexport safe */ _enums_js__WEBPACK_IMPORTED_MODULE_0__.main; },
/* harmony export */   modifierPhases: function() { return /* reexport safe */ _enums_js__WEBPACK_IMPORTED_MODULE_0__.modifierPhases; },
/* harmony export */   offset: function() { return /* reexport safe */ _modifiers_index_js__WEBPACK_IMPORTED_MODULE_1__.offset; },
/* harmony export */   placements: function() { return /* reexport safe */ _enums_js__WEBPACK_IMPORTED_MODULE_0__.placements; },
/* harmony export */   popper: function() { return /* reexport safe */ _enums_js__WEBPACK_IMPORTED_MODULE_0__.popper; },
/* harmony export */   popperGenerator: function() { return /* reexport safe */ _createPopper_js__WEBPACK_IMPORTED_MODULE_2__.popperGenerator; },
/* harmony export */   popperOffsets: function() { return /* reexport safe */ _modifiers_index_js__WEBPACK_IMPORTED_MODULE_1__.popperOffsets; },
/* harmony export */   preventOverflow: function() { return /* reexport safe */ _modifiers_index_js__WEBPACK_IMPORTED_MODULE_1__.preventOverflow; },
/* harmony export */   read: function() { return /* reexport safe */ _enums_js__WEBPACK_IMPORTED_MODULE_0__.read; },
/* harmony export */   reference: function() { return /* reexport safe */ _enums_js__WEBPACK_IMPORTED_MODULE_0__.reference; },
/* harmony export */   right: function() { return /* reexport safe */ _enums_js__WEBPACK_IMPORTED_MODULE_0__.right; },
/* harmony export */   start: function() { return /* reexport safe */ _enums_js__WEBPACK_IMPORTED_MODULE_0__.start; },
/* harmony export */   top: function() { return /* reexport safe */ _enums_js__WEBPACK_IMPORTED_MODULE_0__.top; },
/* harmony export */   variationPlacements: function() { return /* reexport safe */ _enums_js__WEBPACK_IMPORTED_MODULE_0__.variationPlacements; },
/* harmony export */   viewport: function() { return /* reexport safe */ _enums_js__WEBPACK_IMPORTED_MODULE_0__.viewport; },
/* harmony export */   write: function() { return /* reexport safe */ _enums_js__WEBPACK_IMPORTED_MODULE_0__.write; }
/* harmony export */ });
/* harmony import */ var _enums_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./enums.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/enums.js");
/* harmony import */ var _modifiers_index_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./modifiers/index.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/modifiers/index.js");
/* harmony import */ var _createPopper_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./createPopper.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/createPopper.js");
/* harmony import */ var _createPopper_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./createPopper.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/utils/detectOverflow.js");
/* harmony import */ var _popper_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ./popper.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/popper.js");
/* harmony import */ var _popper_lite_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ./popper-lite.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/popper-lite.js");

 // eslint-disable-next-line import/no-unused-modules

 // eslint-disable-next-line import/no-unused-modules

 // eslint-disable-next-line import/no-unused-modules



/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/modifiers/applyStyles.js":
/*!**************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/modifiers/applyStyles.js ***!
  \**************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _dom_utils_getNodeName_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ../dom-utils/getNodeName.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getNodeName.js");
/* harmony import */ var _dom_utils_instanceOf_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../dom-utils/instanceOf.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/instanceOf.js");

 // This modifier takes the styles prepared by the `computeStyles` modifier
// and applies them to the HTMLElements such as popper and arrow

function applyStyles(_ref) {
  var state = _ref.state;
  Object.keys(state.elements).forEach(function (name) {
    var style = state.styles[name] || {};
    var attributes = state.attributes[name] || {};
    var element = state.elements[name]; // arrow is optional + virtual elements

    if (!(0,_dom_utils_instanceOf_js__WEBPACK_IMPORTED_MODULE_1__.isHTMLElement)(element) || !(0,_dom_utils_getNodeName_js__WEBPACK_IMPORTED_MODULE_0__["default"])(element)) {
      return;
    } // Flow doesn't support to extend this property, but it's the most
    // effective way to apply styles to an HTMLElement
    // $FlowFixMe[cannot-write]

    Object.assign(element.style, style);
    Object.keys(attributes).forEach(function (name) {
      var value = attributes[name];
      if (value === false) {
        element.removeAttribute(name);
      } else {
        element.setAttribute(name, value === true ? '' : value);
      }
    });
  });
}
function effect(_ref2) {
  var state = _ref2.state;
  var initialStyles = {
    popper: {
      position: state.options.strategy,
      left: '0',
      top: '0',
      margin: '0'
    },
    arrow: {
      position: 'absolute'
    },
    reference: {}
  };
  Object.assign(state.elements.popper.style, initialStyles.popper);
  state.styles = initialStyles;
  if (state.elements.arrow) {
    Object.assign(state.elements.arrow.style, initialStyles.arrow);
  }
  return function () {
    Object.keys(state.elements).forEach(function (name) {
      var element = state.elements[name];
      var attributes = state.attributes[name] || {};
      var styleProperties = Object.keys(state.styles.hasOwnProperty(name) ? state.styles[name] : initialStyles[name]); // Set all values to an empty string to unset them

      var style = styleProperties.reduce(function (style, property) {
        style[property] = '';
        return style;
      }, {}); // arrow is optional + virtual elements

      if (!(0,_dom_utils_instanceOf_js__WEBPACK_IMPORTED_MODULE_1__.isHTMLElement)(element) || !(0,_dom_utils_getNodeName_js__WEBPACK_IMPORTED_MODULE_0__["default"])(element)) {
        return;
      }
      Object.assign(element.style, style);
      Object.keys(attributes).forEach(function (attribute) {
        element.removeAttribute(attribute);
      });
    });
  };
} // eslint-disable-next-line import/no-unused-modules

/* harmony default export */ __webpack_exports__["default"] = ({
  name: 'applyStyles',
  enabled: true,
  phase: 'write',
  fn: applyStyles,
  effect: effect,
  requires: ['computeStyles']
});

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/modifiers/arrow.js":
/*!********************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/modifiers/arrow.js ***!
  \********************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _utils_getBasePlacement_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ../utils/getBasePlacement.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/utils/getBasePlacement.js");
/* harmony import */ var _dom_utils_getLayoutRect_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../dom-utils/getLayoutRect.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getLayoutRect.js");
/* harmony import */ var _dom_utils_contains_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../dom-utils/contains.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/contains.js");
/* harmony import */ var _dom_utils_getOffsetParent_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../dom-utils/getOffsetParent.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getOffsetParent.js");
/* harmony import */ var _utils_getMainAxisFromPlacement_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ../utils/getMainAxisFromPlacement.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/utils/getMainAxisFromPlacement.js");
/* harmony import */ var _utils_within_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ../utils/within.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/utils/within.js");
/* harmony import */ var _utils_mergePaddingObject_js__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! ../utils/mergePaddingObject.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/utils/mergePaddingObject.js");
/* harmony import */ var _utils_expandToHashMap_js__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! ../utils/expandToHashMap.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/utils/expandToHashMap.js");
/* harmony import */ var _enums_js__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! ../enums.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/enums.js");








 // eslint-disable-next-line import/no-unused-modules

var toPaddingObject = function toPaddingObject(padding, state) {
  padding = typeof padding === 'function' ? padding(Object.assign({}, state.rects, {
    placement: state.placement
  })) : padding;
  return (0,_utils_mergePaddingObject_js__WEBPACK_IMPORTED_MODULE_6__["default"])(typeof padding !== 'number' ? padding : (0,_utils_expandToHashMap_js__WEBPACK_IMPORTED_MODULE_7__["default"])(padding, _enums_js__WEBPACK_IMPORTED_MODULE_8__.basePlacements));
};
function arrow(_ref) {
  var _state$modifiersData$;
  var state = _ref.state,
    name = _ref.name,
    options = _ref.options;
  var arrowElement = state.elements.arrow;
  var popperOffsets = state.modifiersData.popperOffsets;
  var basePlacement = (0,_utils_getBasePlacement_js__WEBPACK_IMPORTED_MODULE_0__["default"])(state.placement);
  var axis = (0,_utils_getMainAxisFromPlacement_js__WEBPACK_IMPORTED_MODULE_4__["default"])(basePlacement);
  var isVertical = [_enums_js__WEBPACK_IMPORTED_MODULE_8__.left, _enums_js__WEBPACK_IMPORTED_MODULE_8__.right].indexOf(basePlacement) >= 0;
  var len = isVertical ? 'height' : 'width';
  if (!arrowElement || !popperOffsets) {
    return;
  }
  var paddingObject = toPaddingObject(options.padding, state);
  var arrowRect = (0,_dom_utils_getLayoutRect_js__WEBPACK_IMPORTED_MODULE_1__["default"])(arrowElement);
  var minProp = axis === 'y' ? _enums_js__WEBPACK_IMPORTED_MODULE_8__.top : _enums_js__WEBPACK_IMPORTED_MODULE_8__.left;
  var maxProp = axis === 'y' ? _enums_js__WEBPACK_IMPORTED_MODULE_8__.bottom : _enums_js__WEBPACK_IMPORTED_MODULE_8__.right;
  var endDiff = state.rects.reference[len] + state.rects.reference[axis] - popperOffsets[axis] - state.rects.popper[len];
  var startDiff = popperOffsets[axis] - state.rects.reference[axis];
  var arrowOffsetParent = (0,_dom_utils_getOffsetParent_js__WEBPACK_IMPORTED_MODULE_3__["default"])(arrowElement);
  var clientSize = arrowOffsetParent ? axis === 'y' ? arrowOffsetParent.clientHeight || 0 : arrowOffsetParent.clientWidth || 0 : 0;
  var centerToReference = endDiff / 2 - startDiff / 2; // Make sure the arrow doesn't overflow the popper if the center point is
  // outside of the popper bounds

  var min = paddingObject[minProp];
  var max = clientSize - arrowRect[len] - paddingObject[maxProp];
  var center = clientSize / 2 - arrowRect[len] / 2 + centerToReference;
  var offset = (0,_utils_within_js__WEBPACK_IMPORTED_MODULE_5__.within)(min, center, max); // Prevents breaking syntax highlighting...

  var axisProp = axis;
  state.modifiersData[name] = (_state$modifiersData$ = {}, _state$modifiersData$[axisProp] = offset, _state$modifiersData$.centerOffset = offset - center, _state$modifiersData$);
}
function effect(_ref2) {
  var state = _ref2.state,
    options = _ref2.options;
  var _options$element = options.element,
    arrowElement = _options$element === void 0 ? '[data-popper-arrow]' : _options$element;
  if (arrowElement == null) {
    return;
  } // CSS selector

  if (typeof arrowElement === 'string') {
    arrowElement = state.elements.popper.querySelector(arrowElement);
    if (!arrowElement) {
      return;
    }
  }
  if (!(0,_dom_utils_contains_js__WEBPACK_IMPORTED_MODULE_2__["default"])(state.elements.popper, arrowElement)) {
    return;
  }
  state.elements.arrow = arrowElement;
} // eslint-disable-next-line import/no-unused-modules

/* harmony default export */ __webpack_exports__["default"] = ({
  name: 'arrow',
  enabled: true,
  phase: 'main',
  fn: arrow,
  effect: effect,
  requires: ['popperOffsets'],
  requiresIfExists: ['preventOverflow']
});

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/modifiers/computeStyles.js":
/*!****************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/modifiers/computeStyles.js ***!
  \****************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   mapToStyles: function() { return /* binding */ mapToStyles; }
/* harmony export */ });
/* harmony import */ var _enums_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ../enums.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/enums.js");
/* harmony import */ var _dom_utils_getOffsetParent_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../dom-utils/getOffsetParent.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getOffsetParent.js");
/* harmony import */ var _dom_utils_getWindow_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../dom-utils/getWindow.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getWindow.js");
/* harmony import */ var _dom_utils_getDocumentElement_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../dom-utils/getDocumentElement.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getDocumentElement.js");
/* harmony import */ var _dom_utils_getComputedStyle_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ../dom-utils/getComputedStyle.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getComputedStyle.js");
/* harmony import */ var _utils_getBasePlacement_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ../utils/getBasePlacement.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/utils/getBasePlacement.js");
/* harmony import */ var _utils_getVariation_js__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! ../utils/getVariation.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/utils/getVariation.js");
/* harmony import */ var _utils_math_js__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! ../utils/math.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/utils/math.js");







 // eslint-disable-next-line import/no-unused-modules

var unsetSides = {
  top: 'auto',
  right: 'auto',
  bottom: 'auto',
  left: 'auto'
}; // Round the offsets to the nearest suitable subpixel based on the DPR.
// Zooming can change the DPR, but it seems to report a value that will
// cleanly divide the values into the appropriate subpixels.

function roundOffsetsByDPR(_ref, win) {
  var x = _ref.x,
    y = _ref.y;
  var dpr = win.devicePixelRatio || 1;
  return {
    x: (0,_utils_math_js__WEBPACK_IMPORTED_MODULE_7__.round)(x * dpr) / dpr || 0,
    y: (0,_utils_math_js__WEBPACK_IMPORTED_MODULE_7__.round)(y * dpr) / dpr || 0
  };
}
function mapToStyles(_ref2) {
  var _Object$assign2;
  var popper = _ref2.popper,
    popperRect = _ref2.popperRect,
    placement = _ref2.placement,
    variation = _ref2.variation,
    offsets = _ref2.offsets,
    position = _ref2.position,
    gpuAcceleration = _ref2.gpuAcceleration,
    adaptive = _ref2.adaptive,
    roundOffsets = _ref2.roundOffsets,
    isFixed = _ref2.isFixed;
  var _offsets$x = offsets.x,
    x = _offsets$x === void 0 ? 0 : _offsets$x,
    _offsets$y = offsets.y,
    y = _offsets$y === void 0 ? 0 : _offsets$y;
  var _ref3 = typeof roundOffsets === 'function' ? roundOffsets({
    x: x,
    y: y
  }) : {
    x: x,
    y: y
  };
  x = _ref3.x;
  y = _ref3.y;
  var hasX = offsets.hasOwnProperty('x');
  var hasY = offsets.hasOwnProperty('y');
  var sideX = _enums_js__WEBPACK_IMPORTED_MODULE_0__.left;
  var sideY = _enums_js__WEBPACK_IMPORTED_MODULE_0__.top;
  var win = window;
  if (adaptive) {
    var offsetParent = (0,_dom_utils_getOffsetParent_js__WEBPACK_IMPORTED_MODULE_1__["default"])(popper);
    var heightProp = 'clientHeight';
    var widthProp = 'clientWidth';
    if (offsetParent === (0,_dom_utils_getWindow_js__WEBPACK_IMPORTED_MODULE_2__["default"])(popper)) {
      offsetParent = (0,_dom_utils_getDocumentElement_js__WEBPACK_IMPORTED_MODULE_3__["default"])(popper);
      if ((0,_dom_utils_getComputedStyle_js__WEBPACK_IMPORTED_MODULE_4__["default"])(offsetParent).position !== 'static' && position === 'absolute') {
        heightProp = 'scrollHeight';
        widthProp = 'scrollWidth';
      }
    } // $FlowFixMe[incompatible-cast]: force type refinement, we compare offsetParent with window above, but Flow doesn't detect it

    offsetParent = offsetParent;
    if (placement === _enums_js__WEBPACK_IMPORTED_MODULE_0__.top || (placement === _enums_js__WEBPACK_IMPORTED_MODULE_0__.left || placement === _enums_js__WEBPACK_IMPORTED_MODULE_0__.right) && variation === _enums_js__WEBPACK_IMPORTED_MODULE_0__.end) {
      sideY = _enums_js__WEBPACK_IMPORTED_MODULE_0__.bottom;
      var offsetY = isFixed && offsetParent === win && win.visualViewport ? win.visualViewport.height :
      // $FlowFixMe[prop-missing]
      offsetParent[heightProp];
      y -= offsetY - popperRect.height;
      y *= gpuAcceleration ? 1 : -1;
    }
    if (placement === _enums_js__WEBPACK_IMPORTED_MODULE_0__.left || (placement === _enums_js__WEBPACK_IMPORTED_MODULE_0__.top || placement === _enums_js__WEBPACK_IMPORTED_MODULE_0__.bottom) && variation === _enums_js__WEBPACK_IMPORTED_MODULE_0__.end) {
      sideX = _enums_js__WEBPACK_IMPORTED_MODULE_0__.right;
      var offsetX = isFixed && offsetParent === win && win.visualViewport ? win.visualViewport.width :
      // $FlowFixMe[prop-missing]
      offsetParent[widthProp];
      x -= offsetX - popperRect.width;
      x *= gpuAcceleration ? 1 : -1;
    }
  }
  var commonStyles = Object.assign({
    position: position
  }, adaptive && unsetSides);
  var _ref4 = roundOffsets === true ? roundOffsetsByDPR({
    x: x,
    y: y
  }, (0,_dom_utils_getWindow_js__WEBPACK_IMPORTED_MODULE_2__["default"])(popper)) : {
    x: x,
    y: y
  };
  x = _ref4.x;
  y = _ref4.y;
  if (gpuAcceleration) {
    var _Object$assign;
    return Object.assign({}, commonStyles, (_Object$assign = {}, _Object$assign[sideY] = hasY ? '0' : '', _Object$assign[sideX] = hasX ? '0' : '', _Object$assign.transform = (win.devicePixelRatio || 1) <= 1 ? "translate(" + x + "px, " + y + "px)" : "translate3d(" + x + "px, " + y + "px, 0)", _Object$assign));
  }
  return Object.assign({}, commonStyles, (_Object$assign2 = {}, _Object$assign2[sideY] = hasY ? y + "px" : '', _Object$assign2[sideX] = hasX ? x + "px" : '', _Object$assign2.transform = '', _Object$assign2));
}
function computeStyles(_ref5) {
  var state = _ref5.state,
    options = _ref5.options;
  var _options$gpuAccelerat = options.gpuAcceleration,
    gpuAcceleration = _options$gpuAccelerat === void 0 ? true : _options$gpuAccelerat,
    _options$adaptive = options.adaptive,
    adaptive = _options$adaptive === void 0 ? true : _options$adaptive,
    _options$roundOffsets = options.roundOffsets,
    roundOffsets = _options$roundOffsets === void 0 ? true : _options$roundOffsets;
  var commonStyles = {
    placement: (0,_utils_getBasePlacement_js__WEBPACK_IMPORTED_MODULE_5__["default"])(state.placement),
    variation: (0,_utils_getVariation_js__WEBPACK_IMPORTED_MODULE_6__["default"])(state.placement),
    popper: state.elements.popper,
    popperRect: state.rects.popper,
    gpuAcceleration: gpuAcceleration,
    isFixed: state.options.strategy === 'fixed'
  };
  if (state.modifiersData.popperOffsets != null) {
    state.styles.popper = Object.assign({}, state.styles.popper, mapToStyles(Object.assign({}, commonStyles, {
      offsets: state.modifiersData.popperOffsets,
      position: state.options.strategy,
      adaptive: adaptive,
      roundOffsets: roundOffsets
    })));
  }
  if (state.modifiersData.arrow != null) {
    state.styles.arrow = Object.assign({}, state.styles.arrow, mapToStyles(Object.assign({}, commonStyles, {
      offsets: state.modifiersData.arrow,
      position: 'absolute',
      adaptive: false,
      roundOffsets: roundOffsets
    })));
  }
  state.attributes.popper = Object.assign({}, state.attributes.popper, {
    'data-popper-placement': state.placement
  });
} // eslint-disable-next-line import/no-unused-modules

/* harmony default export */ __webpack_exports__["default"] = ({
  name: 'computeStyles',
  enabled: true,
  phase: 'beforeWrite',
  fn: computeStyles,
  data: {}
});

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/modifiers/eventListeners.js":
/*!*****************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/modifiers/eventListeners.js ***!
  \*****************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _dom_utils_getWindow_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ../dom-utils/getWindow.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getWindow.js");
 // eslint-disable-next-line import/no-unused-modules

var passive = {
  passive: true
};
function effect(_ref) {
  var state = _ref.state,
    instance = _ref.instance,
    options = _ref.options;
  var _options$scroll = options.scroll,
    scroll = _options$scroll === void 0 ? true : _options$scroll,
    _options$resize = options.resize,
    resize = _options$resize === void 0 ? true : _options$resize;
  var window = (0,_dom_utils_getWindow_js__WEBPACK_IMPORTED_MODULE_0__["default"])(state.elements.popper);
  var scrollParents = [].concat(state.scrollParents.reference, state.scrollParents.popper);
  if (scroll) {
    scrollParents.forEach(function (scrollParent) {
      scrollParent.addEventListener('scroll', instance.update, passive);
    });
  }
  if (resize) {
    window.addEventListener('resize', instance.update, passive);
  }
  return function () {
    if (scroll) {
      scrollParents.forEach(function (scrollParent) {
        scrollParent.removeEventListener('scroll', instance.update, passive);
      });
    }
    if (resize) {
      window.removeEventListener('resize', instance.update, passive);
    }
  };
} // eslint-disable-next-line import/no-unused-modules

/* harmony default export */ __webpack_exports__["default"] = ({
  name: 'eventListeners',
  enabled: true,
  phase: 'write',
  fn: function fn() {},
  effect: effect,
  data: {}
});

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/modifiers/flip.js":
/*!*******************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/modifiers/flip.js ***!
  \*******************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _utils_getOppositePlacement_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ../utils/getOppositePlacement.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/utils/getOppositePlacement.js");
/* harmony import */ var _utils_getBasePlacement_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../utils/getBasePlacement.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/utils/getBasePlacement.js");
/* harmony import */ var _utils_getOppositeVariationPlacement_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../utils/getOppositeVariationPlacement.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/utils/getOppositeVariationPlacement.js");
/* harmony import */ var _utils_detectOverflow_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../utils/detectOverflow.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/utils/detectOverflow.js");
/* harmony import */ var _utils_computeAutoPlacement_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ../utils/computeAutoPlacement.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/utils/computeAutoPlacement.js");
/* harmony import */ var _enums_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ../enums.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/enums.js");
/* harmony import */ var _utils_getVariation_js__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! ../utils/getVariation.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/utils/getVariation.js");






 // eslint-disable-next-line import/no-unused-modules

function getExpandedFallbackPlacements(placement) {
  if ((0,_utils_getBasePlacement_js__WEBPACK_IMPORTED_MODULE_1__["default"])(placement) === _enums_js__WEBPACK_IMPORTED_MODULE_5__.auto) {
    return [];
  }
  var oppositePlacement = (0,_utils_getOppositePlacement_js__WEBPACK_IMPORTED_MODULE_0__["default"])(placement);
  return [(0,_utils_getOppositeVariationPlacement_js__WEBPACK_IMPORTED_MODULE_2__["default"])(placement), oppositePlacement, (0,_utils_getOppositeVariationPlacement_js__WEBPACK_IMPORTED_MODULE_2__["default"])(oppositePlacement)];
}
function flip(_ref) {
  var state = _ref.state,
    options = _ref.options,
    name = _ref.name;
  if (state.modifiersData[name]._skip) {
    return;
  }
  var _options$mainAxis = options.mainAxis,
    checkMainAxis = _options$mainAxis === void 0 ? true : _options$mainAxis,
    _options$altAxis = options.altAxis,
    checkAltAxis = _options$altAxis === void 0 ? true : _options$altAxis,
    specifiedFallbackPlacements = options.fallbackPlacements,
    padding = options.padding,
    boundary = options.boundary,
    rootBoundary = options.rootBoundary,
    altBoundary = options.altBoundary,
    _options$flipVariatio = options.flipVariations,
    flipVariations = _options$flipVariatio === void 0 ? true : _options$flipVariatio,
    allowedAutoPlacements = options.allowedAutoPlacements;
  var preferredPlacement = state.options.placement;
  var basePlacement = (0,_utils_getBasePlacement_js__WEBPACK_IMPORTED_MODULE_1__["default"])(preferredPlacement);
  var isBasePlacement = basePlacement === preferredPlacement;
  var fallbackPlacements = specifiedFallbackPlacements || (isBasePlacement || !flipVariations ? [(0,_utils_getOppositePlacement_js__WEBPACK_IMPORTED_MODULE_0__["default"])(preferredPlacement)] : getExpandedFallbackPlacements(preferredPlacement));
  var placements = [preferredPlacement].concat(fallbackPlacements).reduce(function (acc, placement) {
    return acc.concat((0,_utils_getBasePlacement_js__WEBPACK_IMPORTED_MODULE_1__["default"])(placement) === _enums_js__WEBPACK_IMPORTED_MODULE_5__.auto ? (0,_utils_computeAutoPlacement_js__WEBPACK_IMPORTED_MODULE_4__["default"])(state, {
      placement: placement,
      boundary: boundary,
      rootBoundary: rootBoundary,
      padding: padding,
      flipVariations: flipVariations,
      allowedAutoPlacements: allowedAutoPlacements
    }) : placement);
  }, []);
  var referenceRect = state.rects.reference;
  var popperRect = state.rects.popper;
  var checksMap = new Map();
  var makeFallbackChecks = true;
  var firstFittingPlacement = placements[0];
  for (var i = 0; i < placements.length; i++) {
    var placement = placements[i];
    var _basePlacement = (0,_utils_getBasePlacement_js__WEBPACK_IMPORTED_MODULE_1__["default"])(placement);
    var isStartVariation = (0,_utils_getVariation_js__WEBPACK_IMPORTED_MODULE_6__["default"])(placement) === _enums_js__WEBPACK_IMPORTED_MODULE_5__.start;
    var isVertical = [_enums_js__WEBPACK_IMPORTED_MODULE_5__.top, _enums_js__WEBPACK_IMPORTED_MODULE_5__.bottom].indexOf(_basePlacement) >= 0;
    var len = isVertical ? 'width' : 'height';
    var overflow = (0,_utils_detectOverflow_js__WEBPACK_IMPORTED_MODULE_3__["default"])(state, {
      placement: placement,
      boundary: boundary,
      rootBoundary: rootBoundary,
      altBoundary: altBoundary,
      padding: padding
    });
    var mainVariationSide = isVertical ? isStartVariation ? _enums_js__WEBPACK_IMPORTED_MODULE_5__.right : _enums_js__WEBPACK_IMPORTED_MODULE_5__.left : isStartVariation ? _enums_js__WEBPACK_IMPORTED_MODULE_5__.bottom : _enums_js__WEBPACK_IMPORTED_MODULE_5__.top;
    if (referenceRect[len] > popperRect[len]) {
      mainVariationSide = (0,_utils_getOppositePlacement_js__WEBPACK_IMPORTED_MODULE_0__["default"])(mainVariationSide);
    }
    var altVariationSide = (0,_utils_getOppositePlacement_js__WEBPACK_IMPORTED_MODULE_0__["default"])(mainVariationSide);
    var checks = [];
    if (checkMainAxis) {
      checks.push(overflow[_basePlacement] <= 0);
    }
    if (checkAltAxis) {
      checks.push(overflow[mainVariationSide] <= 0, overflow[altVariationSide] <= 0);
    }
    if (checks.every(function (check) {
      return check;
    })) {
      firstFittingPlacement = placement;
      makeFallbackChecks = false;
      break;
    }
    checksMap.set(placement, checks);
  }
  if (makeFallbackChecks) {
    // `2` may be desired in some cases – research later
    var numberOfChecks = flipVariations ? 3 : 1;
    var _loop = function _loop(_i) {
      var fittingPlacement = placements.find(function (placement) {
        var checks = checksMap.get(placement);
        if (checks) {
          return checks.slice(0, _i).every(function (check) {
            return check;
          });
        }
      });
      if (fittingPlacement) {
        firstFittingPlacement = fittingPlacement;
        return "break";
      }
    };
    for (var _i = numberOfChecks; _i > 0; _i--) {
      var _ret = _loop(_i);
      if (_ret === "break") break;
    }
  }
  if (state.placement !== firstFittingPlacement) {
    state.modifiersData[name]._skip = true;
    state.placement = firstFittingPlacement;
    state.reset = true;
  }
} // eslint-disable-next-line import/no-unused-modules

/* harmony default export */ __webpack_exports__["default"] = ({
  name: 'flip',
  enabled: true,
  phase: 'main',
  fn: flip,
  requiresIfExists: ['offset'],
  data: {
    _skip: false
  }
});

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/modifiers/hide.js":
/*!*******************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/modifiers/hide.js ***!
  \*******************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _enums_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ../enums.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/enums.js");
/* harmony import */ var _utils_detectOverflow_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../utils/detectOverflow.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/utils/detectOverflow.js");


function getSideOffsets(overflow, rect, preventedOffsets) {
  if (preventedOffsets === void 0) {
    preventedOffsets = {
      x: 0,
      y: 0
    };
  }
  return {
    top: overflow.top - rect.height - preventedOffsets.y,
    right: overflow.right - rect.width + preventedOffsets.x,
    bottom: overflow.bottom - rect.height + preventedOffsets.y,
    left: overflow.left - rect.width - preventedOffsets.x
  };
}
function isAnySideFullyClipped(overflow) {
  return [_enums_js__WEBPACK_IMPORTED_MODULE_0__.top, _enums_js__WEBPACK_IMPORTED_MODULE_0__.right, _enums_js__WEBPACK_IMPORTED_MODULE_0__.bottom, _enums_js__WEBPACK_IMPORTED_MODULE_0__.left].some(function (side) {
    return overflow[side] >= 0;
  });
}
function hide(_ref) {
  var state = _ref.state,
    name = _ref.name;
  var referenceRect = state.rects.reference;
  var popperRect = state.rects.popper;
  var preventedOffsets = state.modifiersData.preventOverflow;
  var referenceOverflow = (0,_utils_detectOverflow_js__WEBPACK_IMPORTED_MODULE_1__["default"])(state, {
    elementContext: 'reference'
  });
  var popperAltOverflow = (0,_utils_detectOverflow_js__WEBPACK_IMPORTED_MODULE_1__["default"])(state, {
    altBoundary: true
  });
  var referenceClippingOffsets = getSideOffsets(referenceOverflow, referenceRect);
  var popperEscapeOffsets = getSideOffsets(popperAltOverflow, popperRect, preventedOffsets);
  var isReferenceHidden = isAnySideFullyClipped(referenceClippingOffsets);
  var hasPopperEscaped = isAnySideFullyClipped(popperEscapeOffsets);
  state.modifiersData[name] = {
    referenceClippingOffsets: referenceClippingOffsets,
    popperEscapeOffsets: popperEscapeOffsets,
    isReferenceHidden: isReferenceHidden,
    hasPopperEscaped: hasPopperEscaped
  };
  state.attributes.popper = Object.assign({}, state.attributes.popper, {
    'data-popper-reference-hidden': isReferenceHidden,
    'data-popper-escaped': hasPopperEscaped
  });
} // eslint-disable-next-line import/no-unused-modules

/* harmony default export */ __webpack_exports__["default"] = ({
  name: 'hide',
  enabled: true,
  phase: 'main',
  requiresIfExists: ['preventOverflow'],
  fn: hide
});

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/modifiers/index.js":
/*!********************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/modifiers/index.js ***!
  \********************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   applyStyles: function() { return /* reexport safe */ _applyStyles_js__WEBPACK_IMPORTED_MODULE_0__["default"]; },
/* harmony export */   arrow: function() { return /* reexport safe */ _arrow_js__WEBPACK_IMPORTED_MODULE_1__["default"]; },
/* harmony export */   computeStyles: function() { return /* reexport safe */ _computeStyles_js__WEBPACK_IMPORTED_MODULE_2__["default"]; },
/* harmony export */   eventListeners: function() { return /* reexport safe */ _eventListeners_js__WEBPACK_IMPORTED_MODULE_3__["default"]; },
/* harmony export */   flip: function() { return /* reexport safe */ _flip_js__WEBPACK_IMPORTED_MODULE_4__["default"]; },
/* harmony export */   hide: function() { return /* reexport safe */ _hide_js__WEBPACK_IMPORTED_MODULE_5__["default"]; },
/* harmony export */   offset: function() { return /* reexport safe */ _offset_js__WEBPACK_IMPORTED_MODULE_6__["default"]; },
/* harmony export */   popperOffsets: function() { return /* reexport safe */ _popperOffsets_js__WEBPACK_IMPORTED_MODULE_7__["default"]; },
/* harmony export */   preventOverflow: function() { return /* reexport safe */ _preventOverflow_js__WEBPACK_IMPORTED_MODULE_8__["default"]; }
/* harmony export */ });
/* harmony import */ var _applyStyles_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./applyStyles.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/modifiers/applyStyles.js");
/* harmony import */ var _arrow_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./arrow.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/modifiers/arrow.js");
/* harmony import */ var _computeStyles_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./computeStyles.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/modifiers/computeStyles.js");
/* harmony import */ var _eventListeners_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./eventListeners.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/modifiers/eventListeners.js");
/* harmony import */ var _flip_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ./flip.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/modifiers/flip.js");
/* harmony import */ var _hide_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ./hide.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/modifiers/hide.js");
/* harmony import */ var _offset_js__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! ./offset.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/modifiers/offset.js");
/* harmony import */ var _popperOffsets_js__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! ./popperOffsets.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/modifiers/popperOffsets.js");
/* harmony import */ var _preventOverflow_js__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! ./preventOverflow.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/modifiers/preventOverflow.js");










/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/modifiers/offset.js":
/*!*********************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/modifiers/offset.js ***!
  \*********************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   distanceAndSkiddingToXY: function() { return /* binding */ distanceAndSkiddingToXY; }
/* harmony export */ });
/* harmony import */ var _utils_getBasePlacement_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ../utils/getBasePlacement.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/utils/getBasePlacement.js");
/* harmony import */ var _enums_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../enums.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/enums.js");

 // eslint-disable-next-line import/no-unused-modules

function distanceAndSkiddingToXY(placement, rects, offset) {
  var basePlacement = (0,_utils_getBasePlacement_js__WEBPACK_IMPORTED_MODULE_0__["default"])(placement);
  var invertDistance = [_enums_js__WEBPACK_IMPORTED_MODULE_1__.left, _enums_js__WEBPACK_IMPORTED_MODULE_1__.top].indexOf(basePlacement) >= 0 ? -1 : 1;
  var _ref = typeof offset === 'function' ? offset(Object.assign({}, rects, {
      placement: placement
    })) : offset,
    skidding = _ref[0],
    distance = _ref[1];
  skidding = skidding || 0;
  distance = (distance || 0) * invertDistance;
  return [_enums_js__WEBPACK_IMPORTED_MODULE_1__.left, _enums_js__WEBPACK_IMPORTED_MODULE_1__.right].indexOf(basePlacement) >= 0 ? {
    x: distance,
    y: skidding
  } : {
    x: skidding,
    y: distance
  };
}
function offset(_ref2) {
  var state = _ref2.state,
    options = _ref2.options,
    name = _ref2.name;
  var _options$offset = options.offset,
    offset = _options$offset === void 0 ? [0, 0] : _options$offset;
  var data = _enums_js__WEBPACK_IMPORTED_MODULE_1__.placements.reduce(function (acc, placement) {
    acc[placement] = distanceAndSkiddingToXY(placement, state.rects, offset);
    return acc;
  }, {});
  var _data$state$placement = data[state.placement],
    x = _data$state$placement.x,
    y = _data$state$placement.y;
  if (state.modifiersData.popperOffsets != null) {
    state.modifiersData.popperOffsets.x += x;
    state.modifiersData.popperOffsets.y += y;
  }
  state.modifiersData[name] = data;
} // eslint-disable-next-line import/no-unused-modules

/* harmony default export */ __webpack_exports__["default"] = ({
  name: 'offset',
  enabled: true,
  phase: 'main',
  requires: ['popperOffsets'],
  fn: offset
});

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/modifiers/popperOffsets.js":
/*!****************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/modifiers/popperOffsets.js ***!
  \****************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _utils_computeOffsets_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ../utils/computeOffsets.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/utils/computeOffsets.js");

function popperOffsets(_ref) {
  var state = _ref.state,
    name = _ref.name;
  // Offsets are the actual position the popper needs to have to be
  // properly positioned near its reference element
  // This is the most basic placement, and will be adjusted by
  // the modifiers in the next step
  state.modifiersData[name] = (0,_utils_computeOffsets_js__WEBPACK_IMPORTED_MODULE_0__["default"])({
    reference: state.rects.reference,
    element: state.rects.popper,
    strategy: 'absolute',
    placement: state.placement
  });
} // eslint-disable-next-line import/no-unused-modules

/* harmony default export */ __webpack_exports__["default"] = ({
  name: 'popperOffsets',
  enabled: true,
  phase: 'read',
  fn: popperOffsets,
  data: {}
});

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/modifiers/preventOverflow.js":
/*!******************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/modifiers/preventOverflow.js ***!
  \******************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _enums_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ../enums.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/enums.js");
/* harmony import */ var _utils_getBasePlacement_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../utils/getBasePlacement.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/utils/getBasePlacement.js");
/* harmony import */ var _utils_getMainAxisFromPlacement_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../utils/getMainAxisFromPlacement.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/utils/getMainAxisFromPlacement.js");
/* harmony import */ var _utils_getAltAxis_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../utils/getAltAxis.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/utils/getAltAxis.js");
/* harmony import */ var _utils_within_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ../utils/within.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/utils/within.js");
/* harmony import */ var _dom_utils_getLayoutRect_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ../dom-utils/getLayoutRect.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getLayoutRect.js");
/* harmony import */ var _dom_utils_getOffsetParent_js__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! ../dom-utils/getOffsetParent.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getOffsetParent.js");
/* harmony import */ var _utils_detectOverflow_js__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! ../utils/detectOverflow.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/utils/detectOverflow.js");
/* harmony import */ var _utils_getVariation_js__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! ../utils/getVariation.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/utils/getVariation.js");
/* harmony import */ var _utils_getFreshSideObject_js__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(/*! ../utils/getFreshSideObject.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/utils/getFreshSideObject.js");
/* harmony import */ var _utils_math_js__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(/*! ../utils/math.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/utils/math.js");











function preventOverflow(_ref) {
  var state = _ref.state,
    options = _ref.options,
    name = _ref.name;
  var _options$mainAxis = options.mainAxis,
    checkMainAxis = _options$mainAxis === void 0 ? true : _options$mainAxis,
    _options$altAxis = options.altAxis,
    checkAltAxis = _options$altAxis === void 0 ? false : _options$altAxis,
    boundary = options.boundary,
    rootBoundary = options.rootBoundary,
    altBoundary = options.altBoundary,
    padding = options.padding,
    _options$tether = options.tether,
    tether = _options$tether === void 0 ? true : _options$tether,
    _options$tetherOffset = options.tetherOffset,
    tetherOffset = _options$tetherOffset === void 0 ? 0 : _options$tetherOffset;
  var overflow = (0,_utils_detectOverflow_js__WEBPACK_IMPORTED_MODULE_7__["default"])(state, {
    boundary: boundary,
    rootBoundary: rootBoundary,
    padding: padding,
    altBoundary: altBoundary
  });
  var basePlacement = (0,_utils_getBasePlacement_js__WEBPACK_IMPORTED_MODULE_1__["default"])(state.placement);
  var variation = (0,_utils_getVariation_js__WEBPACK_IMPORTED_MODULE_8__["default"])(state.placement);
  var isBasePlacement = !variation;
  var mainAxis = (0,_utils_getMainAxisFromPlacement_js__WEBPACK_IMPORTED_MODULE_2__["default"])(basePlacement);
  var altAxis = (0,_utils_getAltAxis_js__WEBPACK_IMPORTED_MODULE_3__["default"])(mainAxis);
  var popperOffsets = state.modifiersData.popperOffsets;
  var referenceRect = state.rects.reference;
  var popperRect = state.rects.popper;
  var tetherOffsetValue = typeof tetherOffset === 'function' ? tetherOffset(Object.assign({}, state.rects, {
    placement: state.placement
  })) : tetherOffset;
  var normalizedTetherOffsetValue = typeof tetherOffsetValue === 'number' ? {
    mainAxis: tetherOffsetValue,
    altAxis: tetherOffsetValue
  } : Object.assign({
    mainAxis: 0,
    altAxis: 0
  }, tetherOffsetValue);
  var offsetModifierState = state.modifiersData.offset ? state.modifiersData.offset[state.placement] : null;
  var data = {
    x: 0,
    y: 0
  };
  if (!popperOffsets) {
    return;
  }
  if (checkMainAxis) {
    var _offsetModifierState$;
    var mainSide = mainAxis === 'y' ? _enums_js__WEBPACK_IMPORTED_MODULE_0__.top : _enums_js__WEBPACK_IMPORTED_MODULE_0__.left;
    var altSide = mainAxis === 'y' ? _enums_js__WEBPACK_IMPORTED_MODULE_0__.bottom : _enums_js__WEBPACK_IMPORTED_MODULE_0__.right;
    var len = mainAxis === 'y' ? 'height' : 'width';
    var offset = popperOffsets[mainAxis];
    var min = offset + overflow[mainSide];
    var max = offset - overflow[altSide];
    var additive = tether ? -popperRect[len] / 2 : 0;
    var minLen = variation === _enums_js__WEBPACK_IMPORTED_MODULE_0__.start ? referenceRect[len] : popperRect[len];
    var maxLen = variation === _enums_js__WEBPACK_IMPORTED_MODULE_0__.start ? -popperRect[len] : -referenceRect[len]; // We need to include the arrow in the calculation so the arrow doesn't go
    // outside the reference bounds

    var arrowElement = state.elements.arrow;
    var arrowRect = tether && arrowElement ? (0,_dom_utils_getLayoutRect_js__WEBPACK_IMPORTED_MODULE_5__["default"])(arrowElement) : {
      width: 0,
      height: 0
    };
    var arrowPaddingObject = state.modifiersData['arrow#persistent'] ? state.modifiersData['arrow#persistent'].padding : (0,_utils_getFreshSideObject_js__WEBPACK_IMPORTED_MODULE_9__["default"])();
    var arrowPaddingMin = arrowPaddingObject[mainSide];
    var arrowPaddingMax = arrowPaddingObject[altSide]; // If the reference length is smaller than the arrow length, we don't want
    // to include its full size in the calculation. If the reference is small
    // and near the edge of a boundary, the popper can overflow even if the
    // reference is not overflowing as well (e.g. virtual elements with no
    // width or height)

    var arrowLen = (0,_utils_within_js__WEBPACK_IMPORTED_MODULE_4__.within)(0, referenceRect[len], arrowRect[len]);
    var minOffset = isBasePlacement ? referenceRect[len] / 2 - additive - arrowLen - arrowPaddingMin - normalizedTetherOffsetValue.mainAxis : minLen - arrowLen - arrowPaddingMin - normalizedTetherOffsetValue.mainAxis;
    var maxOffset = isBasePlacement ? -referenceRect[len] / 2 + additive + arrowLen + arrowPaddingMax + normalizedTetherOffsetValue.mainAxis : maxLen + arrowLen + arrowPaddingMax + normalizedTetherOffsetValue.mainAxis;
    var arrowOffsetParent = state.elements.arrow && (0,_dom_utils_getOffsetParent_js__WEBPACK_IMPORTED_MODULE_6__["default"])(state.elements.arrow);
    var clientOffset = arrowOffsetParent ? mainAxis === 'y' ? arrowOffsetParent.clientTop || 0 : arrowOffsetParent.clientLeft || 0 : 0;
    var offsetModifierValue = (_offsetModifierState$ = offsetModifierState == null ? void 0 : offsetModifierState[mainAxis]) != null ? _offsetModifierState$ : 0;
    var tetherMin = offset + minOffset - offsetModifierValue - clientOffset;
    var tetherMax = offset + maxOffset - offsetModifierValue;
    var preventedOffset = (0,_utils_within_js__WEBPACK_IMPORTED_MODULE_4__.within)(tether ? (0,_utils_math_js__WEBPACK_IMPORTED_MODULE_10__.min)(min, tetherMin) : min, offset, tether ? (0,_utils_math_js__WEBPACK_IMPORTED_MODULE_10__.max)(max, tetherMax) : max);
    popperOffsets[mainAxis] = preventedOffset;
    data[mainAxis] = preventedOffset - offset;
  }
  if (checkAltAxis) {
    var _offsetModifierState$2;
    var _mainSide = mainAxis === 'x' ? _enums_js__WEBPACK_IMPORTED_MODULE_0__.top : _enums_js__WEBPACK_IMPORTED_MODULE_0__.left;
    var _altSide = mainAxis === 'x' ? _enums_js__WEBPACK_IMPORTED_MODULE_0__.bottom : _enums_js__WEBPACK_IMPORTED_MODULE_0__.right;
    var _offset = popperOffsets[altAxis];
    var _len = altAxis === 'y' ? 'height' : 'width';
    var _min = _offset + overflow[_mainSide];
    var _max = _offset - overflow[_altSide];
    var isOriginSide = [_enums_js__WEBPACK_IMPORTED_MODULE_0__.top, _enums_js__WEBPACK_IMPORTED_MODULE_0__.left].indexOf(basePlacement) !== -1;
    var _offsetModifierValue = (_offsetModifierState$2 = offsetModifierState == null ? void 0 : offsetModifierState[altAxis]) != null ? _offsetModifierState$2 : 0;
    var _tetherMin = isOriginSide ? _min : _offset - referenceRect[_len] - popperRect[_len] - _offsetModifierValue + normalizedTetherOffsetValue.altAxis;
    var _tetherMax = isOriginSide ? _offset + referenceRect[_len] + popperRect[_len] - _offsetModifierValue - normalizedTetherOffsetValue.altAxis : _max;
    var _preventedOffset = tether && isOriginSide ? (0,_utils_within_js__WEBPACK_IMPORTED_MODULE_4__.withinMaxClamp)(_tetherMin, _offset, _tetherMax) : (0,_utils_within_js__WEBPACK_IMPORTED_MODULE_4__.within)(tether ? _tetherMin : _min, _offset, tether ? _tetherMax : _max);
    popperOffsets[altAxis] = _preventedOffset;
    data[altAxis] = _preventedOffset - _offset;
  }
  state.modifiersData[name] = data;
} // eslint-disable-next-line import/no-unused-modules

/* harmony default export */ __webpack_exports__["default"] = ({
  name: 'preventOverflow',
  enabled: true,
  phase: 'main',
  fn: preventOverflow,
  requiresIfExists: ['offset']
});

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/popper-lite.js":
/*!****************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/popper-lite.js ***!
  \****************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* empty/unused harmony star reexport */
/* empty/unused harmony star reexport */
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   createPopper: function() { return /* binding */ createPopper; },
/* harmony export */   defaultModifiers: function() { return /* binding */ defaultModifiers; }
/* harmony export */ });
/* harmony import */ var _createPopper_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./createPopper.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/createPopper.js");
/* harmony import */ var _modifiers_eventListeners_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./modifiers/eventListeners.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/modifiers/eventListeners.js");
/* harmony import */ var _modifiers_popperOffsets_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./modifiers/popperOffsets.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/modifiers/popperOffsets.js");
/* harmony import */ var _modifiers_computeStyles_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ./modifiers/computeStyles.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/modifiers/computeStyles.js");
/* harmony import */ var _modifiers_applyStyles_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ./modifiers/applyStyles.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/modifiers/applyStyles.js");





var defaultModifiers = [_modifiers_eventListeners_js__WEBPACK_IMPORTED_MODULE_2__["default"], _modifiers_popperOffsets_js__WEBPACK_IMPORTED_MODULE_3__["default"], _modifiers_computeStyles_js__WEBPACK_IMPORTED_MODULE_4__["default"], _modifiers_applyStyles_js__WEBPACK_IMPORTED_MODULE_5__["default"]];
var createPopper = /*#__PURE__*/(0,_createPopper_js__WEBPACK_IMPORTED_MODULE_0__.popperGenerator)({
  defaultModifiers: defaultModifiers
}); // eslint-disable-next-line import/no-unused-modules



/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/popper.js":
/*!***********************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/popper.js ***!
  \***********************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* empty/unused harmony star reexport */
/* empty/unused harmony star reexport */
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   createPopper: function() { return /* binding */ createPopper; },
/* harmony export */   defaultModifiers: function() { return /* binding */ defaultModifiers; }
/* harmony export */ });
/* empty/unused harmony star reexport */
/* empty/unused harmony star reexport */
/* harmony import */ var _createPopper_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./createPopper.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/createPopper.js");
/* harmony import */ var _modifiers_eventListeners_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./modifiers/eventListeners.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/modifiers/eventListeners.js");
/* harmony import */ var _modifiers_popperOffsets_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./modifiers/popperOffsets.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/modifiers/popperOffsets.js");
/* harmony import */ var _modifiers_computeStyles_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ./modifiers/computeStyles.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/modifiers/computeStyles.js");
/* harmony import */ var _modifiers_applyStyles_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ./modifiers/applyStyles.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/modifiers/applyStyles.js");
/* harmony import */ var _modifiers_offset_js__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! ./modifiers/offset.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/modifiers/offset.js");
/* harmony import */ var _modifiers_flip_js__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! ./modifiers/flip.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/modifiers/flip.js");
/* harmony import */ var _modifiers_preventOverflow_js__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! ./modifiers/preventOverflow.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/modifiers/preventOverflow.js");
/* harmony import */ var _modifiers_arrow_js__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(/*! ./modifiers/arrow.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/modifiers/arrow.js");
/* harmony import */ var _modifiers_hide_js__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(/*! ./modifiers/hide.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/modifiers/hide.js");










var defaultModifiers = [_modifiers_eventListeners_js__WEBPACK_IMPORTED_MODULE_2__["default"], _modifiers_popperOffsets_js__WEBPACK_IMPORTED_MODULE_3__["default"], _modifiers_computeStyles_js__WEBPACK_IMPORTED_MODULE_4__["default"], _modifiers_applyStyles_js__WEBPACK_IMPORTED_MODULE_5__["default"], _modifiers_offset_js__WEBPACK_IMPORTED_MODULE_6__["default"], _modifiers_flip_js__WEBPACK_IMPORTED_MODULE_7__["default"], _modifiers_preventOverflow_js__WEBPACK_IMPORTED_MODULE_8__["default"], _modifiers_arrow_js__WEBPACK_IMPORTED_MODULE_9__["default"], _modifiers_hide_js__WEBPACK_IMPORTED_MODULE_10__["default"]];
var createPopper = /*#__PURE__*/(0,_createPopper_js__WEBPACK_IMPORTED_MODULE_0__.popperGenerator)({
  defaultModifiers: defaultModifiers
}); // eslint-disable-next-line import/no-unused-modules

 // eslint-disable-next-line import/no-unused-modules

 // eslint-disable-next-line import/no-unused-modules



/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/utils/computeAutoPlacement.js":
/*!*******************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/utils/computeAutoPlacement.js ***!
  \*******************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": function() { return /* binding */ computeAutoPlacement; }
/* harmony export */ });
/* harmony import */ var _getVariation_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./getVariation.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/utils/getVariation.js");
/* harmony import */ var _enums_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../enums.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/enums.js");
/* harmony import */ var _detectOverflow_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./detectOverflow.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/utils/detectOverflow.js");
/* harmony import */ var _getBasePlacement_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./getBasePlacement.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/utils/getBasePlacement.js");




function computeAutoPlacement(state, options) {
  if (options === void 0) {
    options = {};
  }
  var _options = options,
    placement = _options.placement,
    boundary = _options.boundary,
    rootBoundary = _options.rootBoundary,
    padding = _options.padding,
    flipVariations = _options.flipVariations,
    _options$allowedAutoP = _options.allowedAutoPlacements,
    allowedAutoPlacements = _options$allowedAutoP === void 0 ? _enums_js__WEBPACK_IMPORTED_MODULE_1__.placements : _options$allowedAutoP;
  var variation = (0,_getVariation_js__WEBPACK_IMPORTED_MODULE_0__["default"])(placement);
  var placements = variation ? flipVariations ? _enums_js__WEBPACK_IMPORTED_MODULE_1__.variationPlacements : _enums_js__WEBPACK_IMPORTED_MODULE_1__.variationPlacements.filter(function (placement) {
    return (0,_getVariation_js__WEBPACK_IMPORTED_MODULE_0__["default"])(placement) === variation;
  }) : _enums_js__WEBPACK_IMPORTED_MODULE_1__.basePlacements;
  var allowedPlacements = placements.filter(function (placement) {
    return allowedAutoPlacements.indexOf(placement) >= 0;
  });
  if (allowedPlacements.length === 0) {
    allowedPlacements = placements;
  } // $FlowFixMe[incompatible-type]: Flow seems to have problems with two array unions...

  var overflows = allowedPlacements.reduce(function (acc, placement) {
    acc[placement] = (0,_detectOverflow_js__WEBPACK_IMPORTED_MODULE_2__["default"])(state, {
      placement: placement,
      boundary: boundary,
      rootBoundary: rootBoundary,
      padding: padding
    })[(0,_getBasePlacement_js__WEBPACK_IMPORTED_MODULE_3__["default"])(placement)];
    return acc;
  }, {});
  return Object.keys(overflows).sort(function (a, b) {
    return overflows[a] - overflows[b];
  });
}

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/utils/computeOffsets.js":
/*!*************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/utils/computeOffsets.js ***!
  \*************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": function() { return /* binding */ computeOffsets; }
/* harmony export */ });
/* harmony import */ var _getBasePlacement_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./getBasePlacement.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/utils/getBasePlacement.js");
/* harmony import */ var _getVariation_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./getVariation.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/utils/getVariation.js");
/* harmony import */ var _getMainAxisFromPlacement_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./getMainAxisFromPlacement.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/utils/getMainAxisFromPlacement.js");
/* harmony import */ var _enums_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../enums.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/enums.js");




function computeOffsets(_ref) {
  var reference = _ref.reference,
    element = _ref.element,
    placement = _ref.placement;
  var basePlacement = placement ? (0,_getBasePlacement_js__WEBPACK_IMPORTED_MODULE_0__["default"])(placement) : null;
  var variation = placement ? (0,_getVariation_js__WEBPACK_IMPORTED_MODULE_1__["default"])(placement) : null;
  var commonX = reference.x + reference.width / 2 - element.width / 2;
  var commonY = reference.y + reference.height / 2 - element.height / 2;
  var offsets;
  switch (basePlacement) {
    case _enums_js__WEBPACK_IMPORTED_MODULE_3__.top:
      offsets = {
        x: commonX,
        y: reference.y - element.height
      };
      break;
    case _enums_js__WEBPACK_IMPORTED_MODULE_3__.bottom:
      offsets = {
        x: commonX,
        y: reference.y + reference.height
      };
      break;
    case _enums_js__WEBPACK_IMPORTED_MODULE_3__.right:
      offsets = {
        x: reference.x + reference.width,
        y: commonY
      };
      break;
    case _enums_js__WEBPACK_IMPORTED_MODULE_3__.left:
      offsets = {
        x: reference.x - element.width,
        y: commonY
      };
      break;
    default:
      offsets = {
        x: reference.x,
        y: reference.y
      };
  }
  var mainAxis = basePlacement ? (0,_getMainAxisFromPlacement_js__WEBPACK_IMPORTED_MODULE_2__["default"])(basePlacement) : null;
  if (mainAxis != null) {
    var len = mainAxis === 'y' ? 'height' : 'width';
    switch (variation) {
      case _enums_js__WEBPACK_IMPORTED_MODULE_3__.start:
        offsets[mainAxis] = offsets[mainAxis] - (reference[len] / 2 - element[len] / 2);
        break;
      case _enums_js__WEBPACK_IMPORTED_MODULE_3__.end:
        offsets[mainAxis] = offsets[mainAxis] + (reference[len] / 2 - element[len] / 2);
        break;
      default:
    }
  }
  return offsets;
}

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/utils/debounce.js":
/*!*******************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/utils/debounce.js ***!
  \*******************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": function() { return /* binding */ debounce; }
/* harmony export */ });
function debounce(fn) {
  var pending;
  return function () {
    if (!pending) {
      pending = new Promise(function (resolve) {
        Promise.resolve().then(function () {
          pending = undefined;
          resolve(fn());
        });
      });
    }
    return pending;
  };
}

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/utils/detectOverflow.js":
/*!*************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/utils/detectOverflow.js ***!
  \*************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": function() { return /* binding */ detectOverflow; }
/* harmony export */ });
/* harmony import */ var _dom_utils_getClippingRect_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ../dom-utils/getClippingRect.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getClippingRect.js");
/* harmony import */ var _dom_utils_getDocumentElement_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../dom-utils/getDocumentElement.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getDocumentElement.js");
/* harmony import */ var _dom_utils_getBoundingClientRect_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../dom-utils/getBoundingClientRect.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/getBoundingClientRect.js");
/* harmony import */ var _computeOffsets_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./computeOffsets.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/utils/computeOffsets.js");
/* harmony import */ var _rectToClientRect_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ./rectToClientRect.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/utils/rectToClientRect.js");
/* harmony import */ var _enums_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ../enums.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/enums.js");
/* harmony import */ var _dom_utils_instanceOf_js__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! ../dom-utils/instanceOf.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/dom-utils/instanceOf.js");
/* harmony import */ var _mergePaddingObject_js__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! ./mergePaddingObject.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/utils/mergePaddingObject.js");
/* harmony import */ var _expandToHashMap_js__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! ./expandToHashMap.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/utils/expandToHashMap.js");








 // eslint-disable-next-line import/no-unused-modules

function detectOverflow(state, options) {
  if (options === void 0) {
    options = {};
  }
  var _options = options,
    _options$placement = _options.placement,
    placement = _options$placement === void 0 ? state.placement : _options$placement,
    _options$strategy = _options.strategy,
    strategy = _options$strategy === void 0 ? state.strategy : _options$strategy,
    _options$boundary = _options.boundary,
    boundary = _options$boundary === void 0 ? _enums_js__WEBPACK_IMPORTED_MODULE_5__.clippingParents : _options$boundary,
    _options$rootBoundary = _options.rootBoundary,
    rootBoundary = _options$rootBoundary === void 0 ? _enums_js__WEBPACK_IMPORTED_MODULE_5__.viewport : _options$rootBoundary,
    _options$elementConte = _options.elementContext,
    elementContext = _options$elementConte === void 0 ? _enums_js__WEBPACK_IMPORTED_MODULE_5__.popper : _options$elementConte,
    _options$altBoundary = _options.altBoundary,
    altBoundary = _options$altBoundary === void 0 ? false : _options$altBoundary,
    _options$padding = _options.padding,
    padding = _options$padding === void 0 ? 0 : _options$padding;
  var paddingObject = (0,_mergePaddingObject_js__WEBPACK_IMPORTED_MODULE_7__["default"])(typeof padding !== 'number' ? padding : (0,_expandToHashMap_js__WEBPACK_IMPORTED_MODULE_8__["default"])(padding, _enums_js__WEBPACK_IMPORTED_MODULE_5__.basePlacements));
  var altContext = elementContext === _enums_js__WEBPACK_IMPORTED_MODULE_5__.popper ? _enums_js__WEBPACK_IMPORTED_MODULE_5__.reference : _enums_js__WEBPACK_IMPORTED_MODULE_5__.popper;
  var popperRect = state.rects.popper;
  var element = state.elements[altBoundary ? altContext : elementContext];
  var clippingClientRect = (0,_dom_utils_getClippingRect_js__WEBPACK_IMPORTED_MODULE_0__["default"])((0,_dom_utils_instanceOf_js__WEBPACK_IMPORTED_MODULE_6__.isElement)(element) ? element : element.contextElement || (0,_dom_utils_getDocumentElement_js__WEBPACK_IMPORTED_MODULE_1__["default"])(state.elements.popper), boundary, rootBoundary, strategy);
  var referenceClientRect = (0,_dom_utils_getBoundingClientRect_js__WEBPACK_IMPORTED_MODULE_2__["default"])(state.elements.reference);
  var popperOffsets = (0,_computeOffsets_js__WEBPACK_IMPORTED_MODULE_3__["default"])({
    reference: referenceClientRect,
    element: popperRect,
    strategy: 'absolute',
    placement: placement
  });
  var popperClientRect = (0,_rectToClientRect_js__WEBPACK_IMPORTED_MODULE_4__["default"])(Object.assign({}, popperRect, popperOffsets));
  var elementClientRect = elementContext === _enums_js__WEBPACK_IMPORTED_MODULE_5__.popper ? popperClientRect : referenceClientRect; // positive = overflowing the clipping rect
  // 0 or negative = within the clipping rect

  var overflowOffsets = {
    top: clippingClientRect.top - elementClientRect.top + paddingObject.top,
    bottom: elementClientRect.bottom - clippingClientRect.bottom + paddingObject.bottom,
    left: clippingClientRect.left - elementClientRect.left + paddingObject.left,
    right: elementClientRect.right - clippingClientRect.right + paddingObject.right
  };
  var offsetData = state.modifiersData.offset; // Offsets can be applied only to the popper element

  if (elementContext === _enums_js__WEBPACK_IMPORTED_MODULE_5__.popper && offsetData) {
    var offset = offsetData[placement];
    Object.keys(overflowOffsets).forEach(function (key) {
      var multiply = [_enums_js__WEBPACK_IMPORTED_MODULE_5__.right, _enums_js__WEBPACK_IMPORTED_MODULE_5__.bottom].indexOf(key) >= 0 ? 1 : -1;
      var axis = [_enums_js__WEBPACK_IMPORTED_MODULE_5__.top, _enums_js__WEBPACK_IMPORTED_MODULE_5__.bottom].indexOf(key) >= 0 ? 'y' : 'x';
      overflowOffsets[key] += offset[axis] * multiply;
    });
  }
  return overflowOffsets;
}

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/utils/expandToHashMap.js":
/*!**************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/utils/expandToHashMap.js ***!
  \**************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": function() { return /* binding */ expandToHashMap; }
/* harmony export */ });
function expandToHashMap(value, keys) {
  return keys.reduce(function (hashMap, key) {
    hashMap[key] = value;
    return hashMap;
  }, {});
}

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/utils/getAltAxis.js":
/*!*********************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/utils/getAltAxis.js ***!
  \*********************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": function() { return /* binding */ getAltAxis; }
/* harmony export */ });
function getAltAxis(axis) {
  return axis === 'x' ? 'y' : 'x';
}

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/utils/getBasePlacement.js":
/*!***************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/utils/getBasePlacement.js ***!
  \***************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": function() { return /* binding */ getBasePlacement; }
/* harmony export */ });

function getBasePlacement(placement) {
  return placement.split('-')[0];
}

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/utils/getFreshSideObject.js":
/*!*****************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/utils/getFreshSideObject.js ***!
  \*****************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": function() { return /* binding */ getFreshSideObject; }
/* harmony export */ });
function getFreshSideObject() {
  return {
    top: 0,
    right: 0,
    bottom: 0,
    left: 0
  };
}

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/utils/getMainAxisFromPlacement.js":
/*!***********************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/utils/getMainAxisFromPlacement.js ***!
  \***********************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": function() { return /* binding */ getMainAxisFromPlacement; }
/* harmony export */ });
function getMainAxisFromPlacement(placement) {
  return ['top', 'bottom'].indexOf(placement) >= 0 ? 'x' : 'y';
}

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/utils/getOppositePlacement.js":
/*!*******************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/utils/getOppositePlacement.js ***!
  \*******************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": function() { return /* binding */ getOppositePlacement; }
/* harmony export */ });
var hash = {
  left: 'right',
  right: 'left',
  bottom: 'top',
  top: 'bottom'
};
function getOppositePlacement(placement) {
  return placement.replace(/left|right|bottom|top/g, function (matched) {
    return hash[matched];
  });
}

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/utils/getOppositeVariationPlacement.js":
/*!****************************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/utils/getOppositeVariationPlacement.js ***!
  \****************************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": function() { return /* binding */ getOppositeVariationPlacement; }
/* harmony export */ });
var hash = {
  start: 'end',
  end: 'start'
};
function getOppositeVariationPlacement(placement) {
  return placement.replace(/start|end/g, function (matched) {
    return hash[matched];
  });
}

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/utils/getVariation.js":
/*!***********************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/utils/getVariation.js ***!
  \***********************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": function() { return /* binding */ getVariation; }
/* harmony export */ });
function getVariation(placement) {
  return placement.split('-')[1];
}

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/utils/math.js":
/*!***************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/utils/math.js ***!
  \***************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   max: function() { return /* binding */ max; },
/* harmony export */   min: function() { return /* binding */ min; },
/* harmony export */   round: function() { return /* binding */ round; }
/* harmony export */ });
var max = Math.max;
var min = Math.min;
var round = Math.round;

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/utils/mergeByName.js":
/*!**********************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/utils/mergeByName.js ***!
  \**********************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": function() { return /* binding */ mergeByName; }
/* harmony export */ });
function mergeByName(modifiers) {
  var merged = modifiers.reduce(function (merged, current) {
    var existing = merged[current.name];
    merged[current.name] = existing ? Object.assign({}, existing, current, {
      options: Object.assign({}, existing.options, current.options),
      data: Object.assign({}, existing.data, current.data)
    }) : current;
    return merged;
  }, {}); // IE11 does not support Object.values

  return Object.keys(merged).map(function (key) {
    return merged[key];
  });
}

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/utils/mergePaddingObject.js":
/*!*****************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/utils/mergePaddingObject.js ***!
  \*****************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": function() { return /* binding */ mergePaddingObject; }
/* harmony export */ });
/* harmony import */ var _getFreshSideObject_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./getFreshSideObject.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/utils/getFreshSideObject.js");

function mergePaddingObject(paddingObject) {
  return Object.assign({}, (0,_getFreshSideObject_js__WEBPACK_IMPORTED_MODULE_0__["default"])(), paddingObject);
}

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/utils/orderModifiers.js":
/*!*************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/utils/orderModifiers.js ***!
  \*************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": function() { return /* binding */ orderModifiers; }
/* harmony export */ });
/* harmony import */ var _enums_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ../enums.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/enums.js");
 // source: https://stackoverflow.com/questions/49875255

function order(modifiers) {
  var map = new Map();
  var visited = new Set();
  var result = [];
  modifiers.forEach(function (modifier) {
    map.set(modifier.name, modifier);
  }); // On visiting object, check for its dependencies and visit them recursively

  function sort(modifier) {
    visited.add(modifier.name);
    var requires = [].concat(modifier.requires || [], modifier.requiresIfExists || []);
    requires.forEach(function (dep) {
      if (!visited.has(dep)) {
        var depModifier = map.get(dep);
        if (depModifier) {
          sort(depModifier);
        }
      }
    });
    result.push(modifier);
  }
  modifiers.forEach(function (modifier) {
    if (!visited.has(modifier.name)) {
      // check for visited object
      sort(modifier);
    }
  });
  return result;
}
function orderModifiers(modifiers) {
  // order based on dependencies
  var orderedModifiers = order(modifiers); // order based on phase

  return _enums_js__WEBPACK_IMPORTED_MODULE_0__.modifierPhases.reduce(function (acc, phase) {
    return acc.concat(orderedModifiers.filter(function (modifier) {
      return modifier.phase === phase;
    }));
  }, []);
}

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/utils/rectToClientRect.js":
/*!***************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/utils/rectToClientRect.js ***!
  \***************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": function() { return /* binding */ rectToClientRect; }
/* harmony export */ });
function rectToClientRect(rect) {
  return Object.assign({}, rect, {
    left: rect.x,
    top: rect.y,
    right: rect.x + rect.width,
    bottom: rect.y + rect.height
  });
}

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/utils/userAgent.js":
/*!********************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/utils/userAgent.js ***!
  \********************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": function() { return /* binding */ getUAString; }
/* harmony export */ });
function getUAString() {
  var uaData = navigator.userAgentData;
  if (uaData != null && uaData.brands && Array.isArray(uaData.brands)) {
    return uaData.brands.map(function (item) {
      return item.brand + "/" + item.version;
    }).join(' ');
  }
  return navigator.userAgent;
}

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/utils/within.js":
/*!*****************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/utils/within.js ***!
  \*****************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   within: function() { return /* binding */ within; },
/* harmony export */   withinMaxClamp: function() { return /* binding */ withinMaxClamp; }
/* harmony export */ });
/* harmony import */ var _math_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./math.js */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/utils/math.js");

function within(min, value, max) {
  return (0,_math_js__WEBPACK_IMPORTED_MODULE_0__.max)(min, (0,_math_js__WEBPACK_IMPORTED_MODULE_0__.min)(value, max));
}
function withinMaxClamp(min, value, max) {
  var v = within(min, value, max);
  return v > max ? max : v;
}

/***/ }),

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
  var dispatchComponentsAdded = function dispatchComponentsAdded() {
    doc.dispatchEvent(new CustomEvent('ids:components:added'));
  };
  doc.body.addEventListener('ibexa-inputs:added', attachListenersToAllInputs, false);
  doc.body.addEventListener('ibexa-inputs:added', dispatchComponentsAdded, false);
  doc.body.addEventListener('ibexa-inputs:recalculate-styling', recalculateStyling, false);
  attachListenersToAllInputs();
})(window, window.document);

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

/***/ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/accordion.ts":
/*!****************************************************************************************************!*\
  !*** ./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/accordion.ts ***!
  \****************************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {

"use strict";


/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function _regenerator() { /*! regenerator-runtime -- Copyright (c) 2014-present, Facebook, Inc. -- license (MIT): https://github.com/babel/babel/blob/main/packages/babel-helpers/LICENSE */ var e, t, r = "function" == typeof Symbol ? Symbol : {}, n = r.iterator || "@@iterator", o = r.toStringTag || "@@toStringTag"; function i(r, n, o, i) { var c = n && n.prototype instanceof Generator ? n : Generator, u = Object.create(c.prototype); return _regeneratorDefine2(u, "_invoke", function (r, n, o) { var i, c, u, f = 0, p = o || [], y = !1, G = { p: 0, n: 0, v: e, a: d, f: d.bind(e, 4), d: function d(t, r) { return i = t, c = 0, u = e, G.n = r, a; } }; function d(r, n) { for (c = r, u = n, t = 0; !y && f && !o && t < p.length; t++) { var o, i = p[t], d = G.p, l = i[2]; r > 3 ? (o = l === n) && (u = i[(c = i[4]) ? 5 : (c = 3, 3)], i[4] = i[5] = e) : i[0] <= d && ((o = r < 2 && d < i[1]) ? (c = 0, G.v = n, G.n = i[1]) : d < l && (o = r < 3 || i[0] > n || n > l) && (i[4] = r, i[5] = n, G.n = l, c = 0)); } if (o || r > 1) return a; throw y = !0, n; } return function (o, p, l) { if (f > 1) throw TypeError("Generator is already running"); for (y && 1 === p && d(p, l), c = p, u = l; (t = c < 2 ? e : u) || !y;) { i || (c ? c < 3 ? (c > 1 && (G.n = -1), d(c, u)) : G.n = u : G.v = u); try { if (f = 2, i) { if (c || (o = "next"), t = i[o]) { if (!(t = t.call(i, u))) throw TypeError("iterator result is not an object"); if (!t.done) return t; u = t.value, c < 2 && (c = 0); } else 1 === c && (t = i.return) && t.call(i), c < 2 && (u = TypeError("The iterator does not provide a '" + o + "' method"), c = 1); i = e; } else if ((t = (y = G.n < 0) ? u : r.call(n, G)) !== a) break; } catch (t) { i = e, c = 1, u = t; } finally { f = 1; } } return { value: t, done: y }; }; }(r, o, i), !0), u; } var a = {}; function Generator() {} function GeneratorFunction() {} function GeneratorFunctionPrototype() {} t = Object.getPrototypeOf; var c = [][n] ? t(t([][n]())) : (_regeneratorDefine2(t = {}, n, function () { return this; }), t), u = GeneratorFunctionPrototype.prototype = Generator.prototype = Object.create(c); function f(e) { return Object.setPrototypeOf ? Object.setPrototypeOf(e, GeneratorFunctionPrototype) : (e.__proto__ = GeneratorFunctionPrototype, _regeneratorDefine2(e, o, "GeneratorFunction")), e.prototype = Object.create(u), e; } return GeneratorFunction.prototype = GeneratorFunctionPrototype, _regeneratorDefine2(u, "constructor", GeneratorFunctionPrototype), _regeneratorDefine2(GeneratorFunctionPrototype, "constructor", GeneratorFunction), GeneratorFunction.displayName = "GeneratorFunction", _regeneratorDefine2(GeneratorFunctionPrototype, o, "GeneratorFunction"), _regeneratorDefine2(u), _regeneratorDefine2(u, o, "Generator"), _regeneratorDefine2(u, n, function () { return this; }), _regeneratorDefine2(u, "toString", function () { return "[object Generator]"; }), (_regenerator = function _regenerator() { return { w: i, m: f }; })(); }
function _regeneratorDefine2(e, r, n, t) { var i = Object.defineProperty; try { i({}, "", {}); } catch (e) { i = 0; } _regeneratorDefine2 = function _regeneratorDefine(e, r, n, t) { function o(r, n) { _regeneratorDefine2(e, r, function (e) { return this._invoke(r, n, e); }); } r ? i ? i(e, r, { value: n, enumerable: !t, configurable: !t, writable: !t }) : e[r] = n : (o("next", 0), o("throw", 1), o("return", 2)); }, _regeneratorDefine2(e, r, n, t); }
function asyncGeneratorStep(n, t, e, r, o, a, c) { try { var i = n[a](c), u = i.value; } catch (n) { return void e(n); } i.done ? t(u) : Promise.resolve(u).then(r, o); }
function _asyncToGenerator(n) { return function () { var t = this, e = arguments; return new Promise(function (r, o) { var a = n.apply(t, e); function _next(n) { asyncGeneratorStep(a, r, o, _next, _throw, "next", n); } function _throw(n) { asyncGeneratorStep(a, r, o, _next, _throw, "throw", n); } _next(void 0); }); }; }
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
exports.Accordion = void 0;
var component_1 = __webpack_require__(/*! ../component */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/component.ts");
var dom_1 = __webpack_require__(/*! ../helpers/dom */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/helpers/dom.ts");
var expander_1 = __webpack_require__(/*! ./expander */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/expander.ts");
var ANIMATING_CLASS = 'ids-accordion--is-animating';
var EXPANDED_CLASS = 'ids-accordion--is-expanded';
var Accordion = /*#__PURE__*/function (_component_1$Componen) {
  function Accordion() {
    var _this;
    _classCallCheck(this, Accordion);
    for (var _len = arguments.length, args = new Array(_len), _key = 0; _key < _len; _key++) {
      args[_key] = arguments[_key];
    }
    _this = _callSuper(this, Accordion, [].concat(args));
    _defineProperty(_this, "content", (0, dom_1.queryRequired)(_this.getContainer(), '.ids-accordion__content'));
    _defineProperty(_this, "expanderElement", (0, dom_1.queryRequired)(_this.getContainer(), '.ids-accordion__header .ids-expander'));
    _defineProperty(_this, "expander", null);
    _defineProperty(_this, "changeCount", 0);
    return _this;
  }
  _inherits(Accordion, _component_1$Componen);
  return _createClass(Accordion, [{
    key: "isExpanded",
    value: function isExpanded() {
      return this.getContainer().classList.contains(EXPANDED_CLASS);
    }
  }, {
    key: "toggleIsExpanded",
    value: function toggleIsExpanded(isExpanded) {
      var _this$expander;
      if (isExpanded === this.isExpanded()) {
        return;
      }
      var _this$getContainer = this.getContainer(),
        classList = _this$getContainer.classList;
      var style = this.content.style;
      var currentHeight = this.content.offsetHeight;
      classList.add(ANIMATING_CLASS);
      classList.toggle(EXPANDED_CLASS, isExpanded);
      (_this$expander = this.expander) === null || _this$expander === void 0 || _this$expander.toggleIsExpanded(isExpanded);
      style.height = "".concat(currentHeight, "px");
      // Reading the size also makes the browser use the height above as the start of the transition
      var scrollHeight = this.content.scrollHeight;
      style.height = isExpanded ? "".concat(scrollHeight, "px") : '0px';
      void this.finishAfterTransition();
    }
  }, {
    key: "start",
    value: function start() {
      var _this2 = this;
      this.expander = (0, component_1.ensureStarted)(expander_1.Expander, this.expanderElement);
      this.expander.expandHandler = function (isExpanded) {
        return _this2.toggleIsExpanded(isExpanded);
      };
    }
    /** There may be no transition at all: reduced motion, a hidden element, or a style sheet without one. */
  }, {
    key: "finishAfterTransition",
    value: (function () {
      var _finishAfterTransition = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee() {
        var change, isMotionReduced, transitions, _t;
        return _regenerator().w(function (_context) {
          while (1) switch (_context.p = _context.n) {
            case 0:
              this.changeCount += 1;
              change = this.changeCount;
              isMotionReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
              transitions = isMotionReduced ? [] : this.content.getAnimations();
              _context.p = 1;
              _context.n = 2;
              return Promise.all(transitions.map(function (_ref) {
                var finished = _ref.finished;
                return finished;
              }));
            case 2:
              _context.n = 4;
              break;
            case 3:
              _context.p = 3;
              _t = _context.v;
            case 4:
              if (change === this.changeCount) {
                this.getContainer().classList.remove(ANIMATING_CLASS);
                this.content.style.height = '';
              }
            case 5:
              return _context.a(2);
          }
        }, _callee, this, [[1, 3]]);
      }));
      function finishAfterTransition() {
        return _finishAfterTransition.apply(this, arguments);
      }
      return finishAfterTransition;
    }())
  }]);
}(component_1.Component);
exports.Accordion = Accordion;

/***/ }),

/***/ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/alert.ts":
/*!************************************************************************************************!*\
  !*** ./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/alert.ts ***!
  \************************************************************************************************/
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
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == _typeof(i) ? i : i + ""; }
function _toPrimitive(t, r) { if ("object" != _typeof(t) || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r || "default"); if ("object" != _typeof(i)) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }
function _callSuper(t, o, e) { return o = _getPrototypeOf(o), _possibleConstructorReturn(t, _isNativeReflectConstruct() ? Reflect.construct(o, e || [], _getPrototypeOf(t).constructor) : o.apply(t, e)); }
function _possibleConstructorReturn(t, e) { if (e && ("object" == _typeof(e) || "function" == typeof e)) return e; if (void 0 !== e) throw new TypeError("Derived constructors may only return object or undefined"); return _assertThisInitialized(t); }
function _assertThisInitialized(e) { if (void 0 === e) throw new ReferenceError("this hasn't been initialised - super() hasn't been called"); return e; }
function _isNativeReflectConstruct() { try { var t = !Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function () {})); } catch (t) {} return (_isNativeReflectConstruct = function _isNativeReflectConstruct() { return !!t; })(); }
function _getPrototypeOf(t) { return _getPrototypeOf = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function (t) { return t.__proto__ || Object.getPrototypeOf(t); }, _getPrototypeOf(t); }
function _inherits(t, e) { if ("function" != typeof e && null !== e) throw new TypeError("Super expression must either be null or a function"); t.prototype = Object.create(e && e.prototype, { constructor: { value: t, writable: !0, configurable: !0 } }), Object.defineProperty(t, "prototype", { writable: !1 }), e && _setPrototypeOf(t, e); }
function _setPrototypeOf(t, e) { return _setPrototypeOf = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function (t, e) { return t.__proto__ = e, t; }, _setPrototypeOf(t, e); }
Object.defineProperty(exports, "__esModule", ({
  value: true
}));
exports.Alert = void 0;
var component_1 = __webpack_require__(/*! ../component */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/component.ts");
var Alert = /*#__PURE__*/function (_component_1$Componen) {
  function Alert() {
    _classCallCheck(this, Alert);
    return _callSuper(this, Alert, arguments);
  }
  _inherits(Alert, _component_1$Componen);
  return _createClass(Alert, [{
    key: "dismiss",
    value: /** Removes the alert, unless a listener of "ids:alert:dismiss:before" cancels it. */
    function dismiss() {
      if (!this.send('ids:alert:dismiss:before', {}, true)) {
        return;
      }
      this.getContainer().remove();
      this.send('ids:alert:dismiss:after');
    }
  }, {
    key: "start",
    value: function start() {
      var _this = this;
      var closeButton = this.getContainer().querySelector('.ids-alert__close-btn');
      if (closeButton) {
        this.listen(closeButton, 'click', function (event) {
          event.stopPropagation();
          _this.dismiss();
        });
      }
    }
  }]);
}(component_1.Component);
exports.Alert = Alert;

/***/ }),

/***/ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/alt_radio.ts":
/*!****************************************************************************************************!*\
  !*** ./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/alt_radio.ts ***!
  \****************************************************************************************************/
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
exports.AltRadiosListField = exports.AltRadioInput = void 0;
var component_1 = __webpack_require__(/*! ../component */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/component.ts");
var dom_1 = __webpack_require__(/*! ../helpers/dom */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/helpers/dom.ts");
/** A radio input that is covered by a tile. */
var AltRadioInput = /*#__PURE__*/function (_component_1$Componen) {
  function AltRadioInput(container) {
    var _this;
    var options = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : {};
    _classCallCheck(this, AltRadioInput);
    _this = _callSuper(this, AltRadioInput, [container]);
    _defineProperty(_this, "input", (0, dom_1.queryRequired)(_this.getContainer(), '.ids-alt-radio__source input'));
    _defineProperty(_this, "tile", (0, dom_1.queryRequired)(_this.getContainer(), '.ids-alt-radio__tile'));
    _defineProperty(_this, "options", void 0);
    _this.options = options;
    return _this;
  }
  _inherits(AltRadioInput, _component_1$Componen);
  return _createClass(AltRadioInput, [{
    key: "getInputElement",
    value: function getInputElement() {
      return this.input;
    }
  }, {
    key: "setFocus",
    value: function setFocus(isFocused) {
      if (isFocused) {
        this.input.focus();
      } else {
        this.input.blur();
      }
    }
  }, {
    key: "setError",
    value: function setError(hasError) {
      this.input.classList.toggle('ids-input--error', hasError);
      this.tile.classList.toggle('ids-alt-radio__tile--error', hasError);
    }
  }, {
    key: "toggleChecked",
    value: function toggleChecked() {
      var isChecked = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : !this.input.checked;
      if (isChecked !== this.input.checked && !this.input.matches(':disabled')) {
        this.input.checked = isChecked;
        this.input.dispatchEvent(new Event('change', {
          bubbles: true
        }));
      }
    }
  }, {
    key: "start",
    value: function start() {
      var _this2 = this;
      this.listen(this.tile, 'click', function (event) {
        if (_this2.options.onTileClick) {
          _this2.options.onTileClick(event, _this2);
        } else {
          _this2.toggleChecked(true);
          _this2.setFocus(true);
        }
      });
      this.listen(this.input, 'focus', function () {
        return _this2.tile.classList.add('ids-alt-radio__tile--focused');
      });
      this.listen(this.input, 'blur', function () {
        return _this2.tile.classList.remove('ids-alt-radio__tile--focused');
      });
      // The browser unchecks the other inputs of the same name without an event of their own
      this.listen(document, 'change', function () {
        return _this2.showState();
      });
      this.showState();
    }
  }, {
    key: "showState",
    value: function showState() {
      this.tile.classList.toggle('ids-alt-radio__tile--checked', this.input.checked);
    }
  }]);
}(component_1.Component);
exports.AltRadioInput = AltRadioInput;
/** Sends the id of the input that was chosen. */
var AltRadiosListField = /*#__PURE__*/function (_component_1$Componen2) {
  function AltRadiosListField() {
    _classCallCheck(this, AltRadiosListField);
    return _callSuper(this, AltRadiosListField, arguments);
  }
  _inherits(AltRadiosListField, _component_1$Componen2);
  return _createClass(AltRadiosListField, [{
    key: "start",
    value: function start() {
      var _this3 = this;
      this.getContainer().querySelectorAll('.ids-alt-radio').forEach(function (element) {
        var input = (0, component_1.ensureStarted)(AltRadioInput, element).getInputElement();
        _this3.listen(input, 'change', function () {
          if (input.checked) {
            _this3.getContainer().dispatchEvent(new CustomEvent('ids:alt-radio-list-field:change', {
              bubbles: true,
              detail: input.id
            }));
          }
        });
      });
    }
  }]);
}(component_1.Component);
exports.AltRadiosListField = AltRadiosListField;

/***/ }),

/***/ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/checkbox.ts":
/*!***************************************************************************************************!*\
  !*** ./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/checkbox.ts ***!
  \***************************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {

"use strict";


/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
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
Object.defineProperty(exports, "__esModule", ({
  value: true
}));
exports.CheckboxesListField = exports.CheckboxInput = void 0;
var component_1 = __webpack_require__(/*! ../component */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/component.ts");
var INDETERMINATE_CLASS = 'ids-input--indeterminate';
var CheckboxInput = /*#__PURE__*/function (_component_1$Componen) {
  function CheckboxInput() {
    _classCallCheck(this, CheckboxInput);
    return _callSuper(this, CheckboxInput, arguments);
  }
  _inherits(CheckboxInput, _component_1$Componen);
  return _createClass(CheckboxInput, [{
    key: "setIndeterminate",
    value: function setIndeterminate(isIndeterminate) {
      var input = this.getContainer();
      if (input.indeterminate === isIndeterminate) {
        return;
      }
      this.showIndeterminate(isIndeterminate);
      if (isIndeterminate) {
        input.checked = false;
        input.dispatchEvent(new Event('input', {
          bubbles: true
        }));
        input.dispatchEvent(new Event('change', {
          bubbles: true
        }));
      }
    }
  }, {
    key: "start",
    value: function start() {
      var _this = this;
      var input = this.getContainer();
      // There is no HTML attribute for this state
      this.showIndeterminate(input.classList.contains(INDETERMINATE_CLASS));
      this.listen(input, 'change', function () {
        return _this.showIndeterminate(input.indeterminate);
      });
    }
  }, {
    key: "showIndeterminate",
    value: function showIndeterminate(isIndeterminate) {
      this.getContainer().indeterminate = isIndeterminate;
      this.getContainer().classList.toggle(INDETERMINATE_CLASS, isIndeterminate);
    }
  }]);
}(component_1.Component);
exports.CheckboxInput = CheckboxInput;
/** Sends the values of the checked items each time one of them changes. */
var CheckboxesListField = /*#__PURE__*/function (_component_1$Componen2) {
  function CheckboxesListField() {
    _classCallCheck(this, CheckboxesListField);
    return _callSuper(this, CheckboxesListField, arguments);
  }
  _inherits(CheckboxesListField, _component_1$Componen2);
  return _createClass(CheckboxesListField, [{
    key: "getItemsCheckboxes",
    value: function getItemsCheckboxes() {
      return _toConsumableArray(this.getContainer().querySelectorAll('.ids-choice-inputs-list__items .ids-input--checkbox'));
    }
  }, {
    key: "getValue",
    value: function getValue() {
      return this.getItemsCheckboxes().filter(function (_ref) {
        var checked = _ref.checked;
        return checked;
      }).map(function (_ref2) {
        var value = _ref2.value;
        return value;
      });
    }
  }, {
    key: "start",
    value: function start() {
      var _this2 = this;
      this.getItemsCheckboxes().forEach(function (checkbox) {
        (0, component_1.ensureStarted)(CheckboxInput, checkbox);
        _this2.listen(checkbox, 'change', function () {
          var detail = [_this2.getValue(), checkbox.value, checkbox.checked ? 'check' : 'uncheck'];
          _this2.getContainer().dispatchEvent(new CustomEvent('ids:checkboxes-list-field:change', {
            bubbles: true,
            detail: detail
          }));
        });
      });
    }
  }]);
}(component_1.Component);
exports.CheckboxesListField = CheckboxesListField;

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

/***/ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/dropdown/abstract.dropdown.ts":
/*!*********************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/dropdown/abstract.dropdown.ts ***!
  \*********************************************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {

"use strict";


/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function _toConsumableArray(r) { return _arrayWithoutHoles(r) || _iterableToArray(r) || _unsupportedIterableToArray(r) || _nonIterableSpread(); }
function _nonIterableSpread() { throw new TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _iterableToArray(r) { if ("undefined" != typeof Symbol && null != r[Symbol.iterator] || null != r["@@iterator"]) return Array.from(r); }
function _arrayWithoutHoles(r) { if (Array.isArray(r)) return _arrayLikeToArray(r); }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _classCallCheck(a, n) { if (!(a instanceof n)) throw new TypeError("Cannot call a class as a function"); }
function _defineProperties(e, r) { for (var t = 0; t < r.length; t++) { var o = r[t]; o.enumerable = o.enumerable || !1, o.configurable = !0, "value" in o && (o.writable = !0), Object.defineProperty(e, _toPropertyKey(o.key), o); } }
function _createClass(e, r, t) { return r && _defineProperties(e.prototype, r), t && _defineProperties(e, t), Object.defineProperty(e, "prototype", { writable: !1 }), e; }
function _callSuper(t, o, e) { return o = _getPrototypeOf(o), _possibleConstructorReturn(t, _isNativeReflectConstruct() ? Reflect.construct(o, e || [], _getPrototypeOf(t).constructor) : o.apply(t, e)); }
function _possibleConstructorReturn(t, e) { if (e && ("object" == _typeof(e) || "function" == typeof e)) return e; if (void 0 !== e) throw new TypeError("Derived constructors may only return object or undefined"); return _assertThisInitialized(t); }
function _assertThisInitialized(e) { if (void 0 === e) throw new ReferenceError("this hasn't been initialised - super() hasn't been called"); return e; }
function _isNativeReflectConstruct() { try { var t = !Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function () {})); } catch (t) {} return (_isNativeReflectConstruct = function _isNativeReflectConstruct() { return !!t; })(); }
function _superPropGet(t, o, e, r) { var p = _get(_getPrototypeOf(1 & r ? t.prototype : t), o, e); return 2 & r && "function" == typeof p ? function (t) { return p.apply(e, t); } : p; }
function _get() { return _get = "undefined" != typeof Reflect && Reflect.get ? Reflect.get.bind() : function (e, t, r) { var p = _superPropBase(e, t); if (p) { var n = Object.getOwnPropertyDescriptor(p, t); return n.get ? n.get.call(arguments.length < 3 ? e : r) : n.value; } }, _get.apply(null, arguments); }
function _superPropBase(t, o) { for (; !{}.hasOwnProperty.call(t, o) && null !== (t = _getPrototypeOf(t));); return t; }
function _getPrototypeOf(t) { return _getPrototypeOf = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function (t) { return t.__proto__ || Object.getPrototypeOf(t); }, _getPrototypeOf(t); }
function _inherits(t, e) { if ("function" != typeof e && null !== e) throw new TypeError("Super expression must either be null or a function"); t.prototype = Object.create(e && e.prototype, { constructor: { value: t, writable: !0, configurable: !0 } }), Object.defineProperty(t, "prototype", { writable: !1 }), e && _setPrototypeOf(t, e); }
function _setPrototypeOf(t, e) { return _setPrototypeOf = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function (t, e) { return t.__proto__ = e, t; }, _setPrototypeOf(t, e); }
function _defineProperty(e, r, t) { return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, { value: t, enumerable: !0, configurable: !0, writable: !0 }) : e[r] = t, e; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == _typeof(i) ? i : i + ""; }
function _toPrimitive(t, r) { if ("object" != _typeof(t) || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r || "default"); if ("object" != _typeof(i)) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }
Object.defineProperty(exports, "__esModule", ({
  value: true
}));
exports.AbstractDropdown = void 0;
var component_1 = __webpack_require__(/*! ../../component */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/component.ts");
var dom_1 = __webpack_require__(/*! ../../helpers/dom */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/helpers/dom.ts");
var expander_1 = __webpack_require__(/*! ../expander */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/expander.ts");
var input_text_1 = __webpack_require__(/*! ../input_text */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/input_text.ts");
var panel_position_1 = __webpack_require__(/*! ./panel.position */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/dropdown/panel.position.ts");
var isGroup = function isGroup(entry) {
  return 'items' in entry;
};
var _flatten = function flatten(entries) {
  return entries.flatMap(function (entry) {
    return isGroup(entry) ? _flatten(entry.items) : [entry];
  });
};
/** The select element holds the choice. All other parts only show it. */
var AbstractDropdown = /*#__PURE__*/function (_component_1$Componen) {
  function AbstractDropdown() {
    var _this;
    _classCallCheck(this, AbstractDropdown);
    for (var _len = arguments.length, args = new Array(_len), _key = 0; _key < _len; _key++) {
      args[_key] = arguments[_key];
    }
    _this = _callSuper(this, AbstractDropdown, [].concat(args));
    _defineProperty(_this, "select", (0, dom_1.queryRequired)(_this.getContainer(), '.ids-dropdown__source select'));
    _defineProperty(_this, "widget", (0, dom_1.queryRequired)(_this.getContainer(), '.ids-dropdown__widget, .ids-dropdown__trigger'));
    _defineProperty(_this, "panel", (0, dom_1.queryRequired)(_this.getContainer(), '.ids-dropdown__items-container'));
    _defineProperty(_this, "list", (0, dom_1.queryRequired)(_this.panel, '.ids-dropdown__items'));
    _defineProperty(_this, "noResults", (0, dom_1.queryRequired)(_this.panel, '.ids-dropdown__no-results'));
    _defineProperty(_this, "searchElement", _this.panel.querySelector('.ids-dropdown__search'));
    _defineProperty(_this, "itemTemplate", _this.queryTemplate('item'));
    _defineProperty(_this, "groupTemplate", _this.queryTemplate('group'));
    _defineProperty(_this, "expander", (0, component_1.startOptional)(expander_1.Expander, _this.widget, '.ids-expander'));
    _defineProperty(_this, "searchInput", (0, component_1.startOptional)(input_text_1.InputTextInput, _this.searchElement, '.ids-input-text'));
    /** The panel is as wide as the widget, but not smaller than this number of pixels. */
    _defineProperty(_this, "minPanelWidth", 0);
    _defineProperty(_this, "popper", null);
    return _this;
  }
  _inherits(AbstractDropdown, _component_1$Componen);
  return _createClass(AbstractDropdown, [{
    key: "setItems",
    value: /** Fills the list and the select element. A selection that still exists is kept. */
    function setItems(entries) {
      var _this$select, _this$list;
      var selectedIds = this.getSelectedItems().map(function (_ref) {
        var value = _ref.value;
        return value;
      });
      var _this$list$dataset = this.list.dataset,
        _this$list$dataset$gr = _this$list$dataset.groupIdPrefix,
        groupIdPrefix = _this$list$dataset$gr === void 0 ? '' : _this$list$dataset$gr,
        maxVisibleItems = _this$list$dataset.maxVisibleItems;
      (_this$select = this.select).replaceChildren.apply(_this$select, _toConsumableArray(this.createSourceEntries(entries, selectedIds)));
      if (!selectedIds.length) {
        this.select.selectedIndex = -1;
      }
      (_this$list = this.list).replaceChildren.apply(_this$list, _toConsumableArray(this.createEntries(entries, "".concat(groupIdPrefix, "-group"))));
      this.toggleSearch(_flatten(entries).length > Number(maxVisibleItems));
      this.searchItems('');
      this.showState();
    }
  }, {
    key: "getSelectedItems",
    value: function getSelectedItems() {
      return _toConsumableArray(this.select.options).filter(function (_ref2) {
        var selected = _ref2.selected;
        return selected;
      });
    }
  }, {
    key: "getItemById",
    value: function getItemById(id) {
      var _element$dataset$labe;
      var element = this.findItem(id);
      return element ? {
        id: String(id),
        label: (_element$dataset$labe = element.dataset['label']) !== null && _element$dataset$labe !== void 0 ? _element$dataset$labe : ''
      } : null;
    }
  }, {
    key: "getItemsNodes",
    value: function getItemsNodes() {
      return _toConsumableArray(this.list.querySelectorAll('.ids-dropdown__item'));
    }
  }, {
    key: "getVisibleItemsNodes",
    value: function getVisibleItemsNodes() {
      return this.getItemsNodes().filter(function (_ref3) {
        var hidden = _ref3.hidden;
        return !hidden;
      });
    }
  }, {
    key: "getGroupsNodes",
    value: function getGroupsNodes() {
      return _toConsumableArray(this.list.querySelectorAll('.ids-dropdown__group'));
    }
  }, {
    key: "isSearchVisible",
    value: function isSearchVisible() {
      var _this$searchElement;
      return ((_this$searchElement = this.searchElement) === null || _this$searchElement === void 0 ? void 0 : _this$searchElement.hidden) === false;
    }
    /** Shows only the items whose label contains the text, and the groups that have such items. */
  }, {
    key: "searchItems",
    value: function searchItems(text) {
      var _this$popper;
      var searchedText = text.trim().toLowerCase();
      this.getItemsNodes().forEach(function (item) {
        var _item$dataset$label;
        item.hidden = !((_item$dataset$label = item.dataset['label']) !== null && _item$dataset$label !== void 0 ? _item$dataset$label : '').toLowerCase().includes(searchedText);
      });
      this.getGroupsNodes().forEach(function (group) {
        group.hidden = !group.querySelector('.ids-dropdown__item:not([hidden])');
      });
      this.noResults.hidden = this.getVisibleItemsNodes().length > 0;
      void ((_this$popper = this.popper) === null || _this$popper === void 0 ? void 0 : _this$popper.update());
    }
    /** Opens or closes the list; without a value it does the opposite of the present state. */
  }, {
    key: "toggleItemsContainer",
    value: function toggleItemsContainer() {
      var _this$expander;
      var isOpen = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : !this.isOpen();
      if (isOpen === this.isOpen() || isOpen && this.isDisabled()) {
        return;
      }
      this.panel.hidden = !isOpen;
      this.widget.setAttribute('aria-expanded', String(isOpen));
      this.getContainer().classList.toggle('ids-dropdown--open', isOpen);
      (_this$expander = this.expander) === null || _this$expander === void 0 || _this$expander.toggleIsExpanded(isOpen);
      if (isOpen) {
        this.popper = (0, panel_position_1.attachPanel)(this.widget, this.panel, this.list, this.minPanelWidth);
        this.focusFirst();
      } else {
        var _this$popper2, _this$searchInput;
        (_this$popper2 = this.popper) === null || _this$popper2 === void 0 || _this$popper2.destroy();
        this.popper = null;
        (_this$searchInput = this.searchInput) === null || _this$searchInput === void 0 || _this$searchInput.changeValue('');
      }
    }
  }, {
    key: "start",
    value: function start() {
      var _this2 = this;
      this.listen(this.select, 'change', function () {
        return _this2.showState();
      });
      this.observeAttribute(this.select, 'disabled', function () {
        return _this2.showIsDisabled();
      });
      this.listen(this.widget, 'click', function (event) {
        return _this2.handleWidgetClick(event);
      });
      this.listen(this.widget, 'keydown', function (event) {
        return _this2.handleWidgetKey(event);
      });
      if (this.searchInput) {
        var input = this.searchInput.getInputElement();
        this.listen(input, 'input', function () {
          return _this2.searchItems(input.value);
        });
      }
      this.listen(this.list, 'click', function (event) {
        return _this2.handleItemClick(event);
      });
      this.listen(this.panel, 'keydown', function (event) {
        return _this2.handlePanelKey(event);
      });
      // The search field and the checkboxes of the items are no fields of the form around
      this.listen(this.panel, 'input', function (event) {
        return event.stopPropagation();
      });
      this.listen(this.panel, 'change', function (event) {
        return event.stopPropagation();
      });
      this.listen(document, 'click', function (event) {
        return _this2.closeIfOutside(event.target);
      }, true);
      this.listen(this.getContainer(), 'focusout', function (_ref4) {
        var relatedTarget = _ref4.relatedTarget;
        return _this2.closeIfOutside(relatedTarget);
      });
      this.listen(window, 'blur', function () {
        return _this2.toggleItemsContainer(false);
      });
      this.showState();
    }
  }, {
    key: "stop",
    value: function stop() {
      this.toggleItemsContainer(false);
      _superPropGet(AbstractDropdown, "stop", this, 3)([]);
    }
    /** Is called with new items; the search helps only if not all of them are visible at once. */
  }, {
    key: "toggleSearch",
    value: function toggleSearch(isUseful) {
      var _this$searchElement2;
      (_this$searchElement2 = this.searchElement) === null || _this$searchElement2 === void 0 || _this$searchElement2.toggleAttribute('hidden', !isUseful);
    }
  }, {
    key: "isDisabled",
    value: function isDisabled() {
      return this.select.matches(':disabled') || this.getContainer().classList.contains('ids-dropdown--disabled');
    }
  }, {
    key: "findItem",
    value: function findItem(id) {
      return this.getItemsNodes().find(function (_ref5) {
        var dataset = _ref5.dataset;
        return dataset['id'] === String(id);
      });
    }
    /** Changes the select element without an event. Unknown ids are ignored. */
  }, {
    key: "setSelectedIds",
    value: function setSelectedIds(ids) {
      _toConsumableArray(this.select.options).forEach(function (option) {
        option.selected = ids.includes(option.value);
      });
      this.showState();
    }
  }, {
    key: "sendChange",
    value: function sendChange() {
      this.select.dispatchEvent(new Event('change', {
        bubbles: true
      }));
    }
  }, {
    key: "focusWidget",
    value: function focusWidget() {
      this.widget.focus();
    }
  }, {
    key: "isOpen",
    value: function isOpen() {
      return !this.panel.hidden;
    }
  }, {
    key: "queryTemplate",
    value: function queryTemplate(id) {
      return (0, dom_1.queryRequired)(this.getContainer(), ":scope > .ids-dropdown__template[data-id=\"".concat(id, "\"]"));
    }
  }, {
    key: "showState",
    value: function showState() {
      var selectedIds = this.getSelectedItems().map(function (_ref6) {
        var value = _ref6.value;
        return value;
      });
      var selectedItems = [];
      this.getItemsNodes().forEach(function (element) {
        var _element$querySelecto;
        var _element$dataset = element.dataset,
          _element$dataset$id = _element$dataset.id,
          id = _element$dataset$id === void 0 ? '' : _element$dataset$id,
          _element$dataset$labe2 = _element$dataset.label,
          label = _element$dataset$labe2 === void 0 ? '' : _element$dataset$labe2;
        var isSelected = selectedIds.includes(id);
        var checkbox = element.querySelector('.ids-input--checkbox');
        if (isSelected) {
          selectedItems.push({
            id: id,
            label: label
          });
        }
        if (checkbox) {
          checkbox.checked = isSelected;
        }
        element.classList.toggle('ids-dropdown__item--selected', isSelected);
        element.setAttribute('aria-pressed', String(isSelected));
        (_element$querySelecto = element.querySelector('.ids-dropdown__item-check')) === null || _element$querySelecto === void 0 || _element$querySelecto.toggleAttribute('hidden', !isSelected);
      });
      this.showSelection(selectedItems);
    }
  }, {
    key: "showIsDisabled",
    value: function showIsDisabled() {
      var isDisabled = this.select.matches(':disabled');
      this.getContainer().classList.toggle('ids-dropdown--disabled', isDisabled);
      this.widget.classList.toggle('ids-input--disabled', isDisabled);
      this.widget.setAttribute('aria-disabled', String(isDisabled));
    }
  }, {
    key: "closeIfOutside",
    value: function closeIfOutside(target) {
      if (target instanceof Node && !this.getContainer().contains(target)) {
        this.toggleItemsContainer(false);
      }
    }
  }, {
    key: "getFocusTargets",
    value: function getFocusTargets() {
      var items = this.getVisibleItemsNodes();
      return this.searchInput && this.isSearchVisible() ? [this.searchInput.getInputElement()].concat(_toConsumableArray(items)) : items;
    }
  }, {
    key: "focusFirst",
    value: function focusFirst() {
      var _this$getFocusTargets;
      (_this$getFocusTargets = this.getFocusTargets()[0]) === null || _this$getFocusTargets === void 0 || _this$getFocusTargets.focus({
        preventScroll: true
      });
    }
  }, {
    key: "moveFocus",
    value: function moveFocus(step) {
      var _targets;
      var targets = this.getFocusTargets();
      var index = targets.findIndex(function (target) {
        return target === document.activeElement;
      });
      (_targets = targets[index + step]) === null || _targets === void 0 || _targets.focus();
    }
  }, {
    key: "handleWidgetClick",
    value: function handleWidgetClick(_ref7) {
      var target = _ref7.target;
      if (!(target instanceof Element && target.closest('.ids-chip__delete'))) {
        this.toggleItemsContainer();
      }
    }
  }, {
    key: "handleItemClick",
    value: function handleItemClick(_ref8) {
      var target = _ref8.target;
      var item = target instanceof Element ? target.closest('.ids-dropdown__item') : null;
      if (item) {
        var _item$dataset$id;
        this.chooseItem((_item$dataset$id = item.dataset['id']) !== null && _item$dataset$id !== void 0 ? _item$dataset$id : '');
      }
    }
  }, {
    key: "handleWidgetKey",
    value: function handleWidgetKey(event) {
      // The chips inside have keys of their own
      if (event.target !== this.widget) {
        return;
      }
      if (['Enter', ' ', 'ArrowDown'].includes(event.key)) {
        // Without this a button would also be clicked, and the page would scroll
        event.preventDefault();
        this.toggleItemsContainer(event.key === 'ArrowDown' ? true : undefined);
      } else if (event.key === 'Escape') {
        this.closeByKey(event);
      }
    }
  }, {
    key: "handlePanelKey",
    value: function handlePanelKey(event) {
      var _this$searchInput2;
      var key = event.key,
        target = event.target;
      var item = target instanceof HTMLElement && target.matches('.ids-dropdown__item') ? target : null;
      if (key === 'Escape') {
        this.closeByKey(event);
      } else if (key === 'ArrowDown' || key === 'ArrowUp') {
        event.preventDefault();
        this.moveFocus(key === 'ArrowDown' ? 1 : -1);
      } else if (item && (key === 'Enter' || key === ' ')) {
        var _item$dataset$id2;
        event.preventDefault();
        this.chooseItem((_item$dataset$id2 = item.dataset['id']) !== null && _item$dataset$id2 !== void 0 ? _item$dataset$id2 : '');
      } else if (key === 'Enter' && target === ((_this$searchInput2 = this.searchInput) === null || _this$searchInput2 === void 0 ? void 0 : _this$searchInput2.getInputElement())) {
        // Enter in a text field would submit the form
        event.preventDefault();
      }
    }
  }, {
    key: "closeByKey",
    value: function closeByKey(event) {
      if (this.isOpen()) {
        // A dialog around the dropdown stays open
        event.stopPropagation();
        this.toggleItemsContainer(false);
        this.focusWidget();
      }
    }
    /** An optgroup cannot hold another one, so the items of inner groups go into the outer group. */
  }, {
    key: "createSourceEntries",
    value: function createSourceEntries(entries, selectedIds) {
      var createOption = function createOption(_ref9) {
        var id = _ref9.id,
          label = _ref9.label;
        var isSelected = selectedIds.includes(String(id));
        return new Option(label, String(id), isSelected, isSelected);
      };
      return entries.map(function (entry) {
        if (!isGroup(entry)) {
          return createOption(entry);
        }
        var group = document.createElement('optgroup');
        group.label = entry.label;
        group.append.apply(group, _toConsumableArray(_flatten(entry.items).map(createOption)));
        return group;
      });
    }
  }, {
    key: "createEntries",
    value: function createEntries(entries, labelIdPrefix) {
      var _this3 = this;
      return entries.map(function (entry, index) {
        var _entry$id, _ref0;
        if (!isGroup(entry)) {
          return (0, dom_1.createFromTemplate)(_this3.itemTemplate, {
            id: entry.id,
            label: entry.label
          });
        }
        var group = (0, dom_1.createFromTemplate)(_this3.groupTemplate, {});
        var label = (0, dom_1.queryRequired)(group, '.ids-dropdown__group-label');
        label.id = "".concat(labelIdPrefix, "-").concat(index);
        label.textContent = entry.label;
        group.dataset['groupId'] = String((_entry$id = entry.id) !== null && _entry$id !== void 0 ? _entry$id : '');
        group.setAttribute('aria-labelledby', label.id);
        (_ref0 = (0, dom_1.queryRequired)(group, '.ids-dropdown__group-items')).append.apply(_ref0, _toConsumableArray(_this3.createEntries(entry.items, label.id)));
        return group;
      });
    }
  }]);
}(component_1.Component);
exports.AbstractDropdown = AbstractDropdown;

/***/ }),

/***/ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/dropdown/abstract.multi.dropdown.ts":
/*!***************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/dropdown/abstract.multi.dropdown.ts ***!
  \***************************************************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {

"use strict";


/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function _toConsumableArray(r) { return _arrayWithoutHoles(r) || _iterableToArray(r) || _unsupportedIterableToArray(r) || _nonIterableSpread(); }
function _nonIterableSpread() { throw new TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _iterableToArray(r) { if ("undefined" != typeof Symbol && null != r[Symbol.iterator] || null != r["@@iterator"]) return Array.from(r); }
function _arrayWithoutHoles(r) { if (Array.isArray(r)) return _arrayLikeToArray(r); }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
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
exports.AbstractMultiDropdown = void 0;
var abstract_dropdown_1 = __webpack_require__(/*! ./abstract.dropdown */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/dropdown/abstract.dropdown.ts");
var AbstractMultiDropdown = /*#__PURE__*/function (_abstract_dropdown_1$) {
  function AbstractMultiDropdown() {
    var _this;
    _classCallCheck(this, AbstractMultiDropdown);
    for (var _len = arguments.length, args = new Array(_len), _key = 0; _key < _len; _key++) {
      args[_key] = arguments[_key];
    }
    _this = _callSuper(this, AbstractMultiDropdown, [].concat(args));
    _defineProperty(_this, "canSelectOnlyOne", false);
    return _this;
  }
  _inherits(AbstractMultiDropdown, _abstract_dropdown_1$);
  return _createClass(AbstractMultiDropdown, [{
    key: "setValue",
    value: /** Switches an item on or off without an event. */
    function setValue(id) {
      this.setValues([id]);
    }
    /** Switches each of the items on or off without an event. */
  }, {
    key: "setValues",
    value: function setValues(ids) {
      var selectedIds = this.getSelectedItems().map(function (_ref) {
        var value = _ref.value;
        return value;
      });
      var switchedIds = ids.map(String);
      this.setSelectedIds([].concat(_toConsumableArray(selectedIds.filter(function (id) {
        return !switchedIds.includes(id);
      })), _toConsumableArray(switchedIds.filter(function (id) {
        return !selectedIds.includes(id);
      }))));
    }
  }, {
    key: "clearCurrentSelection",
    value: function clearCurrentSelection() {
      this.setSelectedIds([]);
      this.sendChange();
    }
  }, {
    key: "chooseItem",
    value: function chooseItem(id) {
      this.setValue(id);
      this.sendChange();
    }
  }]);
}(abstract_dropdown_1.AbstractDropdown);
exports.AbstractMultiDropdown = AbstractMultiDropdown;

/***/ }),

/***/ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/dropdown/chip.dropdown.ts":
/*!*****************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/dropdown/chip.dropdown.ts ***!
  \*****************************************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {

"use strict";


/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function _defineProperties(e, r) { for (var t = 0; t < r.length; t++) { var o = r[t]; o.enumerable = o.enumerable || !1, o.configurable = !0, "value" in o && (o.writable = !0), Object.defineProperty(e, _toPropertyKey(o.key), o); } }
function _createClass(e, r, t) { return r && _defineProperties(e.prototype, r), t && _defineProperties(e, t), Object.defineProperty(e, "prototype", { writable: !1 }), e; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == _typeof(i) ? i : i + ""; }
function _toPrimitive(t, r) { if ("object" != _typeof(t) || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r || "default"); if ("object" != _typeof(i)) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }
function _classCallCheck(a, n) { if (!(a instanceof n)) throw new TypeError("Cannot call a class as a function"); }
function _callSuper(t, o, e) { return o = _getPrototypeOf(o), _possibleConstructorReturn(t, _isNativeReflectConstruct() ? Reflect.construct(o, e || [], _getPrototypeOf(t).constructor) : o.apply(t, e)); }
function _possibleConstructorReturn(t, e) { if (e && ("object" == _typeof(e) || "function" == typeof e)) return e; if (void 0 !== e) throw new TypeError("Derived constructors may only return object or undefined"); return _assertThisInitialized(t); }
function _assertThisInitialized(e) { if (void 0 === e) throw new ReferenceError("this hasn't been initialised - super() hasn't been called"); return e; }
function _isNativeReflectConstruct() { try { var t = !Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function () {})); } catch (t) {} return (_isNativeReflectConstruct = function _isNativeReflectConstruct() { return !!t; })(); }
function _getPrototypeOf(t) { return _getPrototypeOf = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function (t) { return t.__proto__ || Object.getPrototypeOf(t); }, _getPrototypeOf(t); }
function _inherits(t, e) { if ("function" != typeof e && null !== e) throw new TypeError("Super expression must either be null or a function"); t.prototype = Object.create(e && e.prototype, { constructor: { value: t, writable: !0, configurable: !0 } }), Object.defineProperty(t, "prototype", { writable: !1 }), e && _setPrototypeOf(t, e); }
function _setPrototypeOf(t, e) { return _setPrototypeOf = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function (t, e) { return t.__proto__ = e, t; }, _setPrototypeOf(t, e); }
Object.defineProperty(exports, "__esModule", ({
  value: true
}));
exports.ChipDropdown = void 0;
var dropdown_single_input_1 = __webpack_require__(/*! ./dropdown.single.input */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/dropdown/dropdown.single.input.ts");
/** Looks different, but works like the single dropdown. */
var ChipDropdown = /*#__PURE__*/function (_dropdown_single_inpu) {
  function ChipDropdown() {
    _classCallCheck(this, ChipDropdown);
    return _callSuper(this, ChipDropdown, arguments);
  }
  _inherits(ChipDropdown, _dropdown_single_inpu);
  return _createClass(ChipDropdown);
}(dropdown_single_input_1.DropdownSingleInput);
exports.ChipDropdown = ChipDropdown;

/***/ }),

/***/ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/dropdown/dropdown.multi.input.ts":
/*!************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/dropdown/dropdown.multi.input.ts ***!
  \************************************************************************************************************************/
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
function _superPropGet(t, o, e, r) { var p = _get(_getPrototypeOf(1 & r ? t.prototype : t), o, e); return 2 & r && "function" == typeof p ? function (t) { return p.apply(e, t); } : p; }
function _get() { return _get = "undefined" != typeof Reflect && Reflect.get ? Reflect.get.bind() : function (e, t, r) { var p = _superPropBase(e, t); if (p) { var n = Object.getOwnPropertyDescriptor(p, t); return n.get ? n.get.call(arguments.length < 3 ? e : r) : n.value; } }, _get.apply(null, arguments); }
function _superPropBase(t, o) { for (; !{}.hasOwnProperty.call(t, o) && null !== (t = _getPrototypeOf(t));); return t; }
function _getPrototypeOf(t) { return _getPrototypeOf = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function (t) { return t.__proto__ || Object.getPrototypeOf(t); }, _getPrototypeOf(t); }
function _inherits(t, e) { if ("function" != typeof e && null !== e) throw new TypeError("Super expression must either be null or a function"); t.prototype = Object.create(e && e.prototype, { constructor: { value: t, writable: !0, configurable: !0 } }), Object.defineProperty(t, "prototype", { writable: !1 }), e && _setPrototypeOf(t, e); }
function _setPrototypeOf(t, e) { return _setPrototypeOf = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function (t, e) { return t.__proto__ = e, t; }, _setPrototypeOf(t, e); }
function _defineProperty(e, r, t) { return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, { value: t, enumerable: !0, configurable: !0, writable: !0 }) : e[r] = t, e; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == _typeof(i) ? i : i + ""; }
function _toPrimitive(t, r) { if ("object" != _typeof(t) || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r || "default"); if ("object" != _typeof(i)) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }
var __importDefault = this && this.__importDefault || function (mod) {
  return mod && mod.__esModule ? mod : {
    "default": mod
  };
};
Object.defineProperty(exports, "__esModule", ({
  value: true
}));
exports.DropdownMultiInput = void 0;
var component_1 = __webpack_require__(/*! ../../component */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/component.ts");
var dom_1 = __webpack_require__(/*! ../../helpers/dom */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/helpers/dom.ts");
var chip_1 = __importDefault(__webpack_require__(/*! ../chip */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/chip.ts"));
var overflow_list_1 = __webpack_require__(/*! ../overflow_list */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/overflow_list.ts");
var abstract_multi_dropdown_1 = __webpack_require__(/*! ./abstract.multi.dropdown */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/dropdown/abstract.multi.dropdown.ts");
var DropdownMultiInput = /*#__PURE__*/function (_abstract_multi_dropd) {
  function DropdownMultiInput() {
    var _this;
    _classCallCheck(this, DropdownMultiInput);
    for (var _len = arguments.length, args = new Array(_len), _key = 0; _key < _len; _key++) {
      args[_key] = arguments[_key];
    }
    _this = _callSuper(this, DropdownMultiInput, [].concat(args));
    _defineProperty(_this, "selection", (0, dom_1.queryRequired)(_this.widget, '.ids-dropdown__selection-info-items'));
    _defineProperty(_this, "placeholder", (0, dom_1.queryRequired)(_this.widget, '.ids-dropdown__placeholder'));
    _defineProperty(_this, "chips", (0, component_1.ensureStarted)(overflow_list_1.OverflowList, (0, dom_1.queryRequired)(_this.selection, '.ids-overflow-list')));
    return _this;
  }
  _inherits(DropdownMultiInput, _abstract_multi_dropd);
  return _createClass(DropdownMultiInput, [{
    key: "start",
    value: function start() {
      var _this2 = this;
      this.chips.onItemsCreated = function (elements) {
        return elements.forEach(function (element) {
          return new chip_1.default(element).init();
        });
      };
      // The event does not bubble, so it is only seen on its way down to the chip
      this.listen(this.selection, 'ids:chip:delete:before', function (event) {
        return _this2.handleChipDelete(event);
      }, true);
      _superPropGet(DropdownMultiInput, "start", this, 3)([]);
    }
  }, {
    key: "showSelection",
    value: function showSelection(items) {
      this.selection.hidden = !items.length;
      this.placeholder.hidden = items.length > 0;
      this.chips.setItems(items.map(function (_ref) {
        var id = _ref.id,
          label = _ref.label;
        return {
          id: id,
          label: label
        };
      }));
    }
  }, {
    key: "handleChipDelete",
    value: function handleChipDelete(event) {
      // The chip vanishes when the new selection is shown
      event.preventDefault();
      if (event.target instanceof HTMLElement && !this.isDisabled()) {
        var _event$target$dataset;
        this.chooseItem((_event$target$dataset = event.target.dataset['id']) !== null && _event$target$dataset !== void 0 ? _event$target$dataset : '');
        this.focusWidget();
      }
    }
  }]);
}(abstract_multi_dropdown_1.AbstractMultiDropdown);
exports.DropdownMultiInput = DropdownMultiInput;

/***/ }),

/***/ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/dropdown/dropdown.single.input.ts":
/*!*************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/dropdown/dropdown.single.input.ts ***!
  \*************************************************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {

"use strict";


/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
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
function _callSuper(t, o, e) { return o = _getPrototypeOf(o), _possibleConstructorReturn(t, _isNativeReflectConstruct() ? Reflect.construct(o, e || [], _getPrototypeOf(t).constructor) : o.apply(t, e)); }
function _possibleConstructorReturn(t, e) { if (e && ("object" == _typeof(e) || "function" == typeof e)) return e; if (void 0 !== e) throw new TypeError("Derived constructors may only return object or undefined"); return _assertThisInitialized(t); }
function _assertThisInitialized(e) { if (void 0 === e) throw new ReferenceError("this hasn't been initialised - super() hasn't been called"); return e; }
function _isNativeReflectConstruct() { try { var t = !Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function () {})); } catch (t) {} return (_isNativeReflectConstruct = function _isNativeReflectConstruct() { return !!t; })(); }
function _superPropGet(t, o, e, r) { var p = _get(_getPrototypeOf(1 & r ? t.prototype : t), o, e); return 2 & r && "function" == typeof p ? function (t) { return p.apply(e, t); } : p; }
function _get() { return _get = "undefined" != typeof Reflect && Reflect.get ? Reflect.get.bind() : function (e, t, r) { var p = _superPropBase(e, t); if (p) { var n = Object.getOwnPropertyDescriptor(p, t); return n.get ? n.get.call(arguments.length < 3 ? e : r) : n.value; } }, _get.apply(null, arguments); }
function _superPropBase(t, o) { for (; !{}.hasOwnProperty.call(t, o) && null !== (t = _getPrototypeOf(t));); return t; }
function _getPrototypeOf(t) { return _getPrototypeOf = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function (t) { return t.__proto__ || Object.getPrototypeOf(t); }, _getPrototypeOf(t); }
function _inherits(t, e) { if ("function" != typeof e && null !== e) throw new TypeError("Super expression must either be null or a function"); t.prototype = Object.create(e && e.prototype, { constructor: { value: t, writable: !0, configurable: !0 } }), Object.defineProperty(t, "prototype", { writable: !1 }), e && _setPrototypeOf(t, e); }
function _setPrototypeOf(t, e) { return _setPrototypeOf = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function (t, e) { return t.__proto__ = e, t; }, _setPrototypeOf(t, e); }
function _defineProperty(e, r, t) { return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, { value: t, enumerable: !0, configurable: !0, writable: !0 }) : e[r] = t, e; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == _typeof(i) ? i : i + ""; }
function _toPrimitive(t, r) { if ("object" != _typeof(t) || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r || "default"); if ("object" != _typeof(i)) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }
Object.defineProperty(exports, "__esModule", ({
  value: true
}));
exports.DropdownSingleInput = void 0;
var dom_1 = __webpack_require__(/*! ../../helpers/dom */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/helpers/dom.ts");
var abstract_dropdown_1 = __webpack_require__(/*! ./abstract.dropdown */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/dropdown/abstract.dropdown.ts");
var DropdownSingleInput = /*#__PURE__*/function (_abstract_dropdown_1$) {
  function DropdownSingleInput() {
    var _this;
    _classCallCheck(this, DropdownSingleInput);
    for (var _len = arguments.length, args = new Array(_len), _key = 0; _key < _len; _key++) {
      args[_key] = arguments[_key];
    }
    _this = _callSuper(this, DropdownSingleInput, [].concat(args));
    _defineProperty(_this, "canSelectOnlyOne", true);
    _defineProperty(_this, "selection", (0, dom_1.queryRequired)(_this.widget, '.ids-dropdown__selection-info-items'));
    _defineProperty(_this, "placeholder", (0, dom_1.queryRequired)(_this.widget, '.ids-dropdown__placeholder'));
    return _this;
  }
  _inherits(DropdownSingleInput, _abstract_dropdown_1$);
  return _createClass(DropdownSingleInput, [{
    key: "setValue",
    value: /** Selects an item without an event. */
    function setValue(id) {
      if (this.findItem(id)) {
        this.setSelectedIds([String(id)]);
      }
    }
  }, {
    key: "selectOption",
    value: function selectOption(id) {
      if (this.findItem(id)) {
        this.setValue(id);
        this.sendChange();
      }
    }
  }, {
    key: "selectFirstOption",
    value: function selectFirstOption() {
      var _this$getItemsNodes$, _this$getItemsNodes$2;
      this.selectOption((_this$getItemsNodes$ = (_this$getItemsNodes$2 = this.getItemsNodes()[0]) === null || _this$getItemsNodes$2 === void 0 ? void 0 : _this$getItemsNodes$2.dataset['id']) !== null && _this$getItemsNodes$ !== void 0 ? _this$getItemsNodes$ : '');
    }
  }, {
    key: "clearCurrentSelection",
    value: function clearCurrentSelection() {
      this.selectFirstOption();
    }
  }, {
    key: "start",
    value: function start() {
      var isAnyItemSelected = this.getItemsNodes().some(function (item) {
        return item.matches('.ids-dropdown__item--selected');
      });
      // A browser selects the first option by itself, but the dropdown shows its placeholder
      if (!isAnyItemSelected && !this.select.querySelector('option[selected]')) {
        this.select.selectedIndex = -1;
      }
      _superPropGet(DropdownSingleInput, "start", this, 3)([]);
    }
  }, {
    key: "chooseItem",
    value: function chooseItem(id) {
      var isNew = this.select.selectedIndex === -1 || this.select.value !== id;
      this.toggleItemsContainer(false);
      this.focusWidget();
      if (isNew) {
        this.selectOption(id);
      }
    }
  }, {
    key: "showSelection",
    value: function showSelection(_ref) {
      var _item$label;
      var _ref2 = _slicedToArray(_ref, 1),
        item = _ref2[0];
      this.selection.textContent = (_item$label = item === null || item === void 0 ? void 0 : item.label) !== null && _item$label !== void 0 ? _item$label : '';
      this.selection.hidden = !item;
      this.placeholder.hidden = !!item;
    }
  }]);
}(abstract_dropdown_1.AbstractDropdown);
exports.DropdownSingleInput = DropdownSingleInput;

/***/ }),

/***/ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/dropdown/filter.dropdown.ts":
/*!*******************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/dropdown/filter.dropdown.ts ***!
  \*******************************************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {

"use strict";


/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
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
function _callSuper(t, o, e) { return o = _getPrototypeOf(o), _possibleConstructorReturn(t, _isNativeReflectConstruct() ? Reflect.construct(o, e || [], _getPrototypeOf(t).constructor) : o.apply(t, e)); }
function _possibleConstructorReturn(t, e) { if (e && ("object" == _typeof(e) || "function" == typeof e)) return e; if (void 0 !== e) throw new TypeError("Derived constructors may only return object or undefined"); return _assertThisInitialized(t); }
function _assertThisInitialized(e) { if (void 0 === e) throw new ReferenceError("this hasn't been initialised - super() hasn't been called"); return e; }
function _isNativeReflectConstruct() { try { var t = !Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function () {})); } catch (t) {} return (_isNativeReflectConstruct = function _isNativeReflectConstruct() { return !!t; })(); }
function _superPropGet(t, o, e, r) { var p = _get(_getPrototypeOf(1 & r ? t.prototype : t), o, e); return 2 & r && "function" == typeof p ? function (t) { return p.apply(e, t); } : p; }
function _get() { return _get = "undefined" != typeof Reflect && Reflect.get ? Reflect.get.bind() : function (e, t, r) { var p = _superPropBase(e, t); if (p) { var n = Object.getOwnPropertyDescriptor(p, t); return n.get ? n.get.call(arguments.length < 3 ? e : r) : n.value; } }, _get.apply(null, arguments); }
function _superPropBase(t, o) { for (; !{}.hasOwnProperty.call(t, o) && null !== (t = _getPrototypeOf(t));); return t; }
function _getPrototypeOf(t) { return _getPrototypeOf = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function (t) { return t.__proto__ || Object.getPrototypeOf(t); }, _getPrototypeOf(t); }
function _inherits(t, e) { if ("function" != typeof e && null !== e) throw new TypeError("Super expression must either be null or a function"); t.prototype = Object.create(e && e.prototype, { constructor: { value: t, writable: !0, configurable: !0 } }), Object.defineProperty(t, "prototype", { writable: !1 }), e && _setPrototypeOf(t, e); }
function _setPrototypeOf(t, e) { return _setPrototypeOf = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function (t, e) { return t.__proto__ = e, t; }, _setPrototypeOf(t, e); }
function _defineProperty(e, r, t) { return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, { value: t, enumerable: !0, configurable: !0, writable: !0 }) : e[r] = t, e; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == _typeof(i) ? i : i + ""; }
function _toPrimitive(t, r) { if ("object" != _typeof(t) || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r || "default"); if ("object" != _typeof(i)) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }
Object.defineProperty(exports, "__esModule", ({
  value: true
}));
exports.FilterDropdown = void 0;
var dom_1 = __webpack_require__(/*! ../../helpers/dom */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/helpers/dom.ts");
var abstract_multi_dropdown_1 = __webpack_require__(/*! ./abstract.multi.dropdown */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/dropdown/abstract.multi.dropdown.ts");
var FilterDropdown = /*#__PURE__*/function (_abstract_multi_dropd) {
  function FilterDropdown() {
    var _this;
    _classCallCheck(this, FilterDropdown);
    for (var _len = arguments.length, args = new Array(_len), _key = 0; _key < _len; _key++) {
      args[_key] = arguments[_key];
    }
    _this = _callSuper(this, FilterDropdown, [].concat(args));
    _defineProperty(_this, "minPanelWidth", 200);
    _defineProperty(_this, "label", _this.widget.querySelector('.ids-dropdown__trigger-label'));
    _defineProperty(_this, "value", (0, dom_1.queryRequired)(_this.widget, '.ids-dropdown__value'));
    _defineProperty(_this, "counter", (0, dom_1.queryRequired)(_this.widget, '.ids-dropdown__counter'));
    _defineProperty(_this, "clearButton", (0, dom_1.queryRequired)(_this.getContainer(), '.ids-dropdown__clear-btn'));
    return _this;
  }
  _inherits(FilterDropdown, _abstract_multi_dropd);
  return _createClass(FilterDropdown, [{
    key: "start",
    value: function start() {
      var _this2 = this;
      this.listen(this.clearButton, 'click', function () {
        _this2.clearCurrentSelection();
        _this2.focusFirst();
      });
      _superPropGet(FilterDropdown, "start", this, 3)([]);
    }
    /** The property "hasSearch" alone decides whether there is a search field. */
  }, {
    key: "toggleSearch",
    value: function toggleSearch() {
      // Nothing to do
    }
  }, {
    key: "showSelection",
    value: function showSelection(items) {
      var _this$getContainer = this.getContainer(),
        classList = _this$getContainer.classList;
      var _items = _slicedToArray(items, 1),
        firstItem = _items[0];
      var isLabelShown = items.length === 1 && classList.contains('ids-dropdown--filter-dashboard');
      var _this$widget$dataset$ = this.widget.dataset.label,
        label = _this$widget$dataset$ === void 0 ? '' : _this$widget$dataset$;
      classList.toggle('ids-dropdown--selected', items.length > 0);
      if (this.label) {
        this.label.textContent = isLabelShown ? "".concat(label, ":") : label;
      }
      this.value.textContent = isLabelShown ? String(firstItem === null || firstItem === void 0 ? void 0 : firstItem.label) : '';
      this.value.hidden = !isLabelShown;
      this.counter.textContent = String(items.length);
      this.counter.hidden = isLabelShown || !items.length;
      this.clearButton.disabled = !items.length;
    }
  }]);
}(abstract_multi_dropdown_1.AbstractMultiDropdown);
exports.FilterDropdown = FilterDropdown;

/***/ }),

/***/ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/dropdown/index.ts":
/*!*********************************************************************************************************!*\
  !*** ./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/dropdown/index.ts ***!
  \*********************************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {

"use strict";


/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
Object.defineProperty(exports, "__esModule", ({
  value: true
}));
exports.FilterDropdown = exports.DropdownSingleInput = exports.DropdownMultiInput = exports.ChipDropdown = void 0;
var chip_dropdown_1 = __webpack_require__(/*! ./chip.dropdown */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/dropdown/chip.dropdown.ts");
Object.defineProperty(exports, "ChipDropdown", ({
  enumerable: true,
  get: function get() {
    return chip_dropdown_1.ChipDropdown;
  }
}));
var dropdown_multi_input_1 = __webpack_require__(/*! ./dropdown.multi.input */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/dropdown/dropdown.multi.input.ts");
Object.defineProperty(exports, "DropdownMultiInput", ({
  enumerable: true,
  get: function get() {
    return dropdown_multi_input_1.DropdownMultiInput;
  }
}));
var dropdown_single_input_1 = __webpack_require__(/*! ./dropdown.single.input */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/dropdown/dropdown.single.input.ts");
Object.defineProperty(exports, "DropdownSingleInput", ({
  enumerable: true,
  get: function get() {
    return dropdown_single_input_1.DropdownSingleInput;
  }
}));
var filter_dropdown_1 = __webpack_require__(/*! ./filter.dropdown */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/dropdown/filter.dropdown.ts");
Object.defineProperty(exports, "FilterDropdown", ({
  enumerable: true,
  get: function get() {
    return filter_dropdown_1.FilterDropdown;
  }
}));

/***/ }),

/***/ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/dropdown/panel.position.ts":
/*!******************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/dropdown/panel.position.ts ***!
  \******************************************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {

"use strict";


/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
Object.defineProperty(exports, "__esModule", ({
  value: true
}));
exports.attachPanel = void 0;
/// <reference path="../../types/popper.d.ts" />
var core_1 = __webpack_require__(/*! @popperjs/core */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/index.js");
var DISTANCE = 4;
var WINDOW_MARGIN = 16;
/** Opens the panel on the side with enough space. If there is none, its list becomes lower and scrolls. */
var createFitModifier = function createFitModifier(list, minWidth) {
  return {
    name: 'fitWindow',
    enabled: true,
    phase: 'beforeRead',
    fn: function fn(_ref) {
      var state = _ref.state;
      var _state$elements = state.elements,
        reference = _state$elements.reference,
        popper = _state$elements.popper;
      var _reference$getBoundin = reference.getBoundingClientRect(),
        top = _reference$getBoundin.top,
        bottom = _reference$getBoundin.bottom,
        left = _reference$getBoundin.left,
        width = _reference$getBoundin.width;
      var scrollTop = list.scrollTop;
      popper.style.setProperty('--ids-dropdown-available-width', "".concat(window.innerWidth - left - WINDOW_MARGIN, "px"));
      popper.style.minWidth = "".concat(Math.max(width, minWidth), "px");
      list.style.maxHeight = '';
      var spaceAbove = top - DISTANCE - WINDOW_MARGIN;
      var spaceBelow = window.innerHeight - bottom - DISTANCE - WINDOW_MARGIN;
      var isAbove = popper.offsetHeight > spaceBelow && spaceAbove > spaceBelow;
      var excess = popper.offsetHeight - (isAbove ? spaceAbove : spaceBelow);
      if (excess > 0) {
        list.style.maxHeight = "".concat(Math.max(list.offsetHeight - excess, 0), "px");
      }
      list.scrollTop = scrollTop;
      state.placement = isAbove ? 'top-start' : 'bottom-start';
      state.rects.popper.width = popper.offsetWidth;
      state.rects.popper.height = popper.offsetHeight;
    }
  };
};
/** Keeps the panel next to the widget until the result is destroyed. */
var attachPanel = function attachPanel(widget, panel, list, minWidth) {
  // Popper cannot work with margins; the distance is set below
  panel.style.margin = '0';
  return (0, core_1.createPopper)(widget, panel, {
    placement: 'bottom-start',
    strategy: 'fixed',
    modifiers: [{
      name: 'flip',
      enabled: false
    }, {
      name: 'offset',
      options: {
        offset: [0, DISTANCE]
      }
    }, createFitModifier(list, minWidth)]
  });
};
exports.attachPanel = attachPanel;

/***/ }),

/***/ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/expander.ts":
/*!***************************************************************************************************!*\
  !*** ./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/expander.ts ***!
  \***************************************************************************************************/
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

/***/ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/helper_text.ts":
/*!******************************************************************************************************!*\
  !*** ./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/helper_text.ts ***!
  \******************************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {

"use strict";


/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function _toConsumableArray(r) { return _arrayWithoutHoles(r) || _iterableToArray(r) || _unsupportedIterableToArray(r) || _nonIterableSpread(); }
function _nonIterableSpread() { throw new TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _iterableToArray(r) { if ("undefined" != typeof Symbol && null != r[Symbol.iterator] || null != r["@@iterator"]) return Array.from(r); }
function _arrayWithoutHoles(r) { if (Array.isArray(r)) return _arrayLikeToArray(r); }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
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
exports.HelperText = void 0;
var component_1 = __webpack_require__(/*! ../component */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/component.ts");
var dom_1 = __webpack_require__(/*! ../helpers/dom */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/helpers/dom.ts");
/** A hint below a field, which can give way to an error message. */
var HelperText = /*#__PURE__*/function (_component_1$Componen) {
  function HelperText() {
    var _this;
    _classCallCheck(this, HelperText);
    for (var _len = arguments.length, args = new Array(_len), _key = 0; _key < _len; _key++) {
      args[_key] = arguments[_key];
    }
    _this = _callSuper(this, HelperText, [].concat(args));
    _defineProperty(_this, "content", (0, dom_1.queryRequired)(_this.getContainer(), '.ids-helper-text__content-wrapper'));
    _defineProperty(_this, "defaultContent", _toConsumableArray(_this.content.childNodes));
    return _this;
  }
  _inherits(HelperText, _component_1$Componen);
  return _createClass(HelperText, [{
    key: "setHasError",
    value: function setHasError(hasError) {
      var container = this.getContainer();
      var type = hasError ? 'error' : 'default';
      var template = container.querySelector("template[data-ids-type=\"".concat(type, "\"]"));
      var icon = container.querySelector('.ids-helper-text__icon');
      container.classList.toggle('ids-helper-text--error', hasError);
      container.classList.toggle('ids-helper-text--default', !hasError);
      if (template && icon) {
        icon.replaceWith((0, dom_1.createFromTemplate)(template, {}));
      }
    }
  }, {
    key: "setMessage",
    value: function setMessage(message) {
      this.content.textContent = message;
    }
    /** Changes the text for the time without an error. */
  }, {
    key: "setDefaultMessage",
    value: function setDefaultMessage(message) {
      this.defaultContent = [message];
    }
  }, {
    key: "changeToDefaultMessage",
    value: function changeToDefaultMessage() {
      var _this$content;
      (_this$content = this.content).replaceChildren.apply(_this$content, _toConsumableArray(this.defaultContent));
    }
  }, {
    key: "start",
    value: function start() {
      // It only changes when it is told to
    }
  }]);
}(component_1.Component);
exports.HelperText = HelperText;

/***/ }),

/***/ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/input_text.ts":
/*!*****************************************************************************************************!*\
  !*** ./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/input_text.ts ***!
  \*****************************************************************************************************/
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
exports.InputTextField = exports.InputTextInput = void 0;
var component_1 = __webpack_require__(/*! ../component */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/component.ts");
var dom_1 = __webpack_require__(/*! ../helpers/dom */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/helpers/dom.ts");
var helper_text_1 = __webpack_require__(/*! ./helper_text */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/helper_text.ts");
var label_1 = __webpack_require__(/*! ./label */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/label.ts");
var InputTextInput = /*#__PURE__*/function (_component_1$Componen) {
  function InputTextInput() {
    var _this;
    _classCallCheck(this, InputTextInput);
    for (var _len = arguments.length, args = new Array(_len), _key = 0; _key < _len; _key++) {
      args[_key] = arguments[_key];
    }
    _this = _callSuper(this, InputTextInput, [].concat(args));
    _defineProperty(_this, "input", (0, dom_1.queryRequired)(_this.getContainer(), '.ids-input-text__source input'));
    _defineProperty(_this, "actions", (0, dom_1.queryRequired)(_this.getContainer(), '.ids-input-text__actions'));
    _defineProperty(_this, "clearButton", _this.actions.querySelector('.ids-clear-btn'));
    _defineProperty(_this, "passwordButton", _this.actions.querySelector('.ids-input-text__password-toggler'));
    return _this;
  }
  _inherits(InputTextInput, _component_1$Componen);
  return _createClass(InputTextInput, [{
    key: "getInputElement",
    value: function getInputElement() {
      return this.input;
    }
  }, {
    key: "getIsRequired",
    value: function getIsRequired() {
      return this.input.required;
    }
  }, {
    key: "changeValue",
    value: function changeValue(value) {
      if (this.input.value !== value) {
        this.input.value = value;
        this.input.dispatchEvent(new Event('input', {
          bubbles: true
        }));
      }
    }
  }, {
    key: "setError",
    value: function setError(hasError) {
      this.input.classList.toggle('ids-input--error', hasError);
      this.input.setAttribute('aria-invalid', String(hasError));
    }
  }, {
    key: "start",
    value: function start() {
      var _this2 = this;
      this.listen(this.input, 'input', function () {
        return _this2.showClearButton();
      });
      this.listen(this.input, 'change', function () {
        return _this2.showClearButton();
      });
      if (this.clearButton) {
        this.listen(this.clearButton, 'click', function () {
          return _this2.clear();
        });
      }
      if (this.passwordButton) {
        this.listen(this.passwordButton, 'click', function () {
          return _this2.togglePassword();
        });
      }
      this.observeSize(this.actions, function () {
        return _this2.reserveSpaceForActions();
      });
      this.showClearButton();
      this.reserveSpaceForActions();
    }
  }, {
    key: "clear",
    value: function clear() {
      var _this$clearButton;
      this.changeValue('');
      this.input.focus();
      if ((_this$clearButton = this.clearButton) !== null && _this$clearButton !== void 0 && _this$clearButton.matches('[data-send-form-after-clearing]')) {
        var _this$input$form;
        (_this$input$form = this.input.form) === null || _this$input$form === void 0 || _this$input$form.requestSubmit();
      }
    }
  }, {
    key: "togglePassword",
    value: function togglePassword() {
      var _this$passwordButton, _this$passwordButton2, _this$passwordButton3;
      var isVisible = this.input.type === 'password';
      this.input.type = isVisible ? 'text' : 'password';
      (_this$passwordButton = this.passwordButton) === null || _this$passwordButton === void 0 || _this$passwordButton.setAttribute('aria-pressed', String(isVisible));
      (_this$passwordButton2 = this.passwordButton) === null || _this$passwordButton2 === void 0 || (_this$passwordButton2 = _this$passwordButton2.querySelector('.ids-input-text__password-icon--show')) === null || _this$passwordButton2 === void 0 || _this$passwordButton2.toggleAttribute('hidden', isVisible);
      (_this$passwordButton3 = this.passwordButton) === null || _this$passwordButton3 === void 0 || (_this$passwordButton3 = _this$passwordButton3.querySelector('.ids-input-text__password-icon--hide')) === null || _this$passwordButton3 === void 0 || _this$passwordButton3.toggleAttribute('hidden', !isVisible);
    }
  }, {
    key: "showClearButton",
    value: function showClearButton() {
      var _this$clearButton2;
      (_this$clearButton2 = this.clearButton) === null || _this$clearButton2 === void 0 || (_this$clearButton2 = _this$clearButton2.closest('.ids-input-text__action')) === null || _this$clearButton2 === void 0 || _this$clearButton2.classList.toggle('ids-input-text__action--hidden', this.input.value === '');
    }
  }, {
    key: "reserveSpaceForActions",
    value: function reserveSpaceForActions() {
      var offsetWidth = this.actions.offsetWidth;
      this.input.style.paddingRight = offsetWidth ? "".concat(offsetWidth, "px") : '';
    }
  }]);
}(component_1.Component);
exports.InputTextInput = InputTextInput;
/** A text input with its label and helper text, which together show whether the value is valid. */
var InputTextField = /*#__PURE__*/function (_component_1$Componen2) {
  function InputTextField() {
    var _this3;
    _classCallCheck(this, InputTextField);
    for (var _len2 = arguments.length, args = new Array(_len2), _key2 = 0; _key2 < _len2; _key2++) {
      args[_key2] = arguments[_key2];
    }
    _this3 = _callSuper(this, InputTextField, [].concat(args));
    _defineProperty(_this3, "input", (0, component_1.ensureStarted)(InputTextInput, (0, dom_1.queryRequired)(_this3.getContainer(), '.ids-input-text')));
    _defineProperty(_this3, "label", (0, component_1.startOptional)(label_1.Label, _this3.getContainer(), '.ids-label'));
    _defineProperty(_this3, "helperText", (0, component_1.startOptional)(helper_text_1.HelperText, _this3.getContainer(), '.ids-helper-text'));
    return _this3;
  }
  _inherits(InputTextField, _component_1$Componen2);
  return _createClass(InputTextField, [{
    key: "getInput",
    value: function getInput() {
      return this.input;
    }
  }, {
    key: "setError",
    value: function setError(_ref) {
      var _this$label, _this$helperText;
      var isValid = _ref.isValid,
        _ref$messages = _ref.messages,
        messages = _ref$messages === void 0 ? [] : _ref$messages;
      this.input.setError(!isValid);
      (_this$label = this.label) === null || _this$label === void 0 || _this$label.setHasError(!isValid);
      (_this$helperText = this.helperText) === null || _this$helperText === void 0 || _this$helperText.setHasError(!isValid);
      if (isValid || !messages.length) {
        var _this$helperText2;
        (_this$helperText2 = this.helperText) === null || _this$helperText2 === void 0 || _this$helperText2.changeToDefaultMessage();
      } else {
        var _this$helperText3;
        (_this$helperText3 = this.helperText) === null || _this$helperText3 === void 0 || _this$helperText3.setMessage(messages.join(' '));
      }
    }
  }, {
    key: "start",
    value: function start() {
      var _this4 = this;
      var input = this.input.getInputElement();
      this.listen(input, 'input', function () {
        if (_this4.input.getIsRequired()) {
          // The browser knows the message in the language of the user
          _this4.setError({
            isValid: input.value !== '',
            messages: [input.validationMessage]
          });
        }
      });
    }
  }]);
}(component_1.Component);
exports.InputTextField = InputTextField;

/***/ }),

/***/ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/label.ts":
/*!************************************************************************************************!*\
  !*** ./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/label.ts ***!
  \************************************************************************************************/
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
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == _typeof(i) ? i : i + ""; }
function _toPrimitive(t, r) { if ("object" != _typeof(t) || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r || "default"); if ("object" != _typeof(i)) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }
function _callSuper(t, o, e) { return o = _getPrototypeOf(o), _possibleConstructorReturn(t, _isNativeReflectConstruct() ? Reflect.construct(o, e || [], _getPrototypeOf(t).constructor) : o.apply(t, e)); }
function _possibleConstructorReturn(t, e) { if (e && ("object" == _typeof(e) || "function" == typeof e)) return e; if (void 0 !== e) throw new TypeError("Derived constructors may only return object or undefined"); return _assertThisInitialized(t); }
function _assertThisInitialized(e) { if (void 0 === e) throw new ReferenceError("this hasn't been initialised - super() hasn't been called"); return e; }
function _isNativeReflectConstruct() { try { var t = !Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function () {})); } catch (t) {} return (_isNativeReflectConstruct = function _isNativeReflectConstruct() { return !!t; })(); }
function _getPrototypeOf(t) { return _getPrototypeOf = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function (t) { return t.__proto__ || Object.getPrototypeOf(t); }, _getPrototypeOf(t); }
function _inherits(t, e) { if ("function" != typeof e && null !== e) throw new TypeError("Super expression must either be null or a function"); t.prototype = Object.create(e && e.prototype, { constructor: { value: t, writable: !0, configurable: !0 } }), Object.defineProperty(t, "prototype", { writable: !1 }), e && _setPrototypeOf(t, e); }
function _setPrototypeOf(t, e) { return _setPrototypeOf = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function (t, e) { return t.__proto__ = e, t; }, _setPrototypeOf(t, e); }
Object.defineProperty(exports, "__esModule", ({
  value: true
}));
exports.Label = void 0;
var component_1 = __webpack_require__(/*! ../component */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/component.ts");
var ERROR_CLASS = 'ids-label--error';
var Label = /*#__PURE__*/function (_component_1$Componen) {
  function Label() {
    _classCallCheck(this, Label);
    return _callSuper(this, Label, arguments);
  }
  _inherits(Label, _component_1$Componen);
  return _createClass(Label, [{
    key: "getHasError",
    value: function getHasError() {
      return this.getContainer().classList.contains(ERROR_CLASS);
    }
  }, {
    key: "setHasError",
    value: function setHasError(hasError) {
      this.getContainer().classList.toggle(ERROR_CLASS, hasError);
    }
  }, {
    key: "start",
    value: function start() {
      // It only changes when it is told to
    }
  }]);
}(component_1.Component);
exports.Label = Label;

/***/ }),

/***/ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/overflow_list.ts":
/*!********************************************************************************************************!*\
  !*** ./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/overflow_list.ts ***!
  \********************************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {

"use strict";


/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function _toConsumableArray(r) { return _arrayWithoutHoles(r) || _iterableToArray(r) || _unsupportedIterableToArray(r) || _nonIterableSpread(); }
function _nonIterableSpread() { throw new TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _iterableToArray(r) { if ("undefined" != typeof Symbol && null != r[Symbol.iterator] || null != r["@@iterator"]) return Array.from(r); }
function _arrayWithoutHoles(r) { if (Array.isArray(r)) return _arrayLikeToArray(r); }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _classCallCheck(a, n) { if (!(a instanceof n)) throw new TypeError("Cannot call a class as a function"); }
function _defineProperties(e, r) { for (var t = 0; t < r.length; t++) { var o = r[t]; o.enumerable = o.enumerable || !1, o.configurable = !0, "value" in o && (o.writable = !0), Object.defineProperty(e, _toPropertyKey(o.key), o); } }
function _createClass(e, r, t) { return r && _defineProperties(e.prototype, r), t && _defineProperties(e, t), Object.defineProperty(e, "prototype", { writable: !1 }), e; }
function _callSuper(t, o, e) { return o = _getPrototypeOf(o), _possibleConstructorReturn(t, _isNativeReflectConstruct() ? Reflect.construct(o, e || [], _getPrototypeOf(t).constructor) : o.apply(t, e)); }
function _possibleConstructorReturn(t, e) { if (e && ("object" == _typeof(e) || "function" == typeof e)) return e; if (void 0 !== e) throw new TypeError("Derived constructors may only return object or undefined"); return _assertThisInitialized(t); }
function _assertThisInitialized(e) { if (void 0 === e) throw new ReferenceError("this hasn't been initialised - super() hasn't been called"); return e; }
function _isNativeReflectConstruct() { try { var t = !Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function () {})); } catch (t) {} return (_isNativeReflectConstruct = function _isNativeReflectConstruct() { return !!t; })(); }
function _superPropGet(t, o, e, r) { var p = _get(_getPrototypeOf(1 & r ? t.prototype : t), o, e); return 2 & r && "function" == typeof p ? function (t) { return p.apply(e, t); } : p; }
function _get() { return _get = "undefined" != typeof Reflect && Reflect.get ? Reflect.get.bind() : function (e, t, r) { var p = _superPropBase(e, t); if (p) { var n = Object.getOwnPropertyDescriptor(p, t); return n.get ? n.get.call(arguments.length < 3 ? e : r) : n.value; } }, _get.apply(null, arguments); }
function _superPropBase(t, o) { for (; !{}.hasOwnProperty.call(t, o) && null !== (t = _getPrototypeOf(t));); return t; }
function _getPrototypeOf(t) { return _getPrototypeOf = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function (t) { return t.__proto__ || Object.getPrototypeOf(t); }, _getPrototypeOf(t); }
function _inherits(t, e) { if ("function" != typeof e && null !== e) throw new TypeError("Super expression must either be null or a function"); t.prototype = Object.create(e && e.prototype, { constructor: { value: t, writable: !0, configurable: !0 } }), Object.defineProperty(t, "prototype", { writable: !1 }), e && _setPrototypeOf(t, e); }
function _setPrototypeOf(t, e) { return _setPrototypeOf = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function (t, e) { return t.__proto__ = e, t; }, _setPrototypeOf(t, e); }
function _defineProperty(e, r, t) { return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, { value: t, enumerable: !0, configurable: !0, writable: !0 }) : e[r] = t, e; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == _typeof(i) ? i : i + ""; }
function _toPrimitive(t, r) { if ("object" != _typeof(t) || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r || "default"); if ("object" != _typeof(i)) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }
Object.defineProperty(exports, "__esModule", ({
  value: true
}));
exports.OverflowList = void 0;
var component_1 = __webpack_require__(/*! ../component */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/component.ts");
var dom_1 = __webpack_require__(/*! ../helpers/dom */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/helpers/dom.ts");
var RESIZE_DELAY = 200;
var SHRINK_CLASS = 'ids-overflow-list__items--shrink-first';
/** Shows as many items as fit in one line, and the number of the others in a "more" element at the end. */
var OverflowList = /*#__PURE__*/function (_component_1$Componen) {
  function OverflowList() {
    var _this;
    _classCallCheck(this, OverflowList);
    for (var _len = arguments.length, args = new Array(_len), _key = 0; _key < _len; _key++) {
      args[_key] = arguments[_key];
    }
    _this = _callSuper(this, OverflowList, [].concat(args));
    /** Is called with the new elements each time the list was filled by setItems(). */
    _defineProperty(_this, "onItemsCreated", null);
    _defineProperty(_this, "itemsElement", (0, dom_1.queryRequired)(_this.getContainer(), '.ids-overflow-list__items'));
    _defineProperty(_this, "itemTemplate", (0, dom_1.queryRequired)(_this.getContainer(), 'template[data-id="item"]'));
    _defineProperty(_this, "moreTemplate", (0, dom_1.queryRequired)(_this.getContainer(), 'template[data-id="item_more"]'));
    _defineProperty(_this, "resizeTimer", void 0);
    return _this;
  }
  _inherits(OverflowList, _component_1$Componen);
  return _createClass(OverflowList, [{
    key: "setItems",
    value: function setItems(items) {
      var _this2 = this,
        _this$itemsElement,
        _this$onItemsCreated;
      var elements = items.map(function (item) {
        return (0, dom_1.createFromTemplate)(_this2.itemTemplate, item);
      });
      (_this$itemsElement = this.itemsElement).replaceChildren.apply(_this$itemsElement, _toConsumableArray(elements).concat([(0, dom_1.createFromTemplate)(this.moreTemplate, {
        hidden_count: 0
      })]));
      (_this$onItemsCreated = this.onItemsCreated) === null || _this$onItemsCreated === void 0 || _this$onItemsCreated.call(this, elements);
      this.rerender();
    }
    /** Fits the items into the present width. */
  }, {
    key: "rerender",
    value: function rerender() {
      this.resetState();
      // Without a width, for example in a closed panel, there is nothing to measure
      if (this.fits() || !this.itemsElement.clientWidth) {
        return;
      }
      var _this$getElements = this.getElements(),
        items = _this$getElements.items;
      for (var visibleCount = items.length - 1; visibleCount > 0; visibleCount -= 1) {
        var _items$visibleCount;
        (_items$visibleCount = items[visibleCount]) === null || _items$visibleCount === void 0 || _items$visibleCount.toggleAttribute('hidden', true);
        this.showMore(items.length - visibleCount);
        if (this.fits()) {
          return;
        }
      }
      this.itemsElement.classList.add(SHRINK_CLASS);
    }
    /** Shows all items, without the "more" element. */
  }, {
    key: "resetState",
    value: function resetState() {
      var _this$getElements2 = this.getElements(),
        items = _this$getElements2.items,
        more = _this$getElements2.more;
      this.itemsElement.classList.remove(SHRINK_CLASS);
      items.forEach(function (item) {
        return item.toggleAttribute('hidden', false);
      });
      more === null || more === void 0 || more.toggleAttribute('hidden', true);
    }
  }, {
    key: "start",
    value: function start() {
      var _this3 = this;
      this.rerender();
      this.observeSize(this.getContainer(), function () {
        window.clearTimeout(_this3.resizeTimer);
        _this3.resizeTimer = window.setTimeout(function () {
          return _this3.rerender();
        }, RESIZE_DELAY);
      });
    }
  }, {
    key: "stop",
    value: function stop() {
      window.clearTimeout(this.resizeTimer);
      _superPropGet(OverflowList, "stop", this, 3)([]);
    }
  }, {
    key: "showMore",
    value: function showMore(hiddenCount) {
      var _this$getElements$mor;
      (_this$getElements$mor = this.getElements().more) === null || _this$getElements$mor === void 0 || _this$getElements$mor.replaceWith((0, dom_1.createFromTemplate)(this.moreTemplate, {
        hidden_count: hiddenCount
      }));
    }
  }, {
    key: "fits",
    value: function fits() {
      return this.itemsElement.scrollWidth <= this.itemsElement.clientWidth;
    }
  }, {
    key: "getElements",
    value: function getElements() {
      var items = _toConsumableArray(this.itemsElement.children);
      return {
        more: items.pop(),
        items: items
      };
    }
  }]);
}(component_1.Component);
exports.OverflowList = OverflowList;

/***/ }),

/***/ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/radio_button.ts":
/*!*******************************************************************************************************!*\
  !*** ./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/radio_button.ts ***!
  \*******************************************************************************************************/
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
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == _typeof(i) ? i : i + ""; }
function _toPrimitive(t, r) { if ("object" != _typeof(t) || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r || "default"); if ("object" != _typeof(i)) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }
function _callSuper(t, o, e) { return o = _getPrototypeOf(o), _possibleConstructorReturn(t, _isNativeReflectConstruct() ? Reflect.construct(o, e || [], _getPrototypeOf(t).constructor) : o.apply(t, e)); }
function _possibleConstructorReturn(t, e) { if (e && ("object" == _typeof(e) || "function" == typeof e)) return e; if (void 0 !== e) throw new TypeError("Derived constructors may only return object or undefined"); return _assertThisInitialized(t); }
function _assertThisInitialized(e) { if (void 0 === e) throw new ReferenceError("this hasn't been initialised - super() hasn't been called"); return e; }
function _isNativeReflectConstruct() { try { var t = !Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function () {})); } catch (t) {} return (_isNativeReflectConstruct = function _isNativeReflectConstruct() { return !!t; })(); }
function _getPrototypeOf(t) { return _getPrototypeOf = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function (t) { return t.__proto__ || Object.getPrototypeOf(t); }, _getPrototypeOf(t); }
function _inherits(t, e) { if ("function" != typeof e && null !== e) throw new TypeError("Super expression must either be null or a function"); t.prototype = Object.create(e && e.prototype, { constructor: { value: t, writable: !0, configurable: !0 } }), Object.defineProperty(t, "prototype", { writable: !1 }), e && _setPrototypeOf(t, e); }
function _setPrototypeOf(t, e) { return _setPrototypeOf = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function (t, e) { return t.__proto__ = e, t; }, _setPrototypeOf(t, e); }
Object.defineProperty(exports, "__esModule", ({
  value: true
}));
exports.RadioButtonsListField = exports.RadioButtonInput = void 0;
var component_1 = __webpack_require__(/*! ../component */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/component.ts");
var RadioButtonInput = /*#__PURE__*/function (_component_1$Componen) {
  function RadioButtonInput() {
    _classCallCheck(this, RadioButtonInput);
    return _callSuper(this, RadioButtonInput, arguments);
  }
  _inherits(RadioButtonInput, _component_1$Componen);
  return _createClass(RadioButtonInput, [{
    key: "start",
    value: function start() {
      // The browser does everything that is needed
    }
  }]);
}(component_1.Component);
exports.RadioButtonInput = RadioButtonInput;
var RadioButtonsListField = /*#__PURE__*/function (_component_1$Componen2) {
  function RadioButtonsListField() {
    _classCallCheck(this, RadioButtonsListField);
    return _callSuper(this, RadioButtonsListField, arguments);
  }
  _inherits(RadioButtonsListField, _component_1$Componen2);
  return _createClass(RadioButtonsListField, [{
    key: "start",
    value: function start() {
      // The radio inputs of one name work together by themselves
    }
  }]);
}(component_1.Component);
exports.RadioButtonsListField = RadioButtonsListField;

/***/ }),

/***/ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/tabs.ts":
/*!***********************************************************************************************!*\
  !*** ./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/tabs.ts ***!
  \***********************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {

"use strict";


/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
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
Object.defineProperty(exports, "__esModule", ({
  value: true
}));
exports.Tabs = void 0;
var component_1 = __webpack_require__(/*! ../component */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/component.ts");
var TAB_SELECTOR = '.ids-tabs__tab';
var SELECTED_CLASS = 'ids-tabs__tab--selected';
var isDisabled = function isDisabled(tab) {
  return tab.matches(':disabled, [aria-disabled="true"], .ids-tabs__tab--disabled');
};
/** Links to another page work as usual; only links to a part of this page act as tabs. */
var leadsToOtherPage = function leadsToOtherPage(tab) {
  return tab.matches('a[href]:not([href^="#"])');
};
var Tabs = /*#__PURE__*/function (_component_1$Componen) {
  function Tabs() {
    _classCallCheck(this, Tabs);
    return _callSuper(this, Tabs, arguments);
  }
  _inherits(Tabs, _component_1$Componen);
  return _createClass(Tabs, [{
    key: "getTabs",
    value: /** Gives the tabs of this element, without those of other tabs inside its panels. */
    function getTabs() {
      var _this = this;
      return _toConsumableArray(this.getContainer().querySelectorAll(TAB_SELECTOR)).filter(function (tab) {
        return _this.isOwn(tab);
      });
    }
  }, {
    key: "getSelectedTab",
    value: function getSelectedTab() {
      var _this$getTabs$find;
      return (_this$getTabs$find = this.getTabs().find(function (tab) {
        return tab.getAttribute('aria-selected') === 'true';
      })) !== null && _this$getTabs$find !== void 0 ? _this$getTabs$find : null;
    }
    /** Returns true if the selection changed. */
  }, {
    key: "selectTab",
    value: function selectTab(tab) {
      var _this2 = this;
      var previousTab = this.getSelectedTab();
      if (tab === previousTab || isDisabled(tab) || !this.getTabs().includes(tab)) {
        return false;
      }
      if (!this.send('ids:tabs:change:before', {
        previousTab: previousTab,
        tab: tab
      }, true)) {
        return false;
      }
      this.getTabs().forEach(function (other) {
        return _this2.showState(other, other === tab);
      });
      this.send('ids:tabs:change:after', {
        previousTab: previousTab,
        tab: tab
      });
      return true;
    }
  }, {
    key: "start",
    value: function start() {
      var _this3 = this;
      this.listen(this.getContainer(), 'click', function (event) {
        return _this3.handleClick(event);
      });
      this.listen(this.getContainer(), 'keydown', function (event) {
        return _this3.handleKey(event);
      });
    }
  }, {
    key: "handleClick",
    value: function handleClick(event) {
      var tab = this.findTab(event);
      if (!tab) {
        return;
      }
      if (isDisabled(tab) || tab.matches('a[href^="#"]')) {
        event.preventDefault();
      }
      if (!leadsToOtherPage(tab)) {
        this.selectTab(tab);
      }
    }
  }, {
    key: "handleKey",
    value: function handleKey(event) {
      var _targets$event$key;
      var tab = this.findTab(event);
      var tabs = this.getTabs().filter(function (other) {
        return !isDisabled(other) && other.getClientRects().length > 0;
      });
      if (!tab || !tabs.length) {
        return;
      }
      var index = tabs.indexOf(tab);
      var targets = {
        ArrowLeft: (index - 1 + tabs.length) % tabs.length,
        ArrowRight: (index + 1) % tabs.length,
        Home: 0,
        End: tabs.length - 1
      };
      var target = tabs[(_targets$event$key = targets[event.key]) !== null && _targets$event$key !== void 0 ? _targets$event$key : -1];
      if (!target) {
        return;
      }
      event.preventDefault();
      target.focus();
      // A click reaches other scripts that show the panels, too
      if (!leadsToOtherPage(target)) {
        target.click();
      }
    }
  }, {
    key: "showState",
    value: function showState(tab, isSelected) {
      var _tab$getAttribute;
      tab.classList.toggle(SELECTED_CLASS, isSelected);
      tab.setAttribute('aria-selected', String(isSelected));
      tab.tabIndex = isSelected ? 0 : -1;
      var panel = document.getElementById((_tab$getAttribute = tab.getAttribute('aria-controls')) !== null && _tab$getAttribute !== void 0 ? _tab$getAttribute : '');
      // Bootstrap shows and hides the panels of its own tabs
      if (panel && !tab.matches('[data-bs-toggle]')) {
        panel.hidden = !isSelected;
        panel.classList.toggle('ids-tabs__panel--selected', isSelected);
      }
    }
  }, {
    key: "findTab",
    value: function findTab(_ref) {
      var target = _ref.target;
      var tab = target instanceof Element ? target.closest(TAB_SELECTOR) : null;
      return tab && this.isOwn(tab) ? tab : null;
    }
  }, {
    key: "isOwn",
    value: function isOwn(tab) {
      return tab.closest('.ids-tabs') === this.getContainer();
    }
  }]);
}(component_1.Component);
exports.Tabs = Tabs;

/***/ }),

/***/ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/toggle_button.ts":
/*!********************************************************************************************************!*\
  !*** ./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/toggle_button.ts ***!
  \********************************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {

"use strict";


/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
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
exports.ToggleButtonField = exports.ToggleButtonInput = void 0;
var component_1 = __webpack_require__(/*! ../component */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/component.ts");
var dom_1 = __webpack_require__(/*! ../helpers/dom */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/helpers/dom.ts");
/** A switch on top of one checkbox, or of two radio inputs of which one stands for "on". */
var ToggleButtonInput = /*#__PURE__*/function (_component_1$Componen) {
  function ToggleButtonInput() {
    var _this;
    _classCallCheck(this, ToggleButtonInput);
    for (var _len = arguments.length, args = new Array(_len), _key = 0; _key < _len; _key++) {
      args[_key] = arguments[_key];
    }
    _this = _callSuper(this, ToggleButtonInput, [].concat(args));
    _defineProperty(_this, "inputs", _toConsumableArray(_this.getContainer().querySelectorAll('.ids-toggle__source input')));
    _defineProperty(_this, "widget", (0, dom_1.queryRequired)(_this.getContainer(), '.ids-toggle__widget'));
    _defineProperty(_this, "label", (0, dom_1.queryRequired)(_this.getContainer(), '.ids-toggle__label'));
    _defineProperty(_this, "onInput", _this.findOnInput());
    return _this;
  }
  _inherits(ToggleButtonInput, _component_1$Componen);
  return _createClass(ToggleButtonInput, [{
    key: "isChecked",
    value: function isChecked() {
      return this.onInput.checked;
    }
  }, {
    key: "toggle",
    value: function toggle() {
      var isChecked = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : !this.isChecked();
      var input = this.onInput.type === 'radio' && !isChecked ? this.findOffInput() : this.onInput;
      if (input.matches(':disabled') || isChecked === this.isChecked()) {
        return;
      }
      input.checked = input.type === 'radio' || isChecked;
      input.dispatchEvent(new Event('change', {
        bubbles: true
      }));
    }
  }, {
    key: "start",
    value: function start() {
      var _this2 = this;
      var container = this.getContainer();
      var toggleByClick = function toggleByClick(event) {
        var _this2$inputs$find;
        event.preventDefault();
        _this2.toggle();
        ((_this2$inputs$find = _this2.inputs.find(function (input) {
          return input.checked;
        })) !== null && _this2$inputs$find !== void 0 ? _this2$inputs$find : _this2.onInput).focus();
      };
      this.listen(this.widget, 'click', toggleByClick);
      this.listen(this.label, 'click', toggleByClick);
      this.inputs.forEach(function (input) {
        _this2.listen(input, 'focus', function () {
          return container.classList.add('ids-toggle--focused');
        });
        _this2.listen(input, 'blur', function () {
          return container.classList.remove('ids-toggle--focused');
        });
        _this2.listen(input, 'change', function () {
          _this2.showState();
          container.dispatchEvent(new CustomEvent('ids:toggle-button-input:change', {
            bubbles: true,
            detail: _this2.isChecked()
          }));
        });
      });
      this.showState();
    }
  }, {
    key: "showState",
    value: function showState() {
      var _this$label$dataset = this.label.dataset,
        _this$label$dataset$i = _this$label$dataset.idsLabelOn,
        idsLabelOn = _this$label$dataset$i === void 0 ? '' : _this$label$dataset$i,
        _this$label$dataset$i2 = _this$label$dataset.idsLabelOff,
        idsLabelOff = _this$label$dataset$i2 === void 0 ? '' : _this$label$dataset$i2;
      this.getContainer().classList.toggle('ids-toggle--checked', this.isChecked());
      this.label.textContent = this.isChecked() ? idsLabelOn : idsLabelOff;
    }
  }, {
    key: "findOnInput",
    value: function findOnInput() {
      var _this$inputs$find;
      var _this$inputs = _slicedToArray(this.inputs, 2),
        first = _this$inputs[0],
        second = _this$inputs[1];
      var isCheckbox = this.inputs.length === 1 && (first === null || first === void 0 ? void 0 : first.type) === 'checkbox';
      var isRadioPair = this.inputs.length === 2 && this.inputs.every(function (_ref) {
        var type = _ref.type;
        return type === 'radio';
      }) && (first === null || first === void 0 ? void 0 : first.name) === (second === null || second === void 0 ? void 0 : second.name);
      if (!first || !isCheckbox && !isRadioPair) {
        throw new Error('A toggle needs one checkbox, or two radio inputs of the same name.');
      }
      return (_this$inputs$find = this.inputs.find(function (_ref2) {
        var type = _ref2.type,
          value = _ref2.value;
        return type === 'radio' && value === '1';
      })) !== null && _this$inputs$find !== void 0 ? _this$inputs$find : first;
    }
  }, {
    key: "findOffInput",
    value: function findOffInput() {
      var _this$inputs$find2,
        _this3 = this;
      return (_this$inputs$find2 = this.inputs.find(function (input) {
        return input !== _this3.onInput;
      })) !== null && _this$inputs$find2 !== void 0 ? _this$inputs$find2 : this.onInput;
    }
  }]);
}(component_1.Component);
exports.ToggleButtonInput = ToggleButtonInput;
var ToggleButtonField = /*#__PURE__*/function (_component_1$Componen2) {
  function ToggleButtonField() {
    var _this4;
    _classCallCheck(this, ToggleButtonField);
    for (var _len2 = arguments.length, args = new Array(_len2), _key2 = 0; _key2 < _len2; _key2++) {
      args[_key2] = arguments[_key2];
    }
    _this4 = _callSuper(this, ToggleButtonField, [].concat(args));
    _defineProperty(_this4, "toggleButton", (0, component_1.ensureStarted)(ToggleButtonInput, (0, dom_1.queryRequired)(_this4.getContainer(), '.ids-toggle')));
    return _this4;
  }
  _inherits(ToggleButtonField, _component_1$Componen2);
  return _createClass(ToggleButtonField, [{
    key: "getToggleButton",
    value: function getToggleButton() {
      return this.toggleButton;
    }
  }, {
    key: "start",
    value: function start() {
      // The toggle does the work
    }
  }]);
}(component_1.Component);
exports.ToggleButtonField = ToggleButtonField;

/***/ }),

/***/ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/helpers/dom.ts":
/*!*******************************************************************************************!*\
  !*** ./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/helpers/dom.ts ***!
  \*******************************************************************************************/
/***/ (function(__unused_webpack_module, exports) {

"use strict";


/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
Object.defineProperty(exports, "__esModule", ({
  value: true
}));
exports.createFromTemplate = exports.queryRequired = exports.escapeHtml = void 0;
var HTML_ENTITIES = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#039;'
};
var escapeHtml = function escapeHtml(text) {
  return text.replace(/[&<>"']/g, function (character) {
    var _HTML_ENTITIES$charac;
    return (_HTML_ENTITIES$charac = HTML_ENTITIES[character]) !== null && _HTML_ENTITIES$charac !== void 0 ? _HTML_ENTITIES$charac : character;
  });
};
exports.escapeHtml = escapeHtml;
var queryRequired = function queryRequired(parent, selector) {
  var element = parent.querySelector(selector);
  if (!element) {
    throw new Error("There is no element \"".concat(selector, "\"."));
  }
  return element;
};
exports.queryRequired = queryRequired;
/** Creates the element of a pattern. Every "{{ name }}" becomes the escaped value of that name. */
var createFromTemplate = function createFromTemplate(template, values) {
  var holder = document.createElement('template');
  holder.innerHTML = template.innerHTML.replace(/\{\{ (\w+) \}\}/g, function (pattern, name) {
    var value = values[name];
    return value === undefined ? pattern : (0, exports.escapeHtml)(String(value));
  });
  var element = holder.content.firstElementChild;
  if (!element) {
    throw new Error('The template has no element.');
  }
  return document.importNode(element, true);
};
exports.createFromTemplate = createFromTemplate;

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

/***/ }),

/***/ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/helpers/page.ts":
/*!********************************************************************************************!*\
  !*** ./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/helpers/page.ts ***!
  \********************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {

"use strict";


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

/***/ }),

/***/ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/init_components.ts":
/*!***********************************************************************************************!*\
  !*** ./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/init_components.ts ***!
  \***********************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {

"use strict";


/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
Object.defineProperty(exports, "__esModule", ({
  value: true
}));
var accordion_1 = __webpack_require__(/*! ./components/accordion */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/accordion.ts");
var alert_1 = __webpack_require__(/*! ./components/alert */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/alert.ts");
var alt_radio_1 = __webpack_require__(/*! ./components/alt_radio */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/alt_radio.ts");
var checkbox_1 = __webpack_require__(/*! ./components/checkbox */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/checkbox.ts");
var dropdown_1 = __webpack_require__(/*! ./components/dropdown */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/dropdown/index.ts");
var input_text_1 = __webpack_require__(/*! ./components/input_text */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/input_text.ts");
var overflow_list_1 = __webpack_require__(/*! ./components/overflow_list */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/overflow_list.ts");
var radio_button_1 = __webpack_require__(/*! ./components/radio_button */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/radio_button.ts");
var tabs_1 = __webpack_require__(/*! ./components/tabs */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/tabs.ts");
var toggle_button_1 = __webpack_require__(/*! ./components/toggle_button */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/toggle_button.ts");
var page_1 = __webpack_require__(/*! ./helpers/page */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/helpers/page.ts");
// A component comes before those it starts itself
var COMPONENTS = [{
  selector: '.ids-accordion',
  componentClass: accordion_1.Accordion
}, {
  selector: '.ids-alert',
  componentClass: alert_1.Alert
}, {
  selector: '.ids-dropdown--single',
  componentClass: dropdown_1.DropdownSingleInput
}, {
  selector: '.ids-dropdown--multi',
  componentClass: dropdown_1.DropdownMultiInput
}, {
  selector: '.ids-dropdown--chip',
  componentClass: dropdown_1.ChipDropdown
}, {
  selector: '.ids-dropdown--filter',
  componentClass: dropdown_1.FilterDropdown
}, {
  selector: '.ids-overflow-list',
  componentClass: overflow_list_1.OverflowList
}, {
  selector: '.ids-tabs',
  componentClass: tabs_1.Tabs
}, {
  selector: '.ids-toggle-field',
  componentClass: toggle_button_1.ToggleButtonField
}, {
  selector: '.ids-toggle',
  componentClass: toggle_button_1.ToggleButtonInput
}, {
  selector: '.ids-input-text-field',
  componentClass: input_text_1.InputTextField
}, {
  selector: '.ids-input-text',
  componentClass: input_text_1.InputTextInput
}, {
  selector: '.ids-checkboxes-list-field',
  componentClass: checkbox_1.CheckboxesListField
}, {
  selector: '.ids-radio-buttons-list-field',
  componentClass: radio_button_1.RadioButtonsListField
}, {
  selector: '.ids-alt-radio-list-field',
  componentClass: alt_radio_1.AltRadiosListField
}, {
  selector: '.ids-alt-radio',
  componentClass: alt_radio_1.AltRadioInput
}, {
  selector: '.ids-input--checkbox:not(.ids-toggle__source *)',
  componentClass: checkbox_1.CheckboxInput
}, {
  selector: '.ids-input--radio:not(.ids-toggle__source *)',
  componentClass: radio_button_1.RadioButtonInput
}];
document.addEventListener('ids:components:added', function (event) {
  var _event$detail$contain, _event$detail;
  var container = (_event$detail$contain = (_event$detail = event.detail) === null || _event$detail === void 0 ? void 0 : _event$detail.container) !== null && _event$detail$contain !== void 0 ? _event$detail$contain : event.target;
  (0, page_1.startComponents)(COMPONENTS, container instanceof Element ? container : document, '[data-ids-twig]');
});
(0, page_1.startPage)(COMPONENTS);

/***/ })

},
/******/ function(__webpack_require__) { // webpackRuntimeModules
/******/ var __webpack_exec__ = function(moduleId) { return __webpack_require__(moduleId); }
/******/ var __webpack_exports__ = (__webpack_exec__("./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/admin.input.text.js"), __webpack_exec__("./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/init_components.ts"));
/******/ }
]);