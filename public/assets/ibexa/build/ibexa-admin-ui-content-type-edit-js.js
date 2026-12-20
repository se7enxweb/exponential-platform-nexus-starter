(self["webpackChunk"] = self["webpackChunk"] || []).push([["ibexa-admin-ui-content-type-edit-js"],{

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

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-core/dist/helpers/escape.js":
/*!**************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-core/dist/helpers/escape.js ***!
  \**************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   escapeHTML: function() { return /* binding */ escapeHTML; },
/* harmony export */   escapeHTMLAttribute: function() { return /* binding */ escapeHTMLAttribute; }
/* harmony export */ });
var escapeHTML = function escapeHTML(string) {
  var stringTempNode = document.createElement('div');
  stringTempNode.appendChild(document.createTextNode(string));
  return stringTempNode.innerHTML;
};
var escapeHTMLAttribute = function escapeHTMLAttribute(value) {
  if (value === null || value === undefined) {
    return '';
  }
  return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;');
};

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-core/dist/validators/BaseValidator.js":
/*!************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-core/dist/validators/BaseValidator.js ***!
  \************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

"use strict";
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

"use strict";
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

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/admin.card.toggle.group.js":
/*!*****************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/admin.card.toggle.group.js ***!
  \*****************************************************************************************************/
/***/ (function() {

(function (global, doc) {
  var togglers = doc.querySelectorAll('.ibexa-card__body-display-toggler');
  var toggleFieldTypeView = function toggleFieldTypeView(event) {
    event.preventDefault();
    event.currentTarget.closest('.ibexa-card--toggle-group').classList.toggle('ibexa-card--collapsed');
  };
  var attachToggleField = function attachToggleField(btn) {
    return btn.addEventListener('click', toggleFieldTypeView);
  };
  togglers.forEach(function (btn) {
    return attachToggleField(btn);
  });
  doc.body.addEventListener('ibexa-initialize-card-toggle-group', function (event) {
    return attachToggleField(event.detail.button);
  });
})(window, window.document);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/admin.contenttype.edit.js":
/*!****************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/admin.contenttype.edit.js ***!
  \****************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _ibexa_design_system_src_bundle_Resources_public_ts_components_dropdown__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @ibexa-design-system/src/bundle/Resources/public/ts/components/dropdown */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/dropdown/index.ts");
/* harmony import */ var _ibexa_design_system_src_bundle_Resources_public_ts_components_dropdown__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_ibexa_design_system_src_bundle_Resources_public_ts_components_dropdown__WEBPACK_IMPORTED_MODULE_0__);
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
function _superPropGet(t, o, e, r) { var p = _get(_getPrototypeOf(1 & r ? t.prototype : t), o, e); return 2 & r && "function" == typeof p ? function (t) { return p.apply(e, t); } : p; }
function _get() { return _get = "undefined" != typeof Reflect && Reflect.get ? Reflect.get.bind() : function (e, t, r) { var p = _superPropBase(e, t); if (p) { var n = Object.getOwnPropertyDescriptor(p, t); return n.get ? n.get.call(arguments.length < 3 ? e : r) : n.value; } }, _get.apply(null, arguments); }
function _superPropBase(t, o) { for (; !{}.hasOwnProperty.call(t, o) && null !== (t = _getPrototypeOf(t));); return t; }
function _getPrototypeOf(t) { return _getPrototypeOf = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function (t) { return t.__proto__ || Object.getPrototypeOf(t); }, _getPrototypeOf(t); }
function _inherits(t, e) { if ("function" != typeof e && null !== e) throw new TypeError("Super expression must either be null or a function"); t.prototype = Object.create(e && e.prototype, { constructor: { value: t, writable: !0, configurable: !0 } }), Object.defineProperty(t, "prototype", { writable: !1 }), e && _setPrototypeOf(t, e); }
function _setPrototypeOf(t, e) { return _setPrototypeOf = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function (t, e) { return t.__proto__ = e, t; }, _setPrototypeOf(t, e); }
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
(function (global, doc, ibexa, Routing, Translator, bootstrap) {
  var SELECTOR_INPUTS_TO_VALIDATE = '.ibexa-input[required]:not([disabled]):not([hidden])';
  var SELETOR_FIELD_INPUTS = '.ids-input-text .ids-input:not([hidden]), .ibexa-input-text-wrapper:not(.ibexa-input-text-wrapper--search) input.ibexa-input:not([hidden]):not(.ibexa-input--date)';
  var MATRIX_COLUMN_ID_PATTERN = /^\w[\w:-]*$/;
  var MATRIX_COLUMN_ID_ERROR_CLASS = 'ibexa-matrix-settings__identifier-error';
  var TIMEOUT_REMOVE_HIGHLIGHT = 3000;
  var sourceContainer = null;
  var currentDraggedItem = null;
  var isEditFormValid = false;
  var editForm = doc.querySelector('.ibexa-content-type-edit-form');
  var inputsToValidate = editForm.querySelectorAll(SELECTOR_INPUTS_TO_VALIDATE);
  var draggableGroups = [];
  var token = doc.querySelector('meta[name="CSRF-Token"]').content;
  var siteaccess = doc.querySelector('meta[name="SiteAccess"]').content;
  var sectionsNode = doc.querySelector('.ibexa-content-type-edit__sections');
  var filterFieldInput = doc.querySelector('.ibexa-available-field-types__sidebar-filter');
  var popupMenuElement = sectionsNode.querySelector('.ibexa-popup-menu');
  var addGroupTriggerBtn = sectionsNode.querySelector('.ibexa-content-type-edit__add-field-definitions-group-btn');
  var fieldDefinitionsGroups = doc.querySelectorAll('.ibexa-collapse--field-definitions-group');
  var noFieldsAddedError = Translator.trans(/* @Desc("You have to add at least one field definition") */'content_type.edit.error.no_added_fields_definition', {}, 'ibexa_content_type');
  var endpoints = {
    add: {
      actionName: 'add_field_definition',
      method: 'POST',
      contentType: 'application/vnd.ibexa.api.ContentTypeFieldDefinitionCreate+json'
    },
    remove: {
      actionName: 'remove_field_definition',
      method: 'DELETE',
      contentType: 'application/vnd.ibexa.api.ContentTypeFieldDefinitionDelete+json'
    },
    reorder: {
      actionName: 'reorder_field_definitions',
      method: 'PUT',
      contentType: 'application/vnd.ibexa.api.ContentTypeFieldDefinitionReorder+json'
    }
  };
  new ibexa.core.PopupMenu({
    popupMenuElement: popupMenuElement,
    triggerElement: addGroupTriggerBtn,
    onItemClick: function onItemClick(event) {
      var relatedCollapseSelector = event.currentTarget.dataset.relatedCollapseSelector;
      doc.querySelector(relatedCollapseSelector).classList.remove('ibexa-collapse--hidden');
      afterChangeGroup();
      toggleAddGroupTriggerBtnState();
    }
  });
  var toggleAddGroupTriggerBtnState = function toggleAddGroupTriggerBtnState() {
    var addGroupBtns = doc.querySelectorAll('.ibexa-content-type-edit__add-field-definitions-group [data-related-collapse-selector]');
    var areAllAddGroupBtnsDisabled = _toConsumableArray(addGroupBtns).every(function (btn) {
      return btn.classList.contains('ibexa-popup-menu__item-content--disabled');
    });
    var isAddGroupTriggerBtnDisabled = addGroupTriggerBtn.dataset.isDisabled == 'true';
    addGroupTriggerBtn.disabled = isAddGroupTriggerBtnDisabled || areAllAddGroupBtnsDisabled;
  };
  var searchField = function searchField(event) {
    var fieldFilterQueryLowerCase = event.currentTarget.value.toLowerCase();
    var fields = doc.querySelectorAll('.ibexa-available-field-types__list .ibexa-available-field-type');
    fields.forEach(function (field) {
      var fieldNameNode = field.querySelector('.ibexa-available-field-type__label');
      var fieldNameLowerCase = fieldNameNode.innerText.toLowerCase();
      var isFieldHidden = !fieldNameLowerCase.includes(fieldFilterQueryLowerCase);
      field.classList.toggle('ibexa-available-field-type--hidden', isFieldHidden);
    });
  };
  var removeDragPlaceholders = function removeDragPlaceholders() {
    var placeholderNodes = doc.querySelectorAll('.ibexa-field-definitions-placeholder');
    placeholderNodes.forEach(function (placeholderNode) {
      return placeholderNode.remove();
    });
  };
  var createFieldDefinitionNode = function createFieldDefinitionNode(fieldNode, _ref) {
    var targetContainer = _ref.targetContainer,
      draggedItemPosition = _ref.draggedItemPosition;
    var targetPlace = '';
    var items = targetContainer.querySelectorAll('.ibexa-collapse');
    if (typeof fieldNode === 'string') {
      var container = doc.createElement('div');
      container.insertAdjacentHTML('beforeend', fieldNode);
      fieldNode = container.querySelector('.ibexa-collapse');
    }
    if (draggedItemPosition === -1) {
      targetPlace = targetContainer.lastChild;
    } else if (draggedItemPosition === 0) {
      targetPlace = targetContainer.firstChild;
    } else {
      targetPlace = _toConsumableArray(items).find(function (item, index) {
        return index === draggedItemPosition;
      });
    }
    fieldNode.classList.add('ibexa-collapse--field-definition-highlighted');
    targetContainer.insertBefore(fieldNode, targetPlace);
    return fieldNode;
  };
  var attachFieldDefinitionNodeEvents = function attachFieldDefinitionNodeEvents(fieldNode, _ref2) {
    var targetContainer = _ref2.targetContainer;
    var initDropdown = function initDropdown(dropdownContainer) {
      var dropdownAlreadyInitialized = !!ibexa.helpers.objectInstances.getInstance(dropdownContainer);
      if (dropdownAlreadyInitialized) {
        return;
      }
      if (dropdownContainer.classList.contains('ids-dropdown--multi')) {
        var _dropdown = new _ibexa_design_system_src_bundle_Resources_public_ts_components_dropdown__WEBPACK_IMPORTED_MODULE_0__.DropdownMultiInput(dropdownContainer);
        _dropdown.init();
        return;
      }
      if (dropdownContainer.classList.contains('ids-dropdown--single')) {
        var _dropdown2 = new _ibexa_design_system_src_bundle_Resources_public_ts_components_dropdown__WEBPACK_IMPORTED_MODULE_0__.DropdownSingleInput(dropdownContainer);
        _dropdown2.init();
        return;
      }
      var dropdown = new ibexa.core.Dropdown({
        container: dropdownContainer
      });
      dropdown.init();
    };
    var fieldGroupInput = fieldNode.querySelector('.ibexa-input--field-group');
    var fieldDefinitionsInputs = fieldNode.querySelectorAll(SELETOR_FIELD_INPUTS);
    var removeFieldBtns = fieldNode.querySelectorAll('.ibexa-collapse__extra-action-button--remove-field-definitions');
    var fieldInputsToValidate = fieldNode.querySelectorAll(SELECTOR_INPUTS_TO_VALIDATE);
    var groupCollapseNode = targetContainer.closest('.ibexa-collapse--field-definitions-group');
    var fieldsGroupId = groupCollapseNode.dataset.fieldsGroupId;
    fieldInputsToValidate.forEach(attachValidateEvents);
    fieldGroupInput.value = fieldsGroupId;
    removeFieldBtns.forEach(function (removeFieldBtn) {
      removeFieldBtn.addEventListener('click', removeField, false);
    });
    if (navigator.userAgent.includes('Firefox')) {
      fieldDefinitionsInputs.forEach(function (fieldDefinitionsInput) {
        fieldDefinitionsInput.addEventListener('mouseenter', mouseEnterInputHandlerForFirefox, false);
        fieldDefinitionsInput.addEventListener('mouseleave', mouseLeaveInputHandlerForFirefox, false);
      });
    }
    var dropdowns = fieldNode.querySelectorAll('.ibexa-dropdown, .ids-dropdown');
    dropdowns.forEach(function (dropdownContainer) {
      initDropdown(dropdownContainer);
    });
    draggableGroups.forEach(function (group) {
      group.reinit();
    });
  };
  var dispatchInsertFieldDefinitionNode = function dispatchInsertFieldDefinitionNode(fieldNode) {
    doc.body.dispatchEvent(new CustomEvent('ibexa-inputs:added'));
    doc.body.dispatchEvent(new CustomEvent('ibexa-drop-field-definition', {
      detail: {
        nodes: [fieldNode]
      }
    }));
    doc.body.dispatchEvent(new CustomEvent('ibexa-autogenerate-identifier:init', {
      detail: {
        fieldNode: fieldNode,
        shouldAutogenerateValue: true
      }
    }));
  };
  var insertFieldDefinitionNode = function insertFieldDefinitionNode(fieldNode, _ref3) {
    var targetContainer = _ref3.targetContainer,
      draggedItemPosition = _ref3.draggedItemPosition;
    var fieldDefinitionNode = createFieldDefinitionNode(fieldNode, {
      targetContainer: targetContainer,
      draggedItemPosition: draggedItemPosition
    });
    removeDragPlaceholders();
    attachFieldDefinitionNodeEvents(fieldDefinitionNode, {
      targetContainer: targetContainer
    });
    dispatchInsertFieldDefinitionNode(fieldDefinitionNode);
    return fieldDefinitionNode;
  };
  var generateRequest = function generateRequest(action, bodyData, languageCode) {
    var _endpoints$action = endpoints[action],
      actionName = _endpoints$action.actionName,
      method = _endpoints$action.method,
      contentType = _endpoints$action.contentType;
    var _sectionsNode$dataset = sectionsNode.dataset,
      contentTypeGroupId = _sectionsNode$dataset.contentTypeGroupId,
      contentTypeId = _sectionsNode$dataset.contentTypeId;
    var endpointURL = "/api/ibexa/v2/contenttypegroup/".concat(contentTypeGroupId, "/contenttype/").concat(contentTypeId, "/").concat(actionName);
    if (languageCode) {
      endpointURL += "/".concat(languageCode);
    }
    return new Request(endpointURL, {
      method: method,
      mode: 'same-origin',
      credentials: 'same-origin',
      headers: {
        Accept: 'application/html',
        'Content-Type': contentType,
        'X-Siteaccess': siteaccess,
        'X-CSRF-Token': token
      },
      body: JSON.stringify(bodyData)
    });
  };
  var afterChangeGroup = function afterChangeGroup() {
    var groups = doc.querySelectorAll('.ibexa-collapse--field-definitions-group');
    var itemsAction = doc.querySelectorAll('.ibexa-content-type-edit__add-field-definitions-group .ibexa-popup-menu__item-content');
    groups.forEach(function (group) {
      var groupFieldsDefinitionCount = group.querySelectorAll('.ibexa-collapse--field-definition').length;
      var emptyGroupPlaceholder = group.querySelector('.ibexa-field-definitions-empty-group');
      var removeBtn = group.querySelector('.ibexa-collapse__extra-action-button--remove-field-definitions-group');
      emptyGroupPlaceholder.classList.toggle('ibexa-field-definitions-empty-group--hidden', groupFieldsDefinitionCount !== 0);
      removeBtn.disabled = groupFieldsDefinitionCount > 0;
    });
    itemsAction.forEach(function (itemAction) {
      var relatedCollapseSelector = itemAction.dataset.relatedCollapseSelector;
      var isGroupHidden = doc.querySelector(relatedCollapseSelector).classList.contains('ibexa-collapse--hidden');
      itemAction.classList.toggle('ibexa-popup-menu__item-content--disabled', !isGroupHidden);
    });
    doc.querySelectorAll('.ibexa-collapse--field-definition').forEach(function (fieldDefinition, index) {
      var positionInput = fieldDefinition.querySelector('.ibexa-input--position');
      if (positionInput) {
        fieldDefinition.querySelector('.ibexa-input--position').value = index;
      }
    });
  };
  var addField = function addField(_ref4) {
    var targetContainer = _ref4.targetContainer,
      draggedItemPosition = _ref4.draggedItemPosition,
      fieldRendered = _ref4.fieldRendered;
    if (!sourceContainer.classList.contains('ibexa-available-field-types__list')) {
      var insertedField = insertFieldDefinitionNode(currentDraggedItem, {
        targetContainer: targetContainer,
        draggedItemPosition: draggedItemPosition
      });
      insertedField.classList.add('ibexa-collapse--field-definition-loading');
      afterChangeGroup();
      global.setTimeout(function () {
        insertedField.classList.remove('ibexa-collapse--field-definition-loading');
        removeHighlight(insertedField);
      }, TIMEOUT_REMOVE_HIGHLIGHT);
      return;
    }
    var languageCode = sectionsNode.dataset.languageCode;
    var itemIdentifier = currentDraggedItem.dataset.itemIdentifier;
    var fieldsGroupId = targetContainer.closest('.ibexa-collapse--field-definitions-group').dataset.fieldsGroupId;
    var loadingField = createFieldDefinitionNode(fieldRendered, {
      targetContainer: targetContainer,
      draggedItemPosition: draggedItemPosition
    });
    var addedField = loadingField;
    var bodyData = {
      FieldDefinitionCreate: {
        fieldTypeIdentifier: itemIdentifier,
        fieldGroupIdentifier: fieldsGroupId
      }
    };
    if (draggedItemPosition !== -1) {
      bodyData.FieldDefinitionCreate.position = draggedItemPosition;
    }
    global.setTimeout(function () {
      removeHighlight(addedField);
    }, TIMEOUT_REMOVE_HIGHLIGHT);
    fetch(generateRequest('add', bodyData, languageCode)).then(ibexa.helpers.request.getTextFromResponse).then(function (response) {
      var shouldRemoveHighlight = loadingField.classList.contains('ibexa-collapse--field-definition-highlight-marked-to-remove');
      var insertedField = insertFieldDefinitionNode(response, {
        targetContainer: targetContainer,
        draggedItemPosition: draggedItemPosition
      });
      addedField = insertedField;
      if (shouldRemoveHighlight) {
        insertedField.classList.remove('ibexa-collapse--field-definition-highlighted');
      }
      loadingField === null || loadingField === void 0 || loadingField.remove();
      afterChangeGroup();
    }).catch(ibexa.helpers.notification.showErrorNotification);
  };
  var reorderFields = function reorderFields(_ref5) {
    var targetContainer = _ref5.targetContainer,
      draggedItemPosition = _ref5.draggedItemPosition;
    var reorderedField = createFieldDefinitionNode(currentDraggedItem, {
      targetContainer: targetContainer,
      draggedItemPosition: draggedItemPosition
    });
    removeDragPlaceholders();
    reorderedField.classList.add('ibexa-collapse--field-definition-highlighted');
    reorderedField.classList.add('ibexa-collapse--field-definition-loading');
    var fieldsOrder = _toConsumableArray(doc.querySelectorAll('.ibexa-collapse--field-definition')).map(function (fieldDefinition) {
      return fieldDefinition.dataset.fieldDefinitionIdentifier;
    });
    var bodyData = {
      FieldDefinitionReorder: {
        fieldDefinitionIdentifiers: fieldsOrder
      }
    };
    var request = generateRequest('reorder', bodyData);
    global.setTimeout(function () {
      removeHighlight(reorderedField);
    }, TIMEOUT_REMOVE_HIGHLIGHT);
    fetch(request).then(ibexa.helpers.request.getTextFromResponse).then(function () {
      reorderedField.classList.remove('ibexa-collapse--field-definition-loading');
      afterChangeGroup();
    }).catch(ibexa.helpers.notification.showErrorNotification);
  };
  var removeFieldsGroup = function removeFieldsGroup(event) {
    if (event.currentTarget.hasAttribute('disabled')) {
      return;
    }
    var collapseNode = event.currentTarget.closest('.ibexa-collapse');
    var fieldsToDelete = _toConsumableArray(collapseNode.querySelectorAll('.ibexa-collapse--field-definition')).map(function (fieldDefinition) {
      return fieldDefinition.dataset.fieldDefinitionIdentifier;
    });
    var bodyData = {
      FieldDefinitionDelete: {
        fieldDefinitionIdentifiers: fieldsToDelete
      }
    };
    fetch(generateRequest('remove', bodyData)).then(ibexa.helpers.request.getTextFromResponse).then(function () {
      collapseNode.classList.add('ibexa-collapse--hidden');
      collapseNode.querySelectorAll('.ibexa-collapse--field-definition').forEach(function (fieldDefinition) {
        fieldDefinition.remove();
      });
      afterChangeGroup();
      toggleAddGroupTriggerBtnState();
    }).catch(ibexa.helpers.notification.showErrorNotification);
  };
  var removeField = function removeField(event) {
    var collapseNode = event.currentTarget.closest('.ibexa-collapse');
    var itemToDeleteIdentifiers = collapseNode.dataset.fieldDefinitionIdentifier;
    var bodyData = {
      FieldDefinitionDelete: {
        fieldDefinitionIdentifiers: [itemToDeleteIdentifiers]
      }
    };
    collapseNode.classList.add('ibexa-collapse--field-definition-removing');
    bootstrap.Collapse.getOrCreateInstance(collapseNode.querySelector('.ibexa-collapse__body'), {
      toggle: false
    }).hide();
    event.currentTarget.blur();
    fetch(generateRequest('remove', bodyData)).then(ibexa.helpers.request.getTextFromResponse).then(function () {
      collapseNode.classList.add('ibexa-collapse--field-definition-remove-animation');
      collapseNode.addEventListener('animationend', function () {
        collapseNode.remove();
        afterChangeGroup();
      });
    }).catch(function (error) {
      collapseNode.classList.remove('ibexa-collapse--field-definition-removing');
      ibexa.helpers.notification.showErrorNotification(error);
    });
  };
  var toggleDraggableForFirefox = function toggleDraggableForFirefox(input, isMouseEnterEvent) {
    var fieldDefinitionNode = input.closest('.ibexa-collapse--field-definition');
    var collapseBodyNode = fieldDefinitionNode.querySelector('.ibexa-collapse__body');
    fieldDefinitionNode.setAttribute('draggable', !isMouseEnterEvent);
    collapseBodyNode.setAttribute('draggable', !isMouseEnterEvent);
  };
  var mouseEnterInputHandlerForFirefox = function mouseEnterInputHandlerForFirefox(_ref6) {
    var currentTarget = _ref6.currentTarget,
      type = _ref6.type;
    toggleDraggableForFirefox(currentTarget, type === 'mouseenter');
  };
  var mouseLeaveInputHandlerForFirefox = function mouseLeaveInputHandlerForFirefox(_ref7) {
    var currentTarget = _ref7.currentTarget,
      type = _ref7.type;
    toggleDraggableForFirefox(currentTarget, type === 'mouseenter');
  };
  var getMatrixColumnIdFormatError = function getMatrixColumnIdFormatError() {
    return Translator.trans(/*@Desc("An identifier must start with an alphanumeric or underscore character and can contain hyphens and colons.")*/'ibexa.matrix.column.identifier.format', {}, 'validators');
  };
  var validateInput = function validateInput(input) {
    var isInputEmpty = !input.value;
    var isMatrixColumnId = input.classList.contains('ibexa-input--matrix-column-identifier');
    var isMatrixColumnIdInvalid = !isInputEmpty && isMatrixColumnId && !MATRIX_COLUMN_ID_PATTERN.test(input.value);
    var field = input.closest('.form-group');
    var labelNode = field === null || field === void 0 ? void 0 : field.querySelector('.ids-label');
    var errorNode = field === null || field === void 0 ? void 0 : field.querySelector('.ibexa-form-error');
    var isInvalid = isInputEmpty || isMatrixColumnIdInvalid;
    input.classList.toggle('is-invalid', isInvalid);
    if (errorNode && labelNode) {
      errorNode.innerHTML = '';
      if (isInvalid) {
        var fieldName = labelNode.innerHTML;
        var errorMessage = isInputEmpty ? ibexa.errors.emptyField.replace('{fieldName}', fieldName) : getMatrixColumnIdFormatError();
        var formattedError = ibexa.helpers.formValidation.formatErrorLine(errorMessage);
        errorNode.append(formattedError);
      }
    }
    isEditFormValid = isEditFormValid && !isInvalid;
  };
  var validateMatrixColumns = function validateMatrixColumns(columnSettingsNode) {
    var columns = columnSettingsNode.querySelectorAll('.ibexa-matrix-settings__column');
    var requiredInputs = columnSettingsNode.querySelectorAll('.ibexa-input[required]');
    var idInputs = columnSettingsNode.querySelectorAll('.ibexa-input--matrix-column-identifier');
    var hasAddedColumns = columns.length > 0;
    var hasInvalidId = _toConsumableArray(idInputs).some(function (input) {
      return input.value && !MATRIX_COLUMN_ID_PATTERN.test(input.value);
    });
    var hasEmptyRequiredInputs = _toConsumableArray(requiredInputs).some(function (input) {
      return !input.value;
    });
    var errorNode = columnSettingsNode.querySelector('.ibexa-form-error');
    var quantityErrorNode = errorNode.querySelector(".ibexa-form-error__row:not(.".concat(MATRIX_COLUMN_ID_ERROR_CLASS, ")"));
    var idErrorNode = errorNode.querySelector(".".concat(MATRIX_COLUMN_ID_ERROR_CLASS));
    var isValid = hasAddedColumns && !hasEmptyRequiredInputs && !hasInvalidId;
    idErrorNode === null || idErrorNode === void 0 || idErrorNode.remove();
    if (hasInvalidId) {
      var formattedError = ibexa.helpers.formValidation.formatErrorLine(getMatrixColumnIdFormatError());
      formattedError.classList.add(MATRIX_COLUMN_ID_ERROR_CLASS);
      quantityErrorNode === null || quantityErrorNode === void 0 || quantityErrorNode.setAttribute('hidden', true);
      errorNode.append(formattedError);
    } else {
      quantityErrorNode === null || quantityErrorNode === void 0 || quantityErrorNode.removeAttribute('hidden');
    }
    errorNode.toggleAttribute('hidden', hasAddedColumns && !hasInvalidId);
    return isValid;
  };
  var validateForm = function validateForm() {
    var fieldDefinitionsStatuses = {};
    var matrixColumnsSettingsNodes = doc.querySelectorAll('.ibexa-matrix-settings__columns');
    isEditFormValid = true;
    inputsToValidate = editForm.querySelectorAll(SELECTOR_INPUTS_TO_VALIDATE);
    inputsToValidate.forEach(function (input) {
      var fieldDefinition = input.closest('.ibexa-collapse--field-definition');
      if (fieldDefinition) {
        var _fieldDefinitionsStat;
        var fieldDefinitionIdentifier = fieldDefinition.dataset.fieldDefinitionIdentifier;
        var isInputEmpty = !input.value;
        (_fieldDefinitionsStat = fieldDefinitionsStatuses[fieldDefinitionIdentifier]) !== null && _fieldDefinitionsStat !== void 0 ? _fieldDefinitionsStat : fieldDefinitionsStatuses[fieldDefinitionIdentifier] = [];
        fieldDefinitionsStatuses[fieldDefinitionIdentifier].push(isInputEmpty);
      }
      validateInput(input);
    });
    matrixColumnsSettingsNodes.forEach(function (columnSettingsNode) {
      var _fieldDefinitionsStat2;
      var fieldDefinition = columnSettingsNode.closest('.ibexa-collapse--field-definition');
      var fieldDefinitionIdentifier = fieldDefinition.dataset.fieldDefinitionIdentifier;
      var hasError = !validateMatrixColumns(columnSettingsNode);
      (_fieldDefinitionsStat2 = fieldDefinitionsStatuses[fieldDefinitionIdentifier]) !== null && _fieldDefinitionsStat2 !== void 0 ? _fieldDefinitionsStat2 : fieldDefinitionsStatuses[fieldDefinitionIdentifier] = [];
      fieldDefinitionsStatuses[fieldDefinitionIdentifier].push(hasError);
      isEditFormValid = isEditFormValid && !hasError;
    });
    Object.entries(fieldDefinitionsStatuses).forEach(function (_ref8) {
      var _ref9 = _slicedToArray(_ref8, 2),
        fieldDefinitionIdentifier = _ref9[0],
        inputsStatus = _ref9[1];
      var isFieldDefinitionValid = inputsStatus.every(function (hasError) {
        return !hasError;
      });
      var fieldDefinitionNode = doc.querySelector("[data-field-definition-identifier=\"".concat(fieldDefinitionIdentifier, "\"]"));
      fieldDefinitionNode.classList.toggle('is-invalid', !isFieldDefinitionValid);
    });
  };
  var attachValidateEvents = function attachValidateEvents(input) {
    input.addEventListener('change', validateForm, false);
    input.addEventListener('blur', validateForm, false);
    input.addEventListener('input', validateForm, false);
  };
  var scrollToInvalidInput = function scrollToInvalidInput() {
    var firstInvalidInput = editForm.querySelector('.ibexa-input.is-invalid');
    var firstInvalidFieldDefinition = editForm.querySelector('.ibexa-collapse--field-definition.is-invalid');
    var scrollToNode = firstInvalidFieldDefinition !== null && firstInvalidFieldDefinition !== void 0 ? firstInvalidFieldDefinition : firstInvalidInput;
    scrollToNode.scrollIntoView({
      behavior: 'smooth'
    });
  };
  var setActiveGroup = function setActiveGroup(group) {
    var currentActiveGroup = doc.querySelector('.ibexa-collapse--field-definitions-group.ibexa-collapse--active-field-definitions-group');
    currentActiveGroup === null || currentActiveGroup === void 0 || currentActiveGroup.classList.remove('ibexa-collapse--active-field-definitions-group');
    group.classList.add('ibexa-collapse--active-field-definitions-group');
  };
  var removeHighlight = function removeHighlight(field) {
    var fieldIsStillLoading = field.classList.contains('ibexa-collapse--field-definition-loading');
    if (fieldIsStillLoading) {
      field.classList.add('ibexa-collapse--field-definition-highlight-marked-to-remove');
    } else {
      field.classList.remove('ibexa-collapse--field-definition-highlighted');
    }
  };
  var FieldDefinitionDraggable = /*#__PURE__*/function (_ibexa$core$Draggable) {
    function FieldDefinitionDraggable(config) {
      var _this;
      _classCallCheck(this, FieldDefinitionDraggable);
      _this = _callSuper(this, FieldDefinitionDraggable, [config]);
      _this.emptyContainer = _this.itemsContainer.querySelector('.ibexa-field-definitions-empty-group');
      _this.getPlaceholderNode = _this.getPlaceholderNode.bind(_this);
      _this.getPlaceholderPositionTop = _this.getPlaceholderPositionTop.bind(_this);
      return _this;
    }
    _inherits(FieldDefinitionDraggable, _ibexa$core$Draggable);
    return _createClass(FieldDefinitionDraggable, [{
      key: "onDrop",
      value: function onDrop(event) {
        var targetContainer = event.currentTarget;
        var dragContainerItems = targetContainer.querySelectorAll('.ibexa-collapse--field-definition, .ibexa-field-definitions-placeholder');
        var targetContainerGroup = targetContainer.closest('.ibexa-collapse--field-definitions-group');
        var targetContainerList = targetContainerGroup.closest('.ibexa-content-type-edit__field-definitions-group-list');
        var fieldTemplate = targetContainerList.dataset.template;
        var fieldRendered = fieldTemplate.replace('{{ type }}', currentDraggedItem.dataset.itemIdentifier);
        var draggedItemPosition = _toConsumableArray(dragContainerItems).findIndex(function (item, index, array) {
          return item.classList.contains('ibexa-field-definitions-placeholder') && index < array.length - 1;
        });
        if (draggedItemPosition === -1) {
          draggedItemPosition = targetContainer.querySelectorAll('.ibexa-collapse--field-definition').length;
        }
        if (sourceContainer.isEqualNode(targetContainer)) {
          reorderFields({
            targetContainer: targetContainer,
            draggedItemPosition: draggedItemPosition
          });
        } else {
          addField({
            targetContainer: targetContainer,
            draggedItemPosition: draggedItemPosition,
            fieldRendered: fieldRendered
          });
        }
        setActiveGroup(targetContainerGroup);
        removeDragPlaceholders();
      }
    }, {
      key: "getPlaceholderNode",
      value: function getPlaceholderNode(event) {
        var draggableItem = _superPropGet(FieldDefinitionDraggable, "getPlaceholderNode", this, 3)([event]);
        if (draggableItem) {
          return draggableItem;
        }
        if (this.emptyContainer.contains(event.target)) {
          return this.emptyContainer;
        }
        return null;
      }
    }, {
      key: "onDragStart",
      value: function onDragStart(event) {
        _superPropGet(FieldDefinitionDraggable, "onDragStart", this, 3)([event]);
        currentDraggedItem = event.currentTarget;
        sourceContainer = currentDraggedItem.parentNode;
      }
    }, {
      key: "onDragOver",
      value: function onDragOver(event) {
        var isDragSuccessful = _superPropGet(FieldDefinitionDraggable, "onDragOver", this, 3)([event]);
        if (!isDragSuccessful) {
          return false;
        }
        var item = this.getPlaceholderNode(event);
        if (item.isSameNode(this.emptyContainer)) {
          this.emptyContainer.classList.toggle('ibexa-field-definitions-empty-group--hidden');
        }
        return true;
      }
    }, {
      key: "onDragEnd",
      value: function onDragEnd() {
        currentDraggedItem.style.removeProperty('display');
      }
    }, {
      key: "init",
      value: function init() {
        var _this2 = this;
        _superPropGet(FieldDefinitionDraggable, "init", this, 3)([]);
        doc.body.addEventListener('dragover', function (event) {
          if (!_this2.itemsContainer.contains(event.target)) {
            var groupFieldsDefinitionCount = _this2.itemsContainer.querySelectorAll('.ibexa-collapse--field-definition').length;
            _this2.emptyContainer.classList.toggle('ibexa-field-definitions-empty-group--hidden', groupFieldsDefinitionCount !== 0);
          } else {
            event.preventDefault();
          }
        });
      }
    }]);
  }(ibexa.core.Draggable);
  filterFieldInput.addEventListener('keyup', searchField, false);
  filterFieldInput.addEventListener('input', searchField, false);
  var firstFieldDefinitionsGroupContent = doc.querySelector('.ibexa-content-type-edit__section .ibexa-field-definitions-group-content');
  if (firstFieldDefinitionsGroupContent) {
    firstFieldDefinitionsGroupContent.classList.add('ibexa-collapse--active-field-definitions-group');
  }
  if (navigator.userAgent.includes('Firefox')) {
    doc.querySelectorAll(".ibexa-collapse--field-definition ".concat(SELETOR_FIELD_INPUTS)).forEach(function (inputField) {
      inputField.addEventListener('mouseenter', mouseEnterInputHandlerForFirefox, false);
      inputField.addEventListener('mouseleave', mouseLeaveInputHandlerForFirefox, false);
    });
  }
  doc.querySelectorAll('.ibexa-collapse__extra-action-button--remove-field-definitions').forEach(function (removeFieldDefinitionsBtn) {
    removeFieldDefinitionsBtn.addEventListener('click', removeField, false);
  });
  doc.querySelectorAll('.ibexa-collapse__extra-action-button--remove-field-definitions-group').forEach(function (removeFieldDefinitionsGroupBtn) {
    var groupFieldsDefinitionCount = removeFieldDefinitionsGroupBtn.closest('.ibexa-collapse--field-definitions-group').querySelectorAll('.ibexa-collapse--field-definition').length;
    removeFieldDefinitionsGroupBtn.toggleAttribute('disabled', groupFieldsDefinitionCount > 0);
    removeFieldDefinitionsGroupBtn.addEventListener('click', removeFieldsGroup, false);
  });
  doc.querySelectorAll('.ibexa-available-field-types__list .ibexa-available-field-type').forEach(function (availableField) {
    availableField.addEventListener('dragstart', function (event) {
      currentDraggedItem = event.currentTarget;
      sourceContainer = currentDraggedItem.parentNode;
      currentDraggedItem.classList.add('ibexa-available-field-type--is-dragging-out');
    }, false);
    availableField.addEventListener('dragend', function () {
      currentDraggedItem.classList.remove('ibexa-available-field-type--is-dragging-out');
    }, false);
    availableField.addEventListener('click', function (event) {
      var targetContainer = doc.querySelector('.ibexa-collapse--field-definitions-group.ibexa-collapse--active-field-definitions-group .ibexa-content-type-edit__field-definition-drop-zone');
      if (!targetContainer) {
        return;
      }
      currentDraggedItem = event.currentTarget;
      sourceContainer = currentDraggedItem.parentNode;
      var draggedItemPosition = targetContainer.querySelectorAll('.ibexa-collapse--field-definition').length;
      var targetContainerGroup = targetContainer.closest('.ibexa-collapse--field-definitions-group');
      var targetContainerList = targetContainerGroup.closest('.ibexa-content-type-edit__field-definitions-group-list');
      var fieldTemplate = targetContainerList.dataset.template;
      var fieldRendered = fieldTemplate.replace('{{ type }}', currentDraggedItem.dataset.itemIdentifier);
      targetContainer.querySelector('.ibexa-field-definitions-empty-group').classList.add('ibexa-field-definitions-empty-group--hidden');
      addField({
        targetContainer: targetContainer,
        draggedItemPosition: draggedItemPosition,
        fieldRendered: fieldRendered
      });
    }, false);
  });
  doc.querySelectorAll('.ibexa-content-type-edit__field-definition-drop-zone').forEach(function (collapseContentNode) {
    var draggable = new FieldDefinitionDraggable({
      itemsContainer: collapseContentNode,
      selectorItem: '.ibexa-collapse--field-definition',
      selectorPlaceholder: '.ibexa-field-definitions-placeholder',
      selectorPreventDrag: '.ibexa-collapse__body'
    });
    draggable.init();
    draggableGroups.push(draggable);
  });
  doc.body.addEventListener('ibexa-fieldtype-matrix:added-column', function (event) {
    var columnNode = event.detail.columnNode;
    var inputs = columnNode.querySelectorAll('.ibexa-input[required]');
    inputs.forEach(function (input) {
      attachValidateEvents(input);
    });
  });
  fieldDefinitionsGroups.forEach(function (group) {
    return group.addEventListener('click', function () {
      return setActiveGroup(group);
    }, false);
  });
  inputsToValidate.forEach(attachValidateEvents);
  editForm.addEventListener('submit', function (event) {
    var submitter = event.submitter;
    if (!(submitter !== null && submitter !== void 0 && submitter.hasAttribute('formnovalidate'))) {
      var fieldDefinitionsCount = doc.querySelectorAll('.ibexa-collapse--field-definition').length;
      validateForm();
      if (isEditFormValid) {
        if (!fieldDefinitionsCount) {
          event.preventDefault();
          ibexa.helpers.notification.showErrorNotification(noFieldsAddedError);
        }
      } else {
        event.preventDefault();
        scrollToInvalidInput();
      }
    }
  }, false);
  toggleAddGroupTriggerBtnState();
})(window, window.document, window.ibexa, window.Routing, window.Translator, window.bootstrap);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/admin.contenttype.relation.default.location.js":
/*!*************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/admin.contenttype.relation.default.location.js ***!
  \*************************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_middle_ellipsis__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @ibexa-admin-ui/src/bundle/Resources/public/js/scripts/helpers/middle.ellipsis */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/middle.ellipsis.js");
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
(function (global, doc, ibexa, React, ReactDOMClient) {
  var SELECTOR_RESET_STARTING_LOCATION_BTN = '.ibexa-tag__remove-btn';
  var defaultLocationContainers = doc.querySelectorAll('.ibexa-default-location');
  var udwContainer = doc.getElementById('react-udw');
  var udwRoot = null;
  var closeUDW = function closeUDW() {
    return udwRoot.unmount();
  };
  var renderTagItem = function renderTagItem(container, _ref) {
    var _ref2 = _slicedToArray(_ref, 1),
      item = _ref2[0];
    var template = container.dataset.template.replaceAll('{{ content }}', item.name);
    container.innerHTML = template;
    var deleteBtn = container.querySelector(SELECTOR_RESET_STARTING_LOCATION_BTN);
    _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_middle_ellipsis__WEBPACK_IMPORTED_MODULE_0__.parse();
    deleteBtn.addEventListener('click', resetStartingLocation, false);
  };
  var onConfirm = function onConfirm(btn, items) {
    closeUDW();
    var locationId = items[0].id;
    var container = btn.closest('.ibexa-default-location');
    var pathSelector = container.querySelector('.ibexa-default-location__path-selector');
    container.querySelector(btn.dataset.relationRootInputSelector).value = locationId;
    pathSelector.classList.add('ibexa-default-location__path-selector--filled');
    ibexa.helpers.tagViewSelect.buildItemsFromUDWResponse(items, function (item) {
      return item.pathString;
    }, renderTagItem.bind(null, container.querySelector('.ibexa-default-location__selected-path')));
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
      title: event.currentTarget.dataset.universaldiscoveryTitle,
      multiple: false
    }, config)));
  };
  var resetStartingLocation = function resetStartingLocation(_ref3) {
    var currentTarget = _ref3.currentTarget;
    var container = currentTarget.closest('.ibexa-default-location');
    var udwBtn = container.querySelector('.ids-btn--udw-relation-default-location');
    var pathSelector = container.querySelector('.ibexa-default-location__path-selector');
    var relationRootInputSelector = udwBtn.dataset.relationRootInputSelector;
    container.querySelector(relationRootInputSelector).value = '';
    container.querySelector('.ibexa-default-location__selected-path').innerHTML = '';
    pathSelector.classList.remove('ibexa-default-location__path-selector--filled');
  };
  var attachEvents = function attachEvents(container) {
    var udwBtn = container.querySelector('.ids-btn--udw-relation-default-location');
    var deleteBtn = container.querySelector(SELECTOR_RESET_STARTING_LOCATION_BTN);
    var choices = container.querySelectorAll('input[type="radio"]');
    udwBtn.addEventListener('click', openUDW, false);
    deleteBtn === null || deleteBtn === void 0 || deleteBtn.addEventListener('click', resetStartingLocation, false);
    choices.forEach(function (choice) {
      return choice.addEventListener('change', toggleDisabledState.bind(null, container), false);
    });
  };
  var toggleDisabledState = function toggleDisabledState(container) {
    var locationBtn = container.querySelector('.ids-btn--udw-relation-default-location');
    var deleteBtn = container.querySelector(SELECTOR_RESET_STARTING_LOCATION_BTN);
    var isDisabled = !container.querySelector('input[value="1"]').checked;
    locationBtn.disabled = isDisabled;
    if (deleteBtn) {
      deleteBtn.disabled = isDisabled;
    }
  };
  doc.body.addEventListener('ibexa-drop-field-definition', function (event) {
    var nodes = event.detail.nodes;
    nodes.forEach(function (node) {
      var defaultLocationContainer = node.querySelector('.ibexa-default-location');
      if (!defaultLocationContainer) {
        return;
      }
      attachEvents(defaultLocationContainer);
      toggleDisabledState(defaultLocationContainer);
    });
  }, false);
  defaultLocationContainers.forEach(function (defaultLocationContainer) {
    attachEvents(defaultLocationContainer);
    toggleDisabledState(defaultLocationContainer);
    _ibexa_admin_ui_src_bundle_Resources_public_js_scripts_helpers_middle_ellipsis__WEBPACK_IMPORTED_MODULE_0__.parse();
  });
})(window, window.document, window.ibexa, window.React, window.ReactDOMClient);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/admin.contenttype.selection.js":
/*!*********************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/admin.contenttype.selection.js ***!
  \*********************************************************************************************************/
/***/ (function() {

(function (global, doc) {
  var SELECTOR_TEMPLATE = '.ibexa_selection-settings-option-value-prototype';
  var SELECTOR_OPTION = '.ibexa_selection-settings-option-value';
  var SELECTOR_OPTIONS_LIST = '.ibexa_selection-settings-option-list';
  var SELECTOR_BTN_REMOVE = '.ibexa_selection-settings-option-remove';
  var SELECTOR_BTN_ADD = '.ibexa_selection-settings-option-add';
  var NUMBER_PLACEHOLDER = /__number__/g;
  var initField = function initField(container) {
    var findCheckedOptions = function findCheckedOptions() {
      return container.querySelectorAll('.ibexa_selection-settings-option-checkbox:checked');
    };
    var toggleDisableState = function toggleDisableState() {
      var disabledState = !!findCheckedOptions().length;
      var methodName = disabledState ? 'removeAttribute' : 'setAttribute';
      container.querySelector(SELECTOR_BTN_REMOVE)[methodName]('disabled', disabledState);
    };
    var addOption = function addOption() {
      var template = container.querySelector(SELECTOR_TEMPLATE).innerHTML;
      var optionsList = container.querySelector(SELECTOR_OPTIONS_LIST);
      var nextId = parseInt(optionsList.dataset.nextOptionId, 10);
      optionsList.dataset.nextOptionId = nextId + 1;
      optionsList.insertAdjacentHTML('beforeend', template.replace(NUMBER_PLACEHOLDER, nextId));
      doc.dispatchEvent(new CustomEvent('ids:components:added', {
        detail: {
          container: optionsList
        }
      }));
    };
    var removeOptions = function removeOptions() {
      findCheckedOptions().forEach(function (element) {
        return element.closest(SELECTOR_OPTION).remove();
      });
      toggleDisableState();
    };
    container.querySelector(SELECTOR_OPTIONS_LIST).addEventListener('click', toggleDisableState, false);
    container.querySelector(SELECTOR_BTN_ADD).addEventListener('click', addOption, false);
    container.querySelector(SELECTOR_BTN_REMOVE).addEventListener('click', removeOptions, false);
  };
  doc.querySelectorAll('.ibexa_selection-settings.options').forEach(initField);
  doc.body.addEventListener('ibexa-drop-field-definition', function (event) {
    var nodes = event.detail.nodes;
    nodes.forEach(function (node) {
      var isSelectionFieldType = node.querySelector(SELECTOR_OPTIONS_LIST);
      if (isSelectionFieldType) {
        initField(node);
      }
    });
  }, false);
})(window, window.document);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/browser.helper.js":
/*!****************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/browser.helper.js ***!
  \****************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

"use strict";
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

"use strict";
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

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/middle.ellipsis.js":
/*!*****************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/middle.ellipsis.js ***!
  \*****************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   parse: function() { return /* binding */ parse; },
/* harmony export */   update: function() { return /* binding */ update; }
/* harmony export */ });
/* harmony import */ var _tooltips_helper__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./tooltips.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/tooltips.helper.js");
/* harmony import */ var _text_helper__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./text.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/text.helper.ts");
function _toConsumableArray(r) { return _arrayWithoutHoles(r) || _iterableToArray(r) || _unsupportedIterableToArray(r) || _nonIterableSpread(); }
function _nonIterableSpread() { throw new TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _iterableToArray(r) { if ("undefined" != typeof Symbol && null != r[Symbol.iterator] || null != r["@@iterator"]) return Array.from(r); }
function _arrayWithoutHoles(r) { if (Array.isArray(r)) return _arrayLikeToArray(r); }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
;

var _window = window,
  doc = _window.document;
var ELLIPSIZED_CLASS = 'ibexa-middle-ellipsis--ellipsized';
var resizeEllipsisObserver = new ResizeObserver(function (entries) {
  entries.forEach(function (entry) {
    parse(entry.target);
  });
});
var parse = function parse() {
  var baseElement = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : doc;
  var isHTMLElement = baseElement instanceof Element || baseElement instanceof Document;
  if (!isHTMLElement) {
    console.warn('Provided element does not belong to Document interface');
    return;
  }
  var middleEllipsisContainers = _toConsumableArray(baseElement.querySelectorAll('.ibexa-middle-ellipsis'));
  if (baseElement instanceof Element && baseElement.classList.contains('ibexa-middle-ellipsis')) {
    middleEllipsisContainers.push(baseElement);
  }
  middleEllipsisContainers.forEach(function (middleEllipsisContainer) {
    middleEllipsisContainer.classList.remove(ELLIPSIZED_CLASS);
    var partStart = middleEllipsisContainer.querySelector('.ibexa-middle-ellipsis__name--start');
    var isEllipsized = partStart.scrollWidth > partStart.offsetWidth;
    if (!isEllipsized) {
      middleEllipsisContainer.dataset.bsOriginalTitle = '';
    } else {
      var partStartContentNode = partStart.querySelector('.ibexa-middle-ellipsis__name-ellipsized');
      middleEllipsisContainer.dataset.bsOriginalTitle = partStartContentNode.innerHTML;
    }
    middleEllipsisContainer.classList.toggle(ELLIPSIZED_CLASS, isEllipsized);
    (0,_tooltips_helper__WEBPACK_IMPORTED_MODULE_0__.parse)(middleEllipsisContainer);
    resizeEllipsisObserver.observe(middleEllipsisContainer);
  });
};
var update = function update(baseElement, content) {
  var contentElements = _toConsumableArray(baseElement.querySelectorAll('.ibexa-middle-ellipsis__name-ellipsized'));
  var contentEscaped = (0,_text_helper__WEBPACK_IMPORTED_MODULE_1__.escapeHTML)(content);
  baseElement.dataset.bsOriginalTitle = contentEscaped;
  contentElements.forEach(function (contentElement) {
    contentElement.innerHTML = contentEscaped;
  });
  parse(baseElement);
};


/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/tooltips.helper.js":
/*!*****************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/tooltips.helper.js ***!
  \*****************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

"use strict";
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

/***/ "./vendor/se7enxweb/fieldtype-matrix/src/bundle/Resources/public/js/scripts/admin.contenttype.matrix.js":
/*!**************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/fieldtype-matrix/src/bundle/Resources/public/js/scripts/admin.contenttype.matrix.js ***!
  \**************************************************************************************************************/
/***/ (function() {

(function (global, doc) {
  var SELECTOR_SETTINGS_COLUMNS = '.ibexa-matrix-settings__columns';
  var SELECTOR_COLUMN = '.ibexa-matrix-settings__column';
  var SELECTOR_COLUMNS_CONTAINER = '.ibexa-table__body';
  var SELECTOR_COLUMN_CHECKBOX = '.ibexa-matrix-settings__column-checkbox';
  var SELECTOR_ADD_COLUMN = '.ids-btn--add-column';
  var SELECTOR_REMOVE_COLUMN = '.ids-btn--remove-column';
  var SELECTOR_TEMPLATE = '.ibexa-matrix-settings__column-template';
  var ERROR_NODE_SELECTOR = '.ibexa-form-error';
  var NUMBER_PLACEHOLDER = /__number__/g;
  var getNextIndex = function getNextIndex(parentNode) {
    return parentNode.dataset.nextIndex++;
  };
  var findCheckedColumns = function findCheckedColumns(parentNode) {
    return parentNode.querySelectorAll("".concat(SELECTOR_COLUMN_CHECKBOX, ":checked"));
  };
  var updateDisabledState = function updateDisabledState(parentNode) {
    var isEnabled = findCheckedColumns(parentNode).length > 0;
    var methodName = isEnabled ? 'removeAttribute' : 'setAttribute';
    parentNode.querySelectorAll(SELECTOR_REMOVE_COLUMN).forEach(function (btn) {
      return btn[methodName]('disabled', !isEnabled);
    });
  };
  var addItem = function addItem(event) {
    var settingsNode = event.target.closest(SELECTOR_SETTINGS_COLUMNS);
    var template = settingsNode.querySelector(SELECTOR_TEMPLATE).innerHTML;
    var node = settingsNode.querySelector(SELECTOR_COLUMNS_CONTAINER);
    var table = settingsNode.querySelector('.ibexa-table');
    var tableHead = table.querySelector('.ibexa-table thead');
    var emptyPlaceholder = table.querySelector('.ibexa-table__empty-table-cell');
    if (emptyPlaceholder) {
      emptyPlaceholder.closest('.ibexa-table__row').remove();
      tableHead.hidden = false;
    }
    node.insertAdjacentHTML('beforeend', template.replace(NUMBER_PLACEHOLDER, getNextIndex(node)));
    initColumns(settingsNode);
    validateColumnsNumber(settingsNode);
    node.closest('.ibexa-table').dispatchEvent(new CustomEvent('ibexa-refresh-main-table-checkbox'));
    doc.body.dispatchEvent(new CustomEvent('ibexa-inputs:added'));
    doc.body.dispatchEvent(new CustomEvent('ibexa-fieldtype-matrix:added-column', {
      detail: {
        columnNode: node.querySelector("".concat(SELECTOR_COLUMN, ":last-of-type"))
      }
    }));
  };
  var removeItems = function removeItems(event) {
    var _settingsNode$querySe;
    var settingsNode = event.target.closest(SELECTOR_SETTINGS_COLUMNS);
    var checkedRows = findCheckedColumns(settingsNode);
    var allRows = settingsNode.querySelectorAll(':not(.ibexa-table__template--empty-row) .ibexa-table__row');
    var tableHead = settingsNode.querySelector('.ibexa-table thead');
    var tableBody = settingsNode.querySelector('.ibexa-table__body');
    var emptyPlaceholder = (_settingsNode$querySe = settingsNode.querySelector('.ibexa-table__template--empty-row')) === null || _settingsNode$querySe === void 0 ? void 0 : _settingsNode$querySe.content.cloneNode(true);
    var removedAllRows = checkedRows.length === allRows.length;
    var node = settingsNode.querySelector(SELECTOR_COLUMNS_CONTAINER);
    if (removedAllRows) {
      tableBody.appendChild(emptyPlaceholder);
    }
    setTimeout(function () {
      if (removedAllRows) {
        tableHead.hidden = true;
      }
      checkedRows.forEach(function (checkbox) {
        checkbox.checked = false;
        checkbox.dispatchEvent(new Event('change'));
        checkbox.closest(SELECTOR_COLUMN).remove();
      });
      node.closest('.ibexa-table').dispatchEvent(new CustomEvent('ibexa-refresh-main-table-checkbox'));
      validateColumnsNumber(settingsNode);
    }, 0);
    initColumns(settingsNode);
  };
  var checkColumn = function checkColumn(event) {
    var settingsNode = event.target.closest(SELECTOR_SETTINGS_COLUMNS);
    updateDisabledState(settingsNode);
  };
  var initColumns = function initColumns(parentNode) {
    updateDisabledState(parentNode);
    parentNode.querySelectorAll(SELECTOR_COLUMN_CHECKBOX).forEach(function (checkbox) {
      checkbox.removeEventListener('change', checkColumn, false);
      checkbox.addEventListener('change', checkColumn, false);
    });
    parentNode.querySelector('.ibexa-table').dispatchEvent(new CustomEvent('ibexa-refresh-main-table-checkbox'));
  };
  var initComponent = function initComponent(container) {
    container.querySelector(SELECTOR_ADD_COLUMN).addEventListener('click', addItem, false);
    container.querySelector(SELECTOR_REMOVE_COLUMN).addEventListener('click', removeItems, false);
    initColumns(container);
  };
  var validateColumnsNumber = function validateColumnsNumber(settingsNode) {
    var columns = settingsNode.querySelectorAll(SELECTOR_COLUMN);
    var errorNode = settingsNode.querySelector(ERROR_NODE_SELECTOR);
    errorNode.toggleAttribute('hidden', columns.length > 0);
  };
  doc.querySelectorAll(SELECTOR_SETTINGS_COLUMNS).forEach(function (container) {
    initComponent(container);
  });
  doc.body.addEventListener('ibexa-drop-field-definition', function (event) {
    var nodes = event.detail.nodes;
    nodes.forEach(function (container) {
      var matrixColumnsWidget = container.querySelector(SELECTOR_SETTINGS_COLUMNS);
      if (!matrixColumnsWidget) {
        return;
      }
      var table = matrixColumnsWidget.querySelector('.ibexa-table');
      doc.body.dispatchEvent(new CustomEvent('ibexa-init-main-table-checkboxes-listeners', {
        detail: {
          table: table
        }
      }));
      initComponent(container);
    });
  }, false);
})(window, document);

/***/ }),

/***/ "./vendor/se7enxweb/ibexa-fieldtype-enhanced-link/bundle/Resources/public/admin/field_definition.js":
/*!**********************************************************************************************************!*\
  !*** ./vendor/se7enxweb/ibexa-fieldtype-enhanced-link/bundle/Resources/public/admin/field_definition.js ***!
  \**********************************************************************************************************/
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
(function (global, doc, ibexa, React, ReactDOM) {
  var SELECTOR_RESET_STARTING_LOCATION_BTN = '.ibexa-tag__remove-btn';
  var defaultLocationContainers = doc.querySelectorAll('.ibexa-default-location');
  var udwContainer = doc.getElementById('react-udw');
  var udwRoot = null;
  var closeUDW = function closeUDW() {
    return udwRoot.unmount();
  };
  var renderTagItem = function renderTagItem(container, _ref) {
    var _ref2 = _slicedToArray(_ref, 1),
      item = _ref2[0];
    container.innerHTML = container.dataset.template.replaceAll('{{ content }}', item.name);
    var deleteBtn = container.querySelector(SELECTOR_RESET_STARTING_LOCATION_BTN);
    ibexa.helpers.ellipsis.middle.parseAll();
    deleteBtn.addEventListener('click', resetStartingLocation, false);
  };
  var onConfirm = function onConfirm(btn, items) {
    closeUDW();
    var locationId = items[0].id;
    var container = btn.closest('.ibexa-default-location');
    var pathSelector = container.querySelector('.ibexa-default-location__path-selector');
    container.querySelector(btn.dataset.relationRootInputSelector).value = locationId;
    pathSelector.classList.add('ibexa-default-location__path-selector--filled');
    ibexa.helpers.tagViewSelect.buildItemsFromUDWResponse(items, function (item) {
      return item.pathString;
    }, renderTagItem.bind(null, container.querySelector('.ibexa-default-location__selected-path')));
  };
  var onCancel = function onCancel() {
    return closeUDW();
  };
  var openUDW = function openUDW(event) {
    event.preventDefault();
    var config = JSON.parse(event.currentTarget.dataset.udwConfig);
    udwRoot = ReactDOM.createRoot(udwContainer);
    udwRoot.render(React.createElement(ibexa.modules.UniversalDiscovery, _objectSpread({
      onConfirm: onConfirm.bind(null, event.currentTarget),
      onCancel: onCancel,
      title: event.currentTarget.dataset.universaldiscoveryTitle,
      multiple: false
    }, config)));
  };
  var resetStartingLocation = function resetStartingLocation(_ref3) {
    var currentTarget = _ref3.currentTarget;
    var container = currentTarget.closest('.ibexa-default-location');
    var udwBtn = container.querySelector('.ibexa-btn--udw-relation-default-location');
    var pathSelector = container.querySelector('.ibexa-default-location__path-selector');
    var relationRootInputSelector = udwBtn.dataset.relationRootInputSelector;
    container.querySelector(relationRootInputSelector).value = '';
    container.querySelector('.ibexa-default-location__selected-path').innerHTML = '';
    pathSelector.classList.remove('ibexa-default-location__path-selector--filled');
  };
  var ALLOWED_TARGETS_QUERY_SELECTOR = {
    internal: '.allowed-targets-internal',
    external: '.allowed-targets-external'
  };
  var attachEvents = function attachEvents(container) {
    var udwBtn = container.querySelector('.ibexa-btn--udw-relation-default-location');
    udwBtn.addEventListener('click', openUDW, false);
    var deleteBtn = container.querySelector(SELECTOR_RESET_STARTING_LOCATION_BTN);
    deleteBtn === null || deleteBtn === void 0 || deleteBtn.addEventListener('click', resetStartingLocation, false);
    var choices = container.querySelectorAll('input[type="radio"]');
    choices.forEach(function (choice) {
      return choice.addEventListener('change', toggleDisabledState.bind(null, container), false);
    });
    setupAllowedLinkTypeChangeHandling(container);
    addAllowedTargetsEventHandler(ALLOWED_TARGETS_QUERY_SELECTOR.internal, container);
    addAllowedTargetsEventHandler(ALLOWED_TARGETS_QUERY_SELECTOR.external, container);
  };
  var setupAllowedLinkTypeChangeHandling = function setupAllowedLinkTypeChangeHandling(container) {
    var allowedLinkTypeChoices = container.querySelectorAll('.allowed-link-type input[type="radio"]');
    allowedLinkTypeChoices.forEach(function (choice) {
      choice.addEventListener('change', handleAllowedLinkChange.bind(null, choice, container));
      if (choice.checked) {
        handleAllowedLinkChange(choice, container);
      }
    });
  };
  var addAllowedTargetsEventHandler = function addAllowedTargetsEventHandler(querySelector, container) {
    container = container.querySelector(querySelector);
    var options = container.querySelectorAll('input[type="checkbox"]');
    options.forEach(function (option) {
      return option.addEventListener('change', handleAllowedTargetsChange.bind(null, option, options));
    });
  };
  var ALLOWED_LINK_TYPE_VALUE = {
    all: 'all',
    internal: 'internal',
    external: 'external'
  };
  var OPTION_CONTAINER_QUERY_SELECTOR = {
    internal: '.internal-options',
    external: '.external-options'
  };
  var show = function show(element) {
    element.classList.remove('hidden');
  };
  var hide = function hide(element) {
    element.classList.add('hidden');
  };
  var handleAllowedLinkChange = function handleAllowedLinkChange(choice, container) {
    if (!choice.checked) {
      return;
    }
    var internalOptions = container.querySelector(OPTION_CONTAINER_QUERY_SELECTOR.internal);
    var externalOptions = container.querySelector(OPTION_CONTAINER_QUERY_SELECTOR.external);
    switch (choice.value) {
      case ALLOWED_LINK_TYPE_VALUE.all:
        show(internalOptions);
        show(externalOptions);
        break;
      case ALLOWED_LINK_TYPE_VALUE.internal:
        show(internalOptions);
        hide(externalOptions);
        break;
      case ALLOWED_LINK_TYPE_VALUE.external:
        hide(internalOptions);
        show(externalOptions);
        break;
      default:
        break;
    }
  };
  var handleAllowedTargetsChange = function handleAllowedTargetsChange(option, allOptions) {
    var checkedCounter = 0;
    allOptions.forEach(function (option) {
      if (option.checked) {
        checkedCounter += 1;
      }
    });
    if (!option.checked && checkedCounter === 0) {
      option.checked = true;
    }
  };
  var toggleDisabledState = function toggleDisabledState(container) {
    var locationBtn = container.querySelector('.ibexa-btn--udw-relation-default-location');
    var deleteBtn = container.querySelector(SELECTOR_RESET_STARTING_LOCATION_BTN);
    var isDisabled = !container.querySelector('input[value="1"]').checked;
    locationBtn.classList.toggle('disabled', isDisabled);
    deleteBtn === null || deleteBtn === void 0 || deleteBtn.classList.toggle('disabled', isDisabled);
  };
  doc.body.addEventListener('ibexa-drop-field-definition', function (event) {
    var nodes = event.detail.nodes;
    nodes.forEach(function (node) {
      var defaultLocationContainer = node.querySelector('.ibexa-default-location');
      if (!defaultLocationContainer) {
        return;
      }
      attachEvents(defaultLocationContainer);
      toggleDisabledState(defaultLocationContainer);
    });
  }, false);
  defaultLocationContainers.forEach(function (defaultLocationContainer) {
    attachEvents(defaultLocationContainer);
    toggleDisabledState(defaultLocationContainer);
    ibexa.helpers.ellipsis.middle.parseAll();
  });
})(window, window.document, window.ibexa, window.React, window.ReactDOM);

/***/ }),

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/text.helper.ts":
/*!*************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/text.helper.ts ***!
  \*************************************************************************************************/
/***/ (function(__unused_webpack_module, exports) {

"use strict";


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

/***/ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/dropdown/chip_dropdown.ts":
/*!*****************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/dropdown/chip_dropdown.ts ***!
  \*****************************************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {

"use strict";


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
function _superPropGet(t, o, e, r) { var p = _get(_getPrototypeOf(1 & r ? t.prototype : t), o, e); return 2 & r && "function" == typeof p ? function (t) { return p.apply(e, t); } : p; }
function _get() { return _get = "undefined" != typeof Reflect && Reflect.get ? Reflect.get.bind() : function (e, t, r) { var p = _superPropBase(e, t); if (p) { var n = Object.getOwnPropertyDescriptor(p, t); return n.get ? n.get.call(arguments.length < 3 ? e : r) : n.value; } }, _get.apply(null, arguments); }
function _superPropBase(t, o) { for (; !{}.hasOwnProperty.call(t, o) && null !== (t = _getPrototypeOf(t));); return t; }
function _getPrototypeOf(t) { return _getPrototypeOf = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function (t) { return t.__proto__ || Object.getPrototypeOf(t); }, _getPrototypeOf(t); }
function _inherits(t, e) { if ("function" != typeof e && null !== e) throw new TypeError("Super expression must either be null or a function"); t.prototype = Object.create(e && e.prototype, { constructor: { value: t, writable: !0, configurable: !0 } }), Object.defineProperty(t, "prototype", { writable: !1 }), e && _setPrototypeOf(t, e); }
function _setPrototypeOf(t, e) { return _setPrototypeOf = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function (t, e) { return t.__proto__ = e, t; }, _setPrototypeOf(t, e); }
Object.defineProperty(exports, "__esModule", ({
  value: true
}));
exports.ChipDropdown = void 0;
var dropdown_single_input_1 = __webpack_require__(/*! ./dropdown_single_input */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/dropdown/dropdown_single_input.ts");
var ChipDropdown = /*#__PURE__*/function (_dropdown_single_inpu) {
  function ChipDropdown() {
    _classCallCheck(this, ChipDropdown);
    return _callSuper(this, ChipDropdown, arguments);
  }
  _inherits(ChipDropdown, _dropdown_single_inpu);
  return _createClass(ChipDropdown, [{
    key: "toggleSearchVisibility",
    value: function toggleSearchVisibility() {} // eslint-disable-line @typescript-eslint/no-empty-function
  }, {
    key: "toggleItemsContainer",
    value: function toggleItemsContainer(nextIsExpanded) {
      if (this._container.classList.contains('ids-dropdown--disabled')) {
        return;
      }
      _superPropGet(ChipDropdown, "toggleItemsContainer", this, 3)([nextIsExpanded]);
      this._widgetNode.setAttribute('aria-expanded', this._isExpanded.toString());
    }
  }]);
}(dropdown_single_input_1.DropdownSingleInput);
exports.ChipDropdown = ChipDropdown;

/***/ }),

/***/ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/dropdown/dropdown_multi_input.ts":
/*!************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/dropdown/dropdown_multi_input.ts ***!
  \************************************************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {

"use strict";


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
exports.DropdownMultiInput = exports.DropdownMultiInputAction = void 0;
var partials_1 = __webpack_require__(/*! ../../partials */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/partials/index.ts");
var object_instances_1 = __webpack_require__(/*! ../../helpers/object.instances */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/helpers/object.instances.ts");
var overflow_list_1 = __webpack_require__(/*! ../overflow_list */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/overflow_list.ts");
var DropdownMultiInputAction;
(function (DropdownMultiInputAction) {
  DropdownMultiInputAction["Check"] = "check";
  DropdownMultiInputAction["Uncheck"] = "uncheck";
})(DropdownMultiInputAction || (exports.DropdownMultiInputAction = DropdownMultiInputAction = {}));
var DropdownMultiInput = /*#__PURE__*/function (_partials_1$BaseDropd) {
  function DropdownMultiInput(container) {
    var _this;
    _classCallCheck(this, DropdownMultiInput);
    _this = _callSuper(this, DropdownMultiInput, [container]);
    _defineProperty(_this, "_sourceInputNode", void 0);
    _defineProperty(_this, "_overflowListInstance", null);
    _defineProperty(_this, "_value", void 0);
    _defineProperty(_this, "onItemClick", function (event) {
      if (event.currentTarget instanceof HTMLLIElement) {
        var id = event.currentTarget.dataset.id;
        if (!id) {
          return;
        }
        _this.setValue(id);
        _this.dispatchChangeEvent();
      }
    });
    var _sourceInputNode = _this._sourceNode.querySelector('select');
    if (!_sourceInputNode) {
      throw new Error('DropdownMultiInput: Required elements are missing in the container.');
    }
    _this._sourceInputNode = _sourceInputNode;
    _this._value = _this.getSelectedValuesFromSource();
    _this.onItemClick = _this.onItemClick.bind(_this);
    return _this;
  }
  _inherits(DropdownMultiInput, _partials_1$BaseDropd);
  return _createClass(DropdownMultiInput, [{
    key: "getSelectedValuesFromSource",
    value: function getSelectedValuesFromSource() {
      var selectedValues = Array.from(this._sourceInputNode.selectedOptions).map(function (option) {
        return option.value;
      });
      return selectedValues;
    }
  }, {
    key: "isSelected",
    value: function isSelected(id) {
      return this._value.includes(id);
    }
  }, {
    key: "createOptionNode",
    value: function createOptionNode(item) {
      var option = document.createElement('option');
      option.value = item.id;
      option.textContent = item.label;
      option.selected = this._value.includes(item.id);
      return option;
    }
  }, {
    key: "setSource",
    value: function setSource() {
      var _this2 = this;
      this._sourceInputNode.innerHTML = '';
      this._entries.forEach(function (entry) {
        if (!(0, partials_1.isDropdownItemGroup)(entry)) {
          _this2._sourceInputNode.appendChild(_this2.createOptionNode(entry));
          return;
        }
        var groupItems = (0, partials_1.flattenDropdownEntries)(entry.items);
        if (groupItems.length === 0) {
          return;
        }
        var optgroup = document.createElement('optgroup');
        optgroup.label = entry.label;
        groupItems.forEach(function (item) {
          optgroup.appendChild(_this2.createOptionNode(item));
        });
        _this2._sourceInputNode.appendChild(optgroup);
      });
      this.setValues(this.getSelectedValuesFromSource());
    }
  }, {
    key: "setSourceValue",
    value: function setSourceValue(id, actionPerformed) {
      var optionNode = this._sourceInputNode.querySelector("option[value=\"".concat(id, "\"]"));
      if (!optionNode) {
        return;
      }
      optionNode.selected = actionPerformed === DropdownMultiInputAction.Check;
    }
  }, {
    key: "dispatchChangeEvent",
    value: function dispatchChangeEvent() {
      this._sourceInputNode.dispatchEvent(new Event('change', {
        bubbles: true
      }));
    }
  }, {
    key: "getOverflowListInstance",
    value: function getOverflowListInstance() {
      var _this$_selectionInfoI;
      if (this._overflowListInstance) {
        return this._overflowListInstance;
      }
      var overflowListNode = (_this$_selectionInfoI = this._selectionInfoItemsNode) === null || _this$_selectionInfoI === void 0 ? void 0 : _this$_selectionInfoI.querySelector('.ids-overflow-list');
      if (!overflowListNode) {
        return null;
      }
      if ((0, object_instances_1.hasInstance)(overflowListNode)) {
        this._overflowListInstance = (0, object_instances_1.getInstance)(overflowListNode);
      } else {
        this._overflowListInstance = new overflow_list_1.OverflowList(overflowListNode);
        this._overflowListInstance.init();
      }
      return this._overflowListInstance;
    }
  }, {
    key: "setSelectedItem",
    value: function setSelectedItem(id, actionPerformed) {
      var listItemNode = this._itemsContainerNode.querySelector(".ids-dropdown__item[data-id=\"".concat(id, "\"]"));
      var checkboxNode = listItemNode === null || listItemNode === void 0 ? void 0 : listItemNode.querySelector('.ids-input--checkbox');
      if (!checkboxNode) {
        return;
      }
      checkboxNode.checked = actionPerformed === DropdownMultiInputAction.Check;
    }
  }, {
    key: "setSelectionInfo",
    value: function setSelectionInfo(values) {
      if (!this._selectionInfoItemsNode || !this._placeholderNode) {
        return;
      }
      var selectedValues = new Set(values);
      var items = Array.from(this._itemsMap.values()).filter(function (item) {
        return selectedValues.has(item.id);
      });
      var overflowItems = items.map(function (_ref) {
        var id = _ref.id,
          label = _ref.label;
        return {
          id: id,
          label: label
        };
      });
      var overflowListInstance = this.getOverflowListInstance();
      if (items.length) {
        this._selectionInfoItemsNode.removeAttribute('hidden');
        this._placeholderNode.setAttribute('hidden', '');
        overflowListInstance === null || overflowListInstance === void 0 || overflowListInstance.setItems(overflowItems);
      } else {
        overflowListInstance === null || overflowListInstance === void 0 || overflowListInstance.setItems([]);
        this._selectionInfoItemsNode.setAttribute('hidden', '');
        this._placeholderNode.removeAttribute('hidden');
      }
    }
  }, {
    key: "setItems",
    value: function setItems(entries) {
      var _this3 = this;
      var previousValue = this._value;
      this._value = [];
      _superPropGet(DropdownMultiInput, "setItems", this, 3)([entries]);
      this.setValues(previousValue.filter(function (value) {
        return _this3._itemsMap.has(value);
      }));
      this.setSelectionInfo(this._value);
    }
  }, {
    key: "setValues",
    value: function setValues(values) {
      var _this4 = this;
      values.forEach(function (value) {
        _this4.setValue(value);
      });
    }
  }, {
    key: "setValue",
    value: function setValue(value) {
      var isSelected = this.isSelected(value);
      var nextValue = isSelected ? this._value.filter(function (iteratedValue) {
        return iteratedValue !== value;
      }) : [].concat(_toConsumableArray(this._value), [value]);
      var actionPerformed = isSelected ? DropdownMultiInputAction.Uncheck : DropdownMultiInputAction.Check;
      this.setSourceValue(value, actionPerformed);
      this.setSelectedItem(value, actionPerformed);
      this.setSelectionInfo(nextValue);
      this._value = nextValue;
    }
  }, {
    key: "getSelectedItems",
    value: function getSelectedItems() {
      return Array.from(this._sourceInputNode.selectedOptions);
    }
  }, {
    key: "clearCurrentSelection",
    value: function clearCurrentSelection() {
      var _this5 = this;
      var values = _toConsumableArray(this._value);
      values.forEach(function (value) {
        if (_this5.isSelected(value)) {
          _this5.setValue(value);
        }
      });
      this.dispatchChangeEvent();
    }
  }, {
    key: "initSelectedItemsDeletion",
    value: function initSelectedItemsDeletion() {
      var _this$_selectionInfoI2,
        _this6 = this;
      (_this$_selectionInfoI2 = this._selectionInfoItemsNode) === null || _this$_selectionInfoI2 === void 0 || _this$_selectionInfoI2.addEventListener('click', function (event) {
        var deleteBtn = event.target instanceof Element ? event.target.closest('.ids-chip__delete') : null;
        if (!deleteBtn) {
          return;
        }
        var chipNode = deleteBtn.closest('.ids-chip[data-id]');
        var id = chipNode === null || chipNode === void 0 ? void 0 : chipNode.dataset.id;
        event.preventDefault();
        event.stopPropagation();
        if (!id || !_this6.isSelected(id)) {
          return;
        }
        _this6.setValue(id);
        _this6.dispatchChangeEvent();
      });
    }
  }, {
    key: "init",
    value: function init() {
      this.initSelectedItemsDeletion();
      _superPropGet(DropdownMultiInput, "init", this, 3)([]);
    }
  }]);
}(partials_1.BaseDropdown);
exports.DropdownMultiInput = DropdownMultiInput;

/***/ }),

/***/ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/dropdown/dropdown_single_input.ts":
/*!*************************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/dropdown/dropdown_single_input.ts ***!
  \*************************************************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {

"use strict";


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
Object.defineProperty(exports, "__esModule", ({
  value: true
}));
exports.DropdownSingleInput = void 0;
var partials_1 = __webpack_require__(/*! ../../partials */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/partials/index.ts");
var DropdownSingleInput = /*#__PURE__*/function (_partials_1$BaseDropd) {
  function DropdownSingleInput(container) {
    var _this;
    _classCallCheck(this, DropdownSingleInput);
    _this = _callSuper(this, DropdownSingleInput, [container]);
    _defineProperty(_this, "_sourceInputNode", void 0);
    _defineProperty(_this, "_value", void 0);
    _defineProperty(_this, "onItemClick", function (event) {
      if (event.currentTarget instanceof HTMLLIElement) {
        var id = event.currentTarget.dataset.id;
        if (id === undefined) {
          return;
        }
        if (id === _this._value) {
          _this.toggleItemsContainer(false);
          return;
        }
        _this.setValue(id);
        _this.dispatchChangeEvent();
        _this.toggleItemsContainer(false);
      }
    });
    var sourceInputNode = _this._sourceNode.querySelector('select');
    if (!sourceInputNode) {
      throw new Error('DropdownSingleInput: Required elements are missing in the container.');
    }
    _this._sourceInputNode = sourceInputNode;
    _this._value = _this._sourceInputNode.value;
    _this.onItemClick = _this.onItemClick.bind(_this);
    return _this;
  }
  _inherits(DropdownSingleInput, _partials_1$BaseDropd);
  return _createClass(DropdownSingleInput, [{
    key: "syncFromSourceValue",
    value: function syncFromSourceValue() {
      var _this2 = this;
      var value = this._sourceInputNode.value;
      this._itemsContainerNode.querySelectorAll('.ids-dropdown__item--selected').forEach(function (itemNode) {
        _this2.toggleItemSelection(itemNode, false);
      });
      this.toggleItemSelection(this._itemsContainerNode.querySelector(".ids-dropdown__item[data-id=\"".concat(value, "\"]")), true);
      this.setSelectionInfo(value);
      this._value = value;
    }
  }, {
    key: "createOptionNode",
    value: function createOptionNode(item) {
      var option = document.createElement('option');
      option.value = item.id;
      option.textContent = item.label;
      option.selected = this._value === item.id;
      return option;
    }
  }, {
    key: "setSource",
    value: function setSource() {
      var _this3 = this;
      this._sourceInputNode.innerHTML = '';
      this._entries.forEach(function (entry) {
        if (!(0, partials_1.isDropdownItemGroup)(entry)) {
          _this3._sourceInputNode.appendChild(_this3.createOptionNode(entry));
          return;
        }
        var groupItems = (0, partials_1.flattenDropdownEntries)(entry.items);
        if (groupItems.length === 0) {
          return;
        }
        var optgroup = document.createElement('optgroup');
        optgroup.label = entry.label;
        groupItems.forEach(function (item) {
          optgroup.appendChild(_this3.createOptionNode(item));
        });
        _this3._sourceInputNode.appendChild(optgroup);
      });
      this.setValue(this._sourceInputNode.value);
    }
  }, {
    key: "setSourceValue",
    value: function setSourceValue(id) {
      this._sourceInputNode.value = id;
    }
  }, {
    key: "dispatchChangeEvent",
    value: function dispatchChangeEvent() {
      this._sourceInputNode.dispatchEvent(new Event('change', {
        bubbles: true
      }));
    }
  }, {
    key: "setSelectedItem",
    value: function setSelectedItem(id) {
      var _this$_value;
      var currentId = (_this$_value = this._value) !== null && _this$_value !== void 0 ? _this$_value : '';
      var prevSelectedNode = this._itemsContainerNode.querySelector(".ids-dropdown__item[data-id=\"".concat(currentId, "\"]"));
      var nextSelectedNode = this._itemsContainerNode.querySelector(".ids-dropdown__item[data-id=\"".concat(id, "\"]"));
      this.toggleItemSelection(prevSelectedNode, false);
      this.toggleItemSelection(nextSelectedNode, true);
    }
  }, {
    key: "toggleItemSelection",
    value: function toggleItemSelection(itemNode, isSelected) {
      var _itemNode$querySelect;
      itemNode === null || itemNode === void 0 || itemNode.classList.toggle('ids-dropdown__item--selected', isSelected);
      itemNode === null || itemNode === void 0 || (_itemNode$querySelect = itemNode.querySelector('.ids-dropdown__item-check')) === null || _itemNode$querySelect === void 0 || _itemNode$querySelect.toggleAttribute('hidden', !isSelected);
    }
  }, {
    key: "setSelectionInfo",
    value: function setSelectionInfo(id) {
      if (!this._selectionInfoItemsNode || !this._placeholderNode) {
        return;
      }
      var item = this.getItemById(id);
      if (item) {
        this._selectionInfoItemsNode.textContent = item.label;
        this._selectionInfoItemsNode.dataset.id = item.id;
        this._selectionInfoItemsNode.removeAttribute('hidden');
        this._placeholderNode.setAttribute('hidden', '');
      } else {
        this._selectionInfoItemsNode.textContent = '';
        this._selectionInfoItemsNode.dataset.id = '';
        this._selectionInfoItemsNode.setAttribute('hidden', '');
        this._placeholderNode.removeAttribute('hidden');
      }
    }
  }, {
    key: "setItems",
    value: function setItems(entries) {
      _superPropGet(DropdownSingleInput, "setItems", this, 3)([entries]);
      this.syncFromSourceValue();
    }
  }, {
    key: "setValue",
    value: function setValue(value) {
      if (this._value === value) {
        return;
      }
      this.setSourceValue(value);
      this.setSelectedItem(value);
      this.setSelectionInfo(value);
      this._value = value;
    }
  }, {
    key: "getSelectedItems",
    value: function getSelectedItems() {
      return this._sourceInputNode.selectedIndex === -1 ? [] : [this._sourceInputNode.selectedOptions[0]];
    }
  }, {
    key: "selectOption",
    value: function selectOption(value) {
      this.setValue(value);
      this.dispatchChangeEvent();
    }
  }, {
    key: "selectFirstOption",
    value: function selectFirstOption() {
      var firstOption = this._sourceInputNode.querySelector('option');
      if (!firstOption) {
        return;
      }
      this.selectOption(firstOption.value);
    }
  }, {
    key: "clearCurrentSelection",
    value: function clearCurrentSelection() {
      this.selectFirstOption();
    }
  }, {
    key: "init",
    value: function init() {
      _superPropGet(DropdownSingleInput, "init", this, 3)([]);
      this.syncFromSourceValue();
    }
  }]);
}(partials_1.BaseDropdown);
exports.DropdownSingleInput = DropdownSingleInput;

/***/ }),

/***/ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/dropdown/filter_dropdown.ts":
/*!*******************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/dropdown/filter_dropdown.ts ***!
  \*******************************************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {

"use strict";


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
Object.defineProperty(exports, "__esModule", ({
  value: true
}));
exports.FilterDropdown = void 0;
var dropdown_multi_input_1 = __webpack_require__(/*! ./dropdown_multi_input */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/dropdown/dropdown_multi_input.ts");
var SINGLE_SELECTION_COUNT = 1;
var PANEL_MIN_WIDTH = 200;
var FilterDropdown = /*#__PURE__*/function (_dropdown_multi_input) {
  function FilterDropdown(container) {
    var _this;
    _classCallCheck(this, FilterDropdown);
    _this = _callSuper(this, FilterDropdown, [container]);
    _defineProperty(_this, "_triggerLabelNode", void 0);
    _defineProperty(_this, "_counterNode", void 0);
    _defineProperty(_this, "_valueNode", void 0);
    _defineProperty(_this, "_clearBtnNode", void 0);
    _this._triggerLabelNode = _this._widgetNode.querySelector('.ids-dropdown__trigger-label');
    _this._counterNode = _this._widgetNode.querySelector('.ids-dropdown__counter');
    _this._valueNode = _this._widgetNode.querySelector('.ids-dropdown__value');
    _this._clearBtnNode = _this._itemsContainerNode.querySelector('.ids-dropdown__clear-btn');
    return _this;
  }
  _inherits(FilterDropdown, _dropdown_multi_input);
  return _createClass(FilterDropdown, [{
    key: "resolveWidgetNodes",
    value: function resolveWidgetNodes() {
      var widgetNode = this._container.querySelector('.ids-dropdown__trigger');
      if (!widgetNode) {
        throw new Error('FilterDropdown: Required elements are missing in the container.');
      }
      return {
        placeholderNode: null,
        selectionInfoItemsNode: null,
        selectionInfoNode: null,
        togglerNode: null,
        widgetNode: widgetNode
      };
    }
  }, {
    key: "checkIsDashboardType",
    value: function checkIsDashboardType() {
      return this._container.classList.contains('ids-dropdown--filter-dashboard');
    }
  }, {
    key: "setSelectionInfo",
    value: function setSelectionInfo(values) {
      var _this$_widgetNode$dat;
      var selectedValues = new Set(values);
      var selectedItems = Array.from(this._itemsMap.values()).filter(function (item) {
        return selectedValues.has(item.id);
      });
      var label = (_this$_widgetNode$dat = this._widgetNode.dataset.label) !== null && _this$_widgetNode$dat !== void 0 ? _this$_widgetNode$dat : '';
      var shouldShowValue = this.checkIsDashboardType() && selectedItems.length === SINGLE_SELECTION_COUNT;
      var shouldShowCounter = selectedItems.length > 0 && !shouldShowValue;
      if (this._triggerLabelNode) {
        this._triggerLabelNode.textContent = shouldShowValue ? "".concat(label, ":") : label;
      }
      if (this._valueNode) {
        this._valueNode.textContent = shouldShowValue ? selectedItems[0].label : '';
        this._valueNode.toggleAttribute('hidden', !shouldShowValue);
      }
      if (this._counterNode) {
        this._counterNode.textContent = shouldShowCounter ? selectedItems.length.toString() : '';
        this._counterNode.toggleAttribute('hidden', !shouldShowCounter);
      }
      if (this._clearBtnNode) {
        this._clearBtnNode.disabled = selectedItems.length === 0;
      }
      this._container.classList.toggle('ids-dropdown--selected', selectedItems.length > 0);
    }
  }, {
    key: "toggleItemsContainer",
    value: function toggleItemsContainer(nextIsExpanded) {
      _superPropGet(FilterDropdown, "toggleItemsContainer", this, 3)([nextIsExpanded]);
      this._widgetNode.setAttribute('aria-expanded', this._isExpanded.toString());
      this._container.classList.toggle('ids-dropdown--open', this._isExpanded);
      if (this._isExpanded) {
        this._itemsContainerNode.style.minWidth = "".concat(Math.max(this._widgetNode.offsetWidth, PANEL_MIN_WIDTH).toString(), "px");
      }
    }
  }, {
    key: "toggleSearchVisibility",
    value: function toggleSearchVisibility() {} // eslint-disable-line @typescript-eslint/no-empty-function
  }, {
    key: "initClearBtn",
    value: function initClearBtn() {
      var _this$_clearBtnNode,
        _this2 = this;
      (_this$_clearBtnNode = this._clearBtnNode) === null || _this$_clearBtnNode === void 0 || _this$_clearBtnNode.addEventListener('click', function () {
        _this2.clearCurrentSelection();
        _this2.focusFirstFocusableNode();
      });
    }
  }, {
    key: "init",
    value: function init() {
      this.initClearBtn();
      _superPropGet(FilterDropdown, "init", this, 3)([]);
    }
  }]);
}(dropdown_multi_input_1.DropdownMultiInput);
exports.FilterDropdown = FilterDropdown;

/***/ }),

/***/ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/dropdown/index.ts":
/*!*********************************************************************************************************!*\
  !*** ./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/dropdown/index.ts ***!
  \*********************************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {

"use strict";


var __createBinding = this && this.__createBinding || (Object.create ? function (o, m, k, k2) {
  if (k2 === undefined) k2 = k;
  var desc = Object.getOwnPropertyDescriptor(m, k);
  if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
    desc = {
      enumerable: true,
      get: function get() {
        return m[k];
      }
    };
  }
  Object.defineProperty(o, k2, desc);
} : function (o, m, k, k2) {
  if (k2 === undefined) k2 = k;
  o[k2] = m[k];
});
var __exportStar = this && this.__exportStar || function (m, exports) {
  for (var p in m) if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports, p)) __createBinding(exports, m, p);
};
Object.defineProperty(exports, "__esModule", ({
  value: true
}));
__exportStar(__webpack_require__(/*! ./chip_dropdown */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/dropdown/chip_dropdown.ts"), exports);
__exportStar(__webpack_require__(/*! ./dropdown_multi_input */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/dropdown/dropdown_multi_input.ts"), exports);
__exportStar(__webpack_require__(/*! ./dropdown_single_input */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/dropdown/dropdown_single_input.ts"), exports);
__exportStar(__webpack_require__(/*! ./filter_dropdown */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/dropdown/filter_dropdown.ts"), exports);

/***/ }),

/***/ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/expander.ts":
/*!***************************************************************************************************!*\
  !*** ./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/expander.ts ***!
  \***************************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {

"use strict";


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
Object.defineProperty(exports, "__esModule", ({
  value: true
}));
exports.Expander = void 0;
var partials_1 = __webpack_require__(/*! ../partials */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/partials/index.ts");
var Expander = /*#__PURE__*/function (_partials_1$Base) {
  function Expander(container) {
    var _this;
    _classCallCheck(this, Expander);
    _this = _callSuper(this, Expander, [container]);
    _defineProperty(_this, "_expandHandler", void 0);
    _defineProperty(_this, "_hasLabel", void 0);
    _defineProperty(_this, "_collapseLabel", void 0);
    _defineProperty(_this, "_expandLabel", void 0);
    _defineProperty(_this, "_labelContainer", void 0);
    _this._labelContainer = _this._container.querySelector('.ids-expander__label');
    _this._hasLabel = _this._container.classList.contains('ids-expander--has-label');
    if (_this._hasLabel) {
      _this._collapseLabel = _this._container.dataset.collapseLabel;
      _this._expandLabel = _this._container.dataset.expandLabel;
    }
    return _this;
  }
  _inherits(Expander, _partials_1$Base);
  return _createClass(Expander, [{
    key: "expandHandler",
    set: function set(value) {
      this._expandHandler = value;
    }
  }, {
    key: "isExpanded",
    value: function isExpanded() {
      return this._container.classList.contains('ids-expander--is-expanded');
    }
  }, {
    key: "toggleIsExpanded",
    value: function toggleIsExpanded(isExpanded) {
      this._container.classList.toggle('ids-expander--is-expanded', isExpanded);
      if (this._hasLabel && this._collapseLabel && this._expandLabel && this._labelContainer) {
        this._labelContainer.innerHTML = isExpanded ? this._collapseLabel : this._expandLabel;
      }
    }
  }, {
    key: "init",
    value: function init() {
      var _this2 = this;
      this._container.addEventListener('click', function () {
        var _this2$_expandHandler;
        (_this2$_expandHandler = _this2._expandHandler) === null || _this2$_expandHandler === void 0 || _this2$_expandHandler.call(_this2, !_this2.isExpanded());
      });
      _superPropGet(Expander, "init", this, 3)([]);
    }
  }]);
}(partials_1.Base);
exports.Expander = Expander;

/***/ }),

/***/ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/helper_text.ts":
/*!******************************************************************************************************!*\
  !*** ./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/helper_text.ts ***!
  \******************************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {

"use strict";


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
exports.HelperText = void 0;
var partials_1 = __webpack_require__(/*! ../partials */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/partials/index.ts");
var HelperText = /*#__PURE__*/function (_partials_1$Base) {
  function HelperText(container) {
    var _contentWrapper$textC, _defaultIconTemplate$, _errorIconTemplate$co;
    var _this;
    _classCallCheck(this, HelperText);
    _this = _callSuper(this, HelperText, [container]);
    _defineProperty(_this, "_iconWrapper", void 0);
    _defineProperty(_this, "_contentWrapper", void 0);
    _defineProperty(_this, "_iconsTemplates", {
      default: null,
      error: null
    });
    _defineProperty(_this, "_hasError", false);
    _defineProperty(_this, "_message", '');
    _defineProperty(_this, "_defaultMessage", void 0);
    var iconWrapper = _this._container.querySelector('.ids-helper-text__icon-wrapper');
    var contentWrapper = _this._container.querySelector('.ids-helper-text__content-wrapper');
    if (!iconWrapper || !contentWrapper) {
      throw new Error('HelperText: Required elements are missing in the container.');
    }
    _this._iconWrapper = iconWrapper;
    _this._contentWrapper = contentWrapper;
    _this._defaultMessage = (_contentWrapper$textC = contentWrapper.textContent) !== null && _contentWrapper$textC !== void 0 ? _contentWrapper$textC : '';
    var defaultIconTemplate = iconWrapper.querySelector('.ids-helper-text__icon-template[data-ids-type="default"]');
    var errorIconTemplate = iconWrapper.querySelector('.ids-helper-text__icon-template[data-ids-type="error"]');
    _this._iconsTemplates = {
      default: (_defaultIconTemplate$ = defaultIconTemplate === null || defaultIconTemplate === void 0 ? void 0 : defaultIconTemplate.content.cloneNode(true)) !== null && _defaultIconTemplate$ !== void 0 ? _defaultIconTemplate$ : null,
      error: (_errorIconTemplate$co = errorIconTemplate === null || errorIconTemplate === void 0 ? void 0 : errorIconTemplate.content.cloneNode(true)) !== null && _errorIconTemplate$co !== void 0 ? _errorIconTemplate$co : null
    };
    return _this;
  }
  _inherits(HelperText, _partials_1$Base);
  return _createClass(HelperText, [{
    key: "setDefaultMessage",
    value: function setDefaultMessage(value) {
      this._defaultMessage = value;
    }
  }, {
    key: "setHasError",
    value: function setHasError(value) {
      if (this._hasError === value) {
        return;
      }
      this._hasError = value;
      this._container.classList.toggle('ids-helper-text--error', value);
      var iconElement = this._iconWrapper.querySelector('.ids-helper-text__icon');
      if (!iconElement) {
        return;
      }
      var replacementIcon = value ? this._iconsTemplates.error : this._iconsTemplates.default;
      if (!replacementIcon) {
        throw new Error("HelperText: Icon template for type \"".concat(value ? 'error' : 'default', "\" is missing."));
      }
      iconElement.replaceWith(replacementIcon.cloneNode(true));
    }
  }, {
    key: "setMessage",
    value: function setMessage(value) {
      if (this._message === value) {
        return;
      }
      this._message = value;
      this._contentWrapper.textContent = value;
    }
  }, {
    key: "changeToDefaultMessage",
    value: function changeToDefaultMessage() {
      this.setMessage(this._defaultMessage);
    }
  }]);
}(partials_1.Base);
exports.HelperText = HelperText;

/***/ }),

/***/ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/input_text/index.ts":
/*!***********************************************************************************************************!*\
  !*** ./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/input_text/index.ts ***!
  \***********************************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {

"use strict";


var __createBinding = this && this.__createBinding || (Object.create ? function (o, m, k, k2) {
  if (k2 === undefined) k2 = k;
  var desc = Object.getOwnPropertyDescriptor(m, k);
  if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
    desc = {
      enumerable: true,
      get: function get() {
        return m[k];
      }
    };
  }
  Object.defineProperty(o, k2, desc);
} : function (o, m, k, k2) {
  if (k2 === undefined) k2 = k;
  o[k2] = m[k];
});
var __exportStar = this && this.__exportStar || function (m, exports) {
  for (var p in m) if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports, p)) __createBinding(exports, m, p);
};
Object.defineProperty(exports, "__esModule", ({
  value: true
}));
__exportStar(__webpack_require__(/*! ./input_text_field */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/input_text/input_text_field.ts"), exports);
__exportStar(__webpack_require__(/*! ./input_text_input */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/input_text/input_text_input.ts"), exports);

/***/ }),

/***/ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/input_text/input_text_field.ts":
/*!**********************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/input_text/input_text_field.ts ***!
  \**********************************************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {

"use strict";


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
exports.InputTextField = void 0;
var partials_1 = __webpack_require__(/*! ../../partials */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/partials/index.ts");
var helper_text_1 = __webpack_require__(/*! ../helper_text */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/helper_text.ts");
var input_text_input_1 = __webpack_require__(/*! ./input_text_input */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/input_text/input_text_input.ts");
var label_1 = __webpack_require__(/*! ../label */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/label.ts");
var IsEmptyStringValidator_1 = __webpack_require__(/*! @ids-core/validators/IsEmptyStringValidator */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-core/dist/validators/IsEmptyStringValidator.js");
var ValidatorManager_1 = __importDefault(__webpack_require__(/*! ../../validators/ValidatorManager */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/validators/ValidatorManager.ts"));
var InputTextField = /*#__PURE__*/function (_partials_1$Base) {
  function InputTextField(container) {
    var _this;
    _classCallCheck(this, InputTextField);
    _this = _callSuper(this, InputTextField, [container]);
    _defineProperty(_this, "_labelInstance", null);
    _defineProperty(_this, "_inputTextInstance", void 0);
    _defineProperty(_this, "_helperTextInstance", null);
    _defineProperty(_this, "_validatorManager", void 0);
    _defineProperty(_this, "_hasError", false);
    _defineProperty(_this, "_errorMessage", '');
    _defineProperty(_this, "_translator", {
      trans: function trans(key) {
        return key;
      }
    });
    var inputTextContainer = container.querySelector('.ids-input-text');
    if (!inputTextContainer) {
      throw new Error('InputTextField: Required elements are missing in the container.');
    }
    var labelContainer = container.querySelector('.ids-label');
    if (labelContainer) {
      _this._labelInstance = new label_1.Label(labelContainer);
    }
    var helperTextContainer = container.querySelector('.ids-helper-text');
    if (helperTextContainer) {
      _this._helperTextInstance = new helper_text_1.HelperText(helperTextContainer);
    }
    _this._inputTextInstance = new input_text_input_1.InputTextInput(inputTextContainer);
    _this._validatorManager = new ValidatorManager_1.default();
    if (_this._inputTextInstance.getIsRequired()) {
      _this._validatorManager.addValidator(new IsEmptyStringValidator_1.IsEmptyStringValidator(_this._translator));
    }
    return _this;
  }
  _inherits(InputTextField, _partials_1$Base);
  return _createClass(InputTextField, [{
    key: "setError",
    value: function setError(validationResult) {
      var isValid = validationResult.isValid,
        messages = validationResult.messages;
      var errorMessage = messages.join(', ');
      var isError = !isValid;
      if (this._hasError !== isError) {
        this._hasError = isError;
        this._inputTextInstance.setError(isError);
      }
      if (this._labelInstance) {
        this._labelInstance.setHasError(isError);
      }
      if (this._helperTextInstance) {
        this._helperTextInstance.setHasError(isError);
      }
      if (this._errorMessage !== errorMessage) {
        this._errorMessage = errorMessage;
        if (this._helperTextInstance) {
          if (isError) {
            this._helperTextInstance.setMessage(errorMessage);
          } else {
            this._helperTextInstance.changeToDefaultMessage();
          }
        }
      }
    }
  }, {
    key: "initChildren",
    value: function initChildren() {
      var _this$_labelInstance, _this$_helperTextInst;
      (_this$_labelInstance = this._labelInstance) === null || _this$_labelInstance === void 0 || _this$_labelInstance.init();
      this._inputTextInstance.init();
      (_this$_helperTextInst = this._helperTextInstance) === null || _this$_helperTextInst === void 0 || _this$_helperTextInst.init();
    }
  }, {
    key: "initInputListeners",
    value: function initInputListeners() {
      var _this2 = this;
      this._inputTextInstance.getInputElement().addEventListener('input', function (_ref) {
        var currentTarget = _ref.currentTarget;
        if (!(currentTarget instanceof HTMLInputElement)) {
          throw new Error('InputTextField: Current target is not an HTMLInputElement.');
        }
        var validationResult = _this2._validatorManager.validate(currentTarget.value);
        _this2.setError(validationResult);
      });
    }
  }, {
    key: "init",
    value: function init() {
      _superPropGet(InputTextField, "init", this, 3)([]);
      this.initChildren();
      this.initInputListeners();
    }
  }]);
}(partials_1.Base);
exports.InputTextField = InputTextField;

/***/ }),

/***/ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/input_text/input_text_input.ts":
/*!**********************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/input_text/input_text_input.ts ***!
  \**********************************************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {

"use strict";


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
Object.defineProperty(exports, "__esModule", ({
  value: true
}));
exports.InputTextInput = void 0;
var partials_1 = __webpack_require__(/*! ../../partials */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/partials/index.ts");
var InputTextInput = /*#__PURE__*/function (_partials_1$Base) {
  function InputTextInput(container) {
    var _actionsElement$query, _passwordTogglerEleme, _passwordTogglerEleme2;
    var _this;
    _classCallCheck(this, InputTextInput);
    _this = _callSuper(this, InputTextInput, [container]);
    _defineProperty(_this, "_inputElement", void 0);
    _defineProperty(_this, "_actionsElement", void 0);
    _defineProperty(_this, "_clearBtnElement", void 0);
    _defineProperty(_this, "_passwordTogglerElement", void 0);
    _defineProperty(_this, "_passwordShowIconElement", void 0);
    _defineProperty(_this, "_passwordHideIconElement", void 0);
    _defineProperty(_this, "_actionsResizeObserver", new ResizeObserver(function () {
      _this._updateInputPadding();
    }));
    var actionsElement = _this._container.querySelector('.ids-input-text__actions');
    var inputElement = _this._container.querySelector('.ids-input-text__source .ids-input');
    var clearBtnElement = actionsElement === null || actionsElement === void 0 ? void 0 : actionsElement.querySelector('.ids-clear-btn');
    var passwordTogglerElement = (_actionsElement$query = actionsElement === null || actionsElement === void 0 ? void 0 : actionsElement.querySelector('.ids-input-text__password-toggler')) !== null && _actionsElement$query !== void 0 ? _actionsElement$query : null;
    if (!actionsElement || !inputElement || !clearBtnElement) {
      throw new Error('InputTextInput: Required elements are missing in the container.');
    }
    _this._actionsElement = actionsElement;
    _this._inputElement = inputElement;
    _this._clearBtnElement = clearBtnElement;
    _this._passwordTogglerElement = passwordTogglerElement;
    _this._passwordShowIconElement = (_passwordTogglerEleme = passwordTogglerElement === null || passwordTogglerElement === void 0 ? void 0 : passwordTogglerElement.querySelector('.ids-input-text__password-icon--show')) !== null && _passwordTogglerEleme !== void 0 ? _passwordTogglerEleme : null;
    _this._passwordHideIconElement = (_passwordTogglerEleme2 = passwordTogglerElement === null || passwordTogglerElement === void 0 ? void 0 : passwordTogglerElement.querySelector('.ids-input-text__password-icon--hide')) !== null && _passwordTogglerEleme2 !== void 0 ? _passwordTogglerEleme2 : null;
    return _this;
  }
  _inherits(InputTextInput, _partials_1$Base);
  return _createClass(InputTextInput, [{
    key: "setError",
    value: function setError(value) {
      this._inputElement.classList.toggle('ids-input--error', value);
    }
  }, {
    key: "getInputElement",
    value: function getInputElement() {
      return this._inputElement;
    }
  }, {
    key: "getIsRequired",
    value: function getIsRequired() {
      return this._inputElement.required;
    }
  }, {
    key: "_updateInputPadding",
    value: function _updateInputPadding() {
      var actionsWidth = this._actionsElement.offsetWidth;
      if (actionsWidth === 0) {
        return;
      }
      this._inputElement.style.paddingRight = "".concat(actionsWidth, "px");
    }
  }, {
    key: "changeValue",
    value: function changeValue(value) {
      var isNewValue = this._inputElement.value !== value;
      if (isNewValue) {
        this._inputElement.value = value;
        this._inputElement.dispatchEvent(new Event('input', {
          bubbles: true
        }));
      }
    }
  }, {
    key: "updateClearBtnVisibility",
    value: function updateClearBtnVisibility() {
      var _this$_clearBtnElemen;
      var isEmpty = this._inputElement.value === '';
      (_this$_clearBtnElemen = this._clearBtnElement.parentElement) === null || _this$_clearBtnElemen === void 0 || _this$_clearBtnElemen.classList.toggle('ids-input-text__action--hidden', isEmpty);
    }
  }, {
    key: "initInputListeners",
    value: function initInputListeners() {
      var _this2 = this;
      this._inputElement.addEventListener('input', function () {
        _this2.updateClearBtnVisibility();
        _this2._updateInputPadding();
      });
    }
  }, {
    key: "initClearBtn",
    value: function initClearBtn() {
      var _this3 = this;
      this._clearBtnElement.addEventListener('click', function (event) {
        event.preventDefault();
        event.stopPropagation();
        _this3.changeValue('');
        if (!_this3._inputElement.readOnly) {
          _this3._inputElement.select();
        }
        if (_this3._clearBtnElement.hasAttribute('data-send-form-after-clearing')) {
          var form = _this3._clearBtnElement.closest('form');
          if (form) {
            form.requestSubmit();
          }
        }
      });
    }
  }, {
    key: "initPasswordToggler",
    value: function initPasswordToggler() {
      var _this4 = this;
      if (!this._passwordTogglerElement) {
        return;
      }
      this._passwordTogglerElement.addEventListener('click', function (event) {
        event.preventDefault();
        event.stopPropagation();
        var isPasswordType = _this4._inputElement.type === 'password';
        _this4._inputElement.type = isPasswordType ? 'text' : 'password';
        if (_this4._passwordShowIconElement) {
          _this4._passwordShowIconElement.hidden = isPasswordType;
        }
        if (_this4._passwordHideIconElement) {
          _this4._passwordHideIconElement.hidden = !isPasswordType;
        }
      });
    }
  }, {
    key: "init",
    value: function init() {
      _superPropGet(InputTextInput, "init", this, 3)([]);
      this.initInputListeners();
      this.initClearBtn();
      this.initPasswordToggler();
      this.updateClearBtnVisibility();
      this._updateInputPadding();
      this._actionsResizeObserver.observe(this._actionsElement);
    }
  }]);
}(partials_1.Base);
exports.InputTextInput = InputTextInput;

/***/ }),

/***/ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/label.ts":
/*!************************************************************************************************!*\
  !*** ./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/label.ts ***!
  \************************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {

"use strict";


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
exports.Label = void 0;
var partials_1 = __webpack_require__(/*! ../partials */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/partials/index.ts");
var Label = /*#__PURE__*/function (_partials_1$Base) {
  function Label() {
    var _this;
    _classCallCheck(this, Label);
    for (var _len = arguments.length, args = new Array(_len), _key = 0; _key < _len; _key++) {
      args[_key] = arguments[_key];
    }
    _this = _callSuper(this, Label, [].concat(args));
    _defineProperty(_this, "_hasError", false);
    return _this;
  }
  _inherits(Label, _partials_1$Base);
  return _createClass(Label, [{
    key: "setHasError",
    value: function setHasError(value) {
      this._hasError = value;
      this._container.classList.toggle('ids-label--error', value);
    }
  }, {
    key: "getHasError",
    value: function getHasError() {
      return this._hasError;
    }
  }]);
}(partials_1.Base);
exports.Label = Label;

/***/ }),

/***/ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/overflow_list.ts":
/*!********************************************************************************************************!*\
  !*** ./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/overflow_list.ts ***!
  \********************************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {

"use strict";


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
exports.OverflowList = void 0;
var partials_1 = __webpack_require__(/*! ../partials */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/partials/index.ts");
var escape_1 = __webpack_require__(/*! @ids-core/helpers/escape */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-core/dist/helpers/escape.js");
var RESIZE_TIMEOUT = 200;
var MIN_VISIBLE_ITEMS = 1;
var CLASS_SHRINK_FIRST = 'ids-overflow-list__items--shrink-first';
var OverflowList = /*#__PURE__*/function (_partials_1$Base) {
  function OverflowList(container) {
    var _this;
    _classCallCheck(this, OverflowList);
    _this = _callSuper(this, OverflowList, [container]);
    _defineProperty(_this, "_itemsNode", void 0);
    _defineProperty(_this, "_moreItemNode", void 0);
    _defineProperty(_this, "_numberOfItems", 0);
    _defineProperty(_this, "_numberOfVisibleItems", 0);
    _defineProperty(_this, "_resizeTimeoutId", null);
    _defineProperty(_this, "_templates", {
      item: '',
      itemMore: ''
    });
    _defineProperty(_this, "_resizeObserver", new ResizeObserver(function () {
      if (_this._resizeTimeoutId) {
        clearTimeout(_this._resizeTimeoutId);
      }
      _this._resizeTimeoutId = window.setTimeout(function () {
        _this.setItemsContainerWidth();
        _this.resetState();
        _this.rerender();
      }, RESIZE_TIMEOUT);
    }));
    var itemsNode = container.querySelector('.ids-overflow-list__items');
    var moreItemNode = itemsNode === null || itemsNode === void 0 ? void 0 : itemsNode.lastElementChild;
    if (!itemsNode || !(moreItemNode instanceof HTMLDivElement)) {
      throw new Error('OverflowList: OverflowList elements are missing in the container.');
    }
    _this._itemsNode = itemsNode;
    _this._moreItemNode = moreItemNode;
    _this._templates = {
      item: _this.getTemplate('item'),
      itemMore: _this.getTemplate('item_more')
    };
    _this._numberOfItems = _this.getItems(false, false).length;
    _this._numberOfVisibleItems = _this._numberOfItems;
    return _this;
  }
  _inherits(OverflowList, _partials_1$Base);
  return _createClass(OverflowList, [{
    key: "getItems",
    value: function getItems() {
      var getOnlyVisible = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : false;
      var withOverflow = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : true;
      var items = getOnlyVisible ? Array.from(this._itemsNode.querySelectorAll(':scope > *:not([hidden])')) : Array.from(this._itemsNode.querySelectorAll(':scope > *'));
      if (withOverflow) {
        return items;
      }
      return items.slice(0, -1);
    }
  }, {
    key: "getTemplate",
    value: function getTemplate(type) {
      var templateNode = this._container.querySelector(".ids-overflow-list__template[data-id=\"".concat(type, "\"]"));
      if (!templateNode) {
        throw new Error("OverflowList: Template of type \"".concat(type, "\" is missing in the container."));
      }
      return templateNode.innerHTML.trim();
    }
  }, {
    key: "setMoreItemHiddenCount",
    value: function setMoreItemHiddenCount(hiddenCount) {
      if (hiddenCount > 0) {
        var tempMoreItem = document.createElement('div');
        tempMoreItem.innerHTML = this._templates.itemMore.replace('{{ hidden_count }}', hiddenCount.toString());
        var nextMoreItemNode = tempMoreItem.firstElementChild;
        if (!(nextMoreItemNode instanceof HTMLDivElement)) {
          throw new Error('OverflowList: Error while creating more item element from template.');
        }
        this._moreItemNode.replaceWith(nextMoreItemNode);
        this._moreItemNode = nextMoreItemNode;
        this._moreItemNode.removeAttribute('hidden');
      } else {
        this._moreItemNode.setAttribute('hidden', 'true');
      }
    }
  }, {
    key: "setVisibleItemsCount",
    value: function setVisibleItemsCount(visibleItemsCount) {
      var itemsNodes = this.getItems(false, false);
      itemsNodes.forEach(function (itemNode, index) {
        if (index < visibleItemsCount) {
          itemNode.removeAttribute('hidden');
        } else {
          itemNode.setAttribute('hidden', 'true');
        }
      });
    }
  }, {
    key: "fitsInContainer",
    value: function fitsInContainer() {
      var itemsNodes = this.getItems(true);
      var _this$_itemsNode$getB = this._itemsNode.getBoundingClientRect(),
        listRightPosition = _this$_itemsNode$getB.right;
      return itemsNodes.every(function (itemNode) {
        var _itemNode$getBounding = itemNode.getBoundingClientRect(),
          itemRightPosition = _itemNode$getBounding.right;
        return itemRightPosition <= listRightPosition;
      });
    }
  }, {
    key: "toggleShrinkFirstItem",
    value: function toggleShrinkFirstItem(shouldShrink) {
      this._itemsNode.classList.toggle(CLASS_SHRINK_FIRST, shouldShrink);
    }
  }, {
    key: "recalculateVisibleItems",
    value: function recalculateVisibleItems() {
      if (this._numberOfItems === 0) {
        this._numberOfVisibleItems = 0;
        this.setMoreItemHiddenCount(0);
        return;
      }
      for (var visibleItemsCount = this._numberOfItems; visibleItemsCount >= MIN_VISIBLE_ITEMS; visibleItemsCount--) {
        var hiddenCount = this._numberOfItems - visibleItemsCount;
        this.setVisibleItemsCount(visibleItemsCount);
        this.setMoreItemHiddenCount(hiddenCount);
        if (this.fitsInContainer()) {
          this._numberOfVisibleItems = visibleItemsCount;
          this.toggleShrinkFirstItem(false);
          return;
        }
      }
      this._numberOfVisibleItems = MIN_VISIBLE_ITEMS;
      this.setVisibleItemsCount(MIN_VISIBLE_ITEMS);
      this.setMoreItemHiddenCount(this._numberOfItems - MIN_VISIBLE_ITEMS);
      this.toggleShrinkFirstItem(true);
    }
  }, {
    key: "initResizeListener",
    value: function initResizeListener() {
      this._resizeObserver.observe(this._container);
    }
  }, {
    key: "resetState",
    value: function resetState() {
      this._numberOfVisibleItems = this._numberOfItems;
      this.toggleShrinkFirstItem(false);
      var itemsNodes = this.getItems(false);
      itemsNodes.forEach(function (itemNode) {
        itemNode.removeAttribute('hidden');
      });
    }
  }, {
    key: "rerender",
    value: function rerender() {
      this.recalculateVisibleItems();
    }
  }, {
    key: "setItemsContainer",
    value: function setItemsContainer(items) {
      var _this2 = this;
      var fragment = document.createDocumentFragment();
      items.forEach(function (item) {
        var filledItem = Object.entries(item).reduce(function (acc, _ref) {
          var _ref2 = _slicedToArray(_ref, 2),
            key = _ref2[0],
            value = _ref2[1];
          var pattern = "{{ ".concat(key, " }}");
          var escapedValue = (0, escape_1.escapeHTMLAttribute)(value);
          return acc.replaceAll(pattern, function () {
            return escapedValue;
          });
        }, _this2._templates.item);
        var container = document.createElement('div');
        container.innerHTML = filledItem;
        if (container.firstElementChild) {
          fragment.append(container.firstElementChild);
        }
      });
      // Needs to use type assertion here as cloneNode returns a Node type https://github.com/microsoft/TypeScript/issues/283
      this._moreItemNode = this._moreItemNode.cloneNode(true); // eslint-disable-line @typescript-eslint/no-unsafe-type-assertion
      fragment.append(this._moreItemNode);
      this._itemsNode.innerHTML = '';
      this._itemsNode.appendChild(fragment);
      this._numberOfItems = items.length;
    }
  }, {
    key: "setItemsContainerWidth",
    value: function setItemsContainerWidth() {
      var overflowListWidth = this._container.clientWidth;
      this._itemsNode.style.width = "".concat(overflowListWidth, "px");
    }
  }, {
    key: "setItems",
    value: function setItems(items) {
      this.setItemsContainer(items);
      this.setItemsContainerWidth();
      this.resetState();
      this.rerender();
    }
  }, {
    key: "init",
    value: function init() {
      _superPropGet(OverflowList, "init", this, 3)([]);
      this.initResizeListener();
      this.setItemsContainerWidth();
      this.rerender();
    }
  }]);
}(partials_1.Base);
exports.OverflowList = OverflowList;

/***/ }),

/***/ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/helpers/object.instances.ts":
/*!********************************************************************************************************!*\
  !*** ./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/helpers/object.instances.ts ***!
  \********************************************************************************************************/
/***/ (function(__unused_webpack_module, exports) {

"use strict";


Object.defineProperty(exports, "__esModule", ({
  value: true
}));
exports.hasInstance = exports.clearInstance = exports.getInstance = exports.setInstance = void 0;
var setInstance = function setInstance(domElement, instance) {
  if (domElement.idsInstance) {
    throw new Error('Instance for this DOM element already exists!');
  }
  domElement.idsInstance = instance; // eslint-disable-line no-param-reassign
  domElement.ibexaInstance = instance; // eslint-disable-line no-param-reassign
};
exports.setInstance = setInstance;
var hasInstance = function hasInstance(domElement) {
  return !!domElement.idsInstance;
};
exports.hasInstance = hasInstance;
var getInstance = function getInstance(domElement) {
  if (domElement.idsInstance) {
    return domElement.idsInstance;
  }
  throw new Error("Instance for this DOM element doesn't exists!");
};
exports.getInstance = getInstance;
var clearInstance = function clearInstance(domElement) {
  delete domElement.idsInstance; // eslint-disable-line no-param-reassign
};
exports.clearInstance = clearInstance;

/***/ }),

/***/ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/partials/base.ts":
/*!*********************************************************************************************!*\
  !*** ./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/partials/base.ts ***!
  \*********************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {

"use strict";


function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function _classCallCheck(a, n) { if (!(a instanceof n)) throw new TypeError("Cannot call a class as a function"); }
function _defineProperties(e, r) { for (var t = 0; t < r.length; t++) { var o = r[t]; o.enumerable = o.enumerable || !1, o.configurable = !0, "value" in o && (o.writable = !0), Object.defineProperty(e, _toPropertyKey(o.key), o); } }
function _createClass(e, r, t) { return r && _defineProperties(e.prototype, r), t && _defineProperties(e, t), Object.defineProperty(e, "prototype", { writable: !1 }), e; }
function _defineProperty(e, r, t) { return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, { value: t, enumerable: !0, configurable: !0, writable: !0 }) : e[r] = t, e; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == _typeof(i) ? i : i + ""; }
function _toPrimitive(t, r) { if ("object" != _typeof(t) || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r || "default"); if ("object" != _typeof(i)) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }
Object.defineProperty(exports, "__esModule", ({
  value: true
}));
exports.Base = void 0;
var object_instances_1 = __webpack_require__(/*! ../helpers/object.instances */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/helpers/object.instances.ts");
var Base = /*#__PURE__*/function () {
  function Base(container) {
    _classCallCheck(this, Base);
    _defineProperty(this, "_container", void 0);
    this._container = container;
    (0, object_instances_1.setInstance)(container, this);
  }
  return _createClass(Base, [{
    key: "getContainer",
    value: function getContainer() {
      return this._container;
    }
  }, {
    key: "reinit",
    value: function reinit() {
      // to be overridden in subclasses if needed
    }
  }, {
    key: "init",
    value: function init() {
      this._container.setAttribute('data-ids-initialized', 'true');
      this._container.dispatchEvent(new CustomEvent(Base.EVENTS.INITIALIZED, {
        detail: {
          component: this
        }
      }));
    }
  }]);
}();
_defineProperty(Base, "EVENTS", {
  INITIALIZED: 'ids:component:initialized'
});
exports.Base = Base;

/***/ }),

/***/ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/partials/base_choice_input.ts":
/*!**********************************************************************************************************!*\
  !*** ./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/partials/base_choice_input.ts ***!
  \**********************************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {

"use strict";


function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function _defineProperties(e, r) { for (var t = 0; t < r.length; t++) { var o = r[t]; o.enumerable = o.enumerable || !1, o.configurable = !0, "value" in o && (o.writable = !0), Object.defineProperty(e, _toPropertyKey(o.key), o); } }
function _createClass(e, r, t) { return r && _defineProperties(e.prototype, r), t && _defineProperties(e, t), Object.defineProperty(e, "prototype", { writable: !1 }), e; }
function _classCallCheck(a, n) { if (!(a instanceof n)) throw new TypeError("Cannot call a class as a function"); }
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
exports.BaseChoiceInput = void 0;
var base_1 = __webpack_require__(/*! ./base */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/partials/base.ts");
var BaseChoiceInput = /*#__PURE__*/function (_base_1$Base) {
  function BaseChoiceInput(inputElement) {
    var _this;
    _classCallCheck(this, BaseChoiceInput);
    _this = _callSuper(this, BaseChoiceInput, [inputElement]);
    _defineProperty(_this, "_inputElement", void 0);
    _this._inputElement = inputElement;
    return _this;
  }
  _inherits(BaseChoiceInput, _base_1$Base);
  return _createClass(BaseChoiceInput);
}(base_1.Base);
exports.BaseChoiceInput = BaseChoiceInput;

/***/ }),

/***/ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/partials/base_dropdown/base_dropdown.ts":
/*!********************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/partials/base_dropdown/base_dropdown.ts ***!
  \********************************************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {

"use strict";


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
exports.BaseDropdown = exports.flattenDropdownEntries = exports.isDropdownItemGroup = void 0;
var index_1 = __webpack_require__(/*! @popperjs/core/index */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/index.js");
var base_1 = __webpack_require__(/*! ../base */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/partials/base.ts");
var expander_1 = __webpack_require__(/*! ../../components/expander */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/expander.ts");
var input_text_1 = __webpack_require__(/*! ../../components/input_text */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/input_text/index.ts");
var Keyboard_1 = __webpack_require__(/*! ../../utils/Keyboard */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/utils/Keyboard.ts");
var dom_1 = __webpack_require__(/*! ../../utils/dom */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/utils/dom.ts");
var utils_1 = __webpack_require__(/*! ./utils */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/partials/base_dropdown/utils.ts");
var isDropdownItemGroup = function isDropdownItemGroup(entry) {
  return 'items' in entry && Array.isArray(entry.items);
};
exports.isDropdownItemGroup = isDropdownItemGroup;
var flattenDropdownEntries = function flattenDropdownEntries(entries) {
  return entries.flatMap(function (entry) {
    return (0, exports.isDropdownItemGroup)(entry) ? (0, exports.flattenDropdownEntries)(entry.items) : [entry];
  });
};
exports.flattenDropdownEntries = flattenDropdownEntries;
var MAX_VISIBLE_ITEMS_DEFAULT = 10;
var NEXT_ITEM_OFFSET = 1;
var PREVIOUS_ITEM_OFFSET = -1;
var POPPER_OFFSET = 4;
var VIEWPORT_MARGIN = 16;
var BaseDropdown = /*#__PURE__*/function (_base_1$Base) {
  function BaseDropdown(container) {
    var _itemsContainerNode$q, _this$_container$quer, _this$_container$quer2;
    var _this;
    _classCallCheck(this, BaseDropdown);
    _this = _callSuper(this, BaseDropdown, [container]);
    _defineProperty(_this, "_expanderInstance", void 0);
    _defineProperty(_this, "_searchInstance", void 0);
    _defineProperty(_this, "_itemsContainerNode", void 0);
    _defineProperty(_this, "_itemsNode", void 0);
    _defineProperty(_this, "_noResultsNode", void 0);
    _defineProperty(_this, "_placeholderNode", void 0);
    _defineProperty(_this, "_searchNode", void 0);
    _defineProperty(_this, "_searchWidgetNode", void 0);
    _defineProperty(_this, "_selectionInfoNode", void 0);
    _defineProperty(_this, "_selectionInfoItemsNode", void 0);
    _defineProperty(_this, "_sourceNode", void 0);
    _defineProperty(_this, "_widgetNode", void 0);
    _defineProperty(_this, "_templates", {});
    _defineProperty(_this, "_itemsMap", new Map());
    _defineProperty(_this, "_entries", []);
    _defineProperty(_this, "_groupIdPrefix", void 0);
    _defineProperty(_this, "_isExpanded", false);
    _defineProperty(_this, "_keyboard", new Keyboard_1.Keyboard());
    _defineProperty(_this, "_itemsContainerPopperInstance", null);
    _defineProperty(_this, "clickOutsideItemsContainerHandler", function (event) {
      if (event.target instanceof Node && !_this._widgetNode.contains(event.target) && !_this._itemsContainerNode.contains(event.target)) {
        _this.toggleItemsContainer(false);
      }
    });
    var itemsContainerNode = _this._container.querySelector('.ids-dropdown__items-container');
    var itemsNode = itemsContainerNode === null || itemsContainerNode === void 0 ? void 0 : itemsContainerNode.querySelector('.ids-dropdown__items');
    var groupIdPrefix = itemsNode === null || itemsNode === void 0 ? void 0 : itemsNode.dataset.groupIdPrefix;
    var noResultsNode = (_itemsContainerNode$q = itemsContainerNode === null || itemsContainerNode === void 0 ? void 0 : itemsContainerNode.querySelector('.ids-dropdown__no-results')) !== null && _itemsContainerNode$q !== void 0 ? _itemsContainerNode$q : null;
    var searchNode = _this._container.querySelector('.ids-dropdown__search');
    var searchWidgetNode = searchNode === null || searchNode === void 0 ? void 0 : searchNode.querySelector('.ids-input-text');
    var sourceNode = _this._container.querySelector('.ids-dropdown__source');
    var _this$resolveWidgetNo = _this.resolveWidgetNodes(),
      placeholderNode = _this$resolveWidgetNo.placeholderNode,
      selectionInfoItemsNode = _this$resolveWidgetNo.selectionInfoItemsNode,
      selectionInfoNode = _this$resolveWidgetNo.selectionInfoNode,
      togglerNode = _this$resolveWidgetNo.togglerNode,
      widgetNode = _this$resolveWidgetNo.widgetNode;
    if (!itemsContainerNode || !itemsNode || !groupIdPrefix || !searchNode || !searchWidgetNode || !sourceNode) {
      throw new Error('Dropdown: Required elements are missing in the container.');
    }
    _this._expanderInstance = togglerNode ? new expander_1.Expander(togglerNode) : null;
    _this._searchInstance = new input_text_1.InputTextInput(searchWidgetNode);
    _this._itemsContainerNode = itemsContainerNode;
    _this._itemsNode = itemsNode;
    _this._groupIdPrefix = groupIdPrefix;
    _this._noResultsNode = noResultsNode;
    _this._placeholderNode = placeholderNode;
    _this._searchNode = searchNode;
    _this._searchWidgetNode = searchWidgetNode;
    _this._selectionInfoNode = selectionInfoNode;
    _this._selectionInfoItemsNode = selectionInfoItemsNode;
    _this._sourceNode = sourceNode;
    _this._widgetNode = widgetNode;
    _this._templates = {
      group: (_this$_container$quer = _this._container.querySelector('template.ids-dropdown__template[data-id="group"]')) !== null && _this$_container$quer !== void 0 ? _this$_container$quer : undefined,
      item: (_this$_container$quer2 = _this._container.querySelector('template.ids-dropdown__template[data-id="item"]')) !== null && _this$_container$quer2 !== void 0 ? _this$_container$quer2 : undefined
    };
    _this._entries = _this.getEntriesFromNodes();
    _this.setItemsMapFromItems((0, exports.flattenDropdownEntries)(_this._entries));
    _this.toggleItemsContainer = _this.toggleItemsContainer.bind(_this);
    return _this;
  }
  /******* DOM management ********/
  _inherits(BaseDropdown, _base_1$Base);
  return _createClass(BaseDropdown, [{
    key: "resolveWidgetNodes",
    value: function resolveWidgetNodes() {
      var togglerNode = this._container.querySelector('.ids-expander');
      var widgetNode = this._container.querySelector('.ids-dropdown__widget');
      var selectionInfoNode = this._container.querySelector('.ids-dropdown__selection-info');
      var placeholderNode = selectionInfoNode === null || selectionInfoNode === void 0 ? void 0 : selectionInfoNode.querySelector('.ids-dropdown__placeholder');
      var selectionInfoItemsNode = selectionInfoNode === null || selectionInfoNode === void 0 ? void 0 : selectionInfoNode.querySelector('.ids-dropdown__selection-info-items');
      if (!togglerNode || !widgetNode || !selectionInfoNode || !placeholderNode || !selectionInfoItemsNode) {
        throw new Error('Dropdown: Required elements are missing in the container.');
      }
      return {
        placeholderNode: placeholderNode,
        selectionInfoItemsNode: selectionInfoItemsNode,
        selectionInfoNode: selectionInfoNode,
        togglerNode: togglerNode,
        widgetNode: widgetNode
      };
    }
  }, {
    key: "createItemNode",
    value: function createItemNode(item, template) {
      var listItem = template.cloneNode(true);
      if (!(listItem instanceof HTMLLIElement)) {
        return null;
      }
      listItem.dataset.id = item.id;
      listItem.dataset.label = item.label;
      var itemContent = this.getItemContent(item, listItem);
      if (itemContent instanceof NodeList) {
        listItem.innerHTML = '';
        Array.from(itemContent).forEach(function (childNode) {
          listItem.appendChild(childNode);
        });
      } else {
        listItem.textContent = itemContent;
      }
      return listItem;
    }
  }, {
    key: "createGroupNode",
    value: function createGroupNode(group, groupId, itemTemplate) {
      var _this$_templates$grou;
      if ((0, exports.flattenDropdownEntries)(group.items).length === 0) {
        return null;
      }
      var groupNode = (_this$_templates$grou = this._templates.group) === null || _this$_templates$grou === void 0 || (_this$_templates$grou = _this$_templates$grou.content.querySelector('li')) === null || _this$_templates$grou === void 0 ? void 0 : _this$_templates$grou.cloneNode(true);
      var groupLabelNode = groupNode instanceof HTMLLIElement ? groupNode.querySelector('.ids-dropdown__group-label') : null;
      var groupItemsNode = groupNode instanceof HTMLLIElement ? groupNode.querySelector('.ids-dropdown__group-items') : null;
      if (!(groupNode instanceof HTMLLIElement) || !groupLabelNode || !groupItemsNode) {
        throw new Error('Dropdown: Group template is missing in the container.');
      }
      groupNode.setAttribute('aria-labelledby', groupId);
      if (group.id !== undefined) {
        groupNode.dataset.groupId = group.id;
      }
      groupLabelNode.id = groupId;
      groupLabelNode.textContent = group.label;
      groupItemsNode.replaceChildren.apply(groupItemsNode, _toConsumableArray(this.createEntriesNodes(group.items, groupId, itemTemplate)));
      return groupNode;
    }
  }, {
    key: "createEntriesNodes",
    value: function createEntriesNodes(entries, idPrefix, itemTemplate) {
      var _this2 = this;
      return entries.reduce(function (entriesNodes, entry, index) {
        var _entry$id;
        var entryNode = (0, exports.isDropdownItemGroup)(entry) ? _this2.createGroupNode(entry, "".concat(idPrefix, "-").concat((_entry$id = entry.id) !== null && _entry$id !== void 0 ? _entry$id : "group-".concat(index.toString())), itemTemplate) : _this2.createItemNode(entry, itemTemplate);
        if (entryNode) {
          entriesNodes.push(entryNode);
        }
        return entriesNodes;
      }, []);
    }
  }, {
    key: "setItemsContainer",
    value: function setItemsContainer() {
      var _this$_templates$item, _this$_itemsNode;
      var template = (_this$_templates$item = this._templates.item) === null || _this$_templates$item === void 0 ? void 0 : _this$_templates$item.content.querySelector('li');
      if (!template) {
        throw new Error('DropdownSingleInput: Item template is missing in the container.');
      }
      (_this$_itemsNode = this._itemsNode).replaceChildren.apply(_this$_itemsNode, _toConsumableArray(this.createEntriesNodes(this._entries, this._groupIdPrefix, template)));
      this.initItems();
    }
  }, {
    key: "toggleSearchVisibility",
    value: function toggleSearchVisibility() {
      var maxVisibleItemsString = this._itemsNode.dataset.maxVisibleItems;
      var maxVisibleItems = maxVisibleItemsString ? parseInt(maxVisibleItemsString, 10) : MAX_VISIBLE_ITEMS_DEFAULT;
      var shouldBeVisible = this._itemsMap.size > maxVisibleItems;
      if (shouldBeVisible) {
        this._searchNode.removeAttribute('hidden');
      } else {
        this._searchNode.setAttribute('hidden', '');
      }
    }
    /******* Items management ********/
  }, {
    key: "getItemContent",
    value: function getItemContent(item, listItem) {
      var placeholders = {
        '{{ id }}': item.id,
        '{{ label }}': item.label
      };
      var itemContent = (0, dom_1.createNodesFromTemplate)(listItem.innerHTML, placeholders);
      return itemContent instanceof NodeList ? itemContent : item.label;
    }
  }, {
    key: "getItemsNodes",
    value: function getItemsNodes() {
      return _toConsumableArray(this._itemsNode.querySelectorAll('.ids-dropdown__item'));
    }
  }, {
    key: "getVisibleItemsNodes",
    value: function getVisibleItemsNodes() {
      return this.getItemsNodes().filter(function (itemNode) {
        return !itemNode.hasAttribute('hidden');
      });
    }
  }, {
    key: "getGroupsNodes",
    value: function getGroupsNodes() {
      return _toConsumableArray(this._itemsNode.querySelectorAll('.ids-dropdown__group'));
    }
  }, {
    key: "getEntriesFromNodes",
    value: function getEntriesFromNodes() {
      return this.getEntriesFromList(this._itemsNode);
    }
  }, {
    key: "getEntriesFromList",
    value: function getEntriesFromList(listNode) {
      var _this3 = this;
      return _toConsumableArray(listNode.children).reduce(function (entries, node) {
        if (!(node instanceof HTMLLIElement)) {
          return entries;
        }
        if (node.classList.contains('ids-dropdown__group')) {
          var _labelNode$textConten, _labelNode$textConten2;
          var labelNode = node.querySelector(':scope > .ids-dropdown__group-label');
          var groupItemsNode = node.querySelector(':scope > .ids-dropdown__group-items');
          var items = groupItemsNode ? _this3.getEntriesFromList(groupItemsNode) : [];
          entries.push({
            id: node.dataset.groupId,
            items: items,
            label: (_labelNode$textConten = labelNode === null || labelNode === void 0 || (_labelNode$textConten2 = labelNode.textContent) === null || _labelNode$textConten2 === void 0 ? void 0 : _labelNode$textConten2.trim()) !== null && _labelNode$textConten !== void 0 ? _labelNode$textConten : ''
          });
          return entries;
        }
        var item = _this3.getItemFromNode(node);
        if (item) {
          entries.push(item);
        }
        return entries;
      }, []);
    }
  }, {
    key: "getItemFromNode",
    value: function getItemFromNode(itemNode) {
      var _itemNode$dataset = itemNode.dataset,
        id = _itemNode$dataset.id,
        label = _itemNode$dataset.label;
      if (id === undefined || label === undefined) {
        return;
      }
      return {
        id: id,
        label: label
      };
    }
  }, {
    key: "getItemById",
    value: function getItemById() {
      var id = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : '';
      return this._itemsMap.get(id);
    }
  }, {
    key: "setItemsMapFromNodes",
    value: function setItemsMapFromNodes(itemsNodes) {
      var _this4 = this;
      this._itemsMap.clear();
      itemsNodes.forEach(function (itemNode) {
        var item = _this4.getItemFromNode(itemNode);
        if (item) {
          _this4._itemsMap.set(item.id, item);
        }
      });
    }
  }, {
    key: "setItemsMapFromItems",
    value: function setItemsMapFromItems(items) {
      var _this5 = this;
      this._itemsMap.clear();
      items.forEach(function (item) {
        _this5._itemsMap.set(item.id, item);
      });
    }
  }, {
    key: "setItems",
    value: function setItems(entries) {
      this._entries = entries;
      this.setItemsMapFromItems((0, exports.flattenDropdownEntries)(entries));
      this.setItemsContainer();
      this.setSource();
      this.toggleSearchVisibility();
    }
    /******* Dropdown view management ********/
  }, {
    key: "isSearchVisible",
    value: function isSearchVisible() {
      return !this._searchNode.hasAttribute('hidden');
    }
  }, {
    key: "focusFirstFocusableNode",
    value: function focusFirstFocusableNode() {
      var _this$getVisibleItems;
      if (this.isSearchVisible()) {
        this._searchInstance.getInputElement().focus();
        return;
      }
      (_this$getVisibleItems = this.getVisibleItemsNodes().at(0)) === null || _this$getVisibleItems === void 0 || _this$getVisibleItems.focus();
    }
  }, {
    key: "filterFunction",
    value: function filterFunction(item, query) {
      return item.label.toLowerCase().includes(query.toLowerCase());
    }
  }, {
    key: "searchItems",
    value: function searchItems(query) {
      var _this6 = this,
        _this$_noResultsNode;
      var itemsNodes = this.getItemsNodes();
      itemsNodes.forEach(function (itemNode) {
        var _itemNode$dataset$id;
        var item = _this6.getItemById((_itemNode$dataset$id = itemNode.dataset.id) !== null && _itemNode$dataset$id !== void 0 ? _itemNode$dataset$id : '');
        var isVisible = item ? _this6.filterFunction(item, query) : false;
        if (isVisible) {
          itemNode.removeAttribute('hidden');
        } else {
          itemNode.setAttribute('hidden', '');
        }
      });
      this.getGroupsNodes().forEach(function (groupNode) {
        var hasVisibleItem = _toConsumableArray(groupNode.querySelectorAll('.ids-dropdown__item')).some(function (itemNode) {
          return !itemNode.hasAttribute('hidden');
        });
        groupNode.toggleAttribute('hidden', !hasVisibleItem);
      });
      var hasVisibleItems = this.getVisibleItemsNodes().length > 0;
      (_this$_noResultsNode = this._noResultsNode) === null || _this$_noResultsNode === void 0 || _this$_noResultsNode.toggleAttribute('hidden', query === '' || hasVisibleItems);
      if (this._isExpanded) {
        var _this$_itemsContainer;
        this.updateItemsNodeHeight();
        void ((_this$_itemsContainer = this._itemsContainerPopperInstance) === null || _this$_itemsContainer === void 0 ? void 0 : _this$_itemsContainer.update());
      }
    }
  }, {
    key: "getNaturalItemsContainerHeight",
    value: function getNaturalItemsContainerHeight() {
      this._itemsNode.style.removeProperty('height');
      return this._itemsContainerNode.offsetHeight;
    }
  }, {
    key: "calculateItemsNodeHeight",
    value: function calculateItemsNodeHeight() {
      var naturalItemsContainerHeight = this.getNaturalItemsContainerHeight();
      var availableSpace = (0, utils_1.getBottomAndTopAvailableSpace)(this._widgetNode);
      var availableHeight = (0, utils_1.getBetterFittingPlacementHeight)(naturalItemsContainerHeight, availableSpace);
      var nextHeight = (0, utils_1.getItemsHeight)(availableHeight, {
        itemsContainer: this._itemsContainerNode,
        itemsList: this._itemsNode
      });
      return nextHeight;
    }
  }, {
    key: "updateItemsNodeHeight",
    value: function updateItemsNodeHeight() {
      var nextHeight = this.calculateItemsNodeHeight();
      this._itemsNode.style.height = "".concat(Math.max(nextHeight, 0), "px");
    }
  }, {
    key: "toggleItemsContainer",
    value: function toggleItemsContainer(nextIsExpanded) {
      var _this$_expanderInstan;
      var isExpanded = nextIsExpanded !== null && nextIsExpanded !== void 0 ? nextIsExpanded : !this._isExpanded;
      (_this$_expanderInstan = this._expanderInstance) === null || _this$_expanderInstan === void 0 || _this$_expanderInstan.toggleIsExpanded(isExpanded);
      this._isExpanded = isExpanded;
      if (isExpanded) {
        var _this$_itemsContainer2;
        var _this$_widgetNode$get = this._widgetNode.getBoundingClientRect(),
          widgetLeft = _this$_widgetNode$get.left;
        var availableWidth = document.documentElement.clientWidth - widgetLeft - VIEWPORT_MARGIN;
        this._itemsContainerNode.style.minWidth = "".concat(this._widgetNode.offsetWidth.toString(), "px");
        this._itemsContainerNode.style.setProperty('--ids-dropdown-available-width', "".concat(availableWidth.toString(), "px"));
        this._itemsContainerNode.removeAttribute('hidden');
        this._itemsContainerNode.style.setProperty('visibility', 'hidden');
        this.updateItemsNodeHeight();
        this._itemsContainerNode.style.removeProperty('visibility');
        this.focusFirstFocusableNode();
        document.addEventListener('click', this.clickOutsideItemsContainerHandler);
        void ((_this$_itemsContainer2 = this._itemsContainerPopperInstance) === null || _this$_itemsContainer2 === void 0 ? void 0 : _this$_itemsContainer2.update());
      } else {
        this._itemsContainerNode.setAttribute('hidden', '');
        this._itemsNode.style.removeProperty('height');
        this._searchInstance.changeValue('');
        document.removeEventListener('click', this.clickOutsideItemsContainerHandler);
      }
    }
    /******* Initializers ********/
  }, {
    key: "initExpander",
    value: function initExpander() {
      var _this$_expanderInstan2,
        _this7 = this;
      (_this$_expanderInstan2 = this._expanderInstance) === null || _this$_expanderInstan2 === void 0 || _this$_expanderInstan2.init();
      this._widgetNode.addEventListener('click', function () {
        _this7.toggleItemsContainer(!_this7._isExpanded);
      });
    }
  }, {
    key: "getRecalculateHeightModifier",
    value: function getRecalculateHeightModifier() {
      var _this8 = this;
      return {
        enabled: true,
        fn: function fn(_ref) {
          var state = _ref.state;
          var isHidden = state.elements.popper.hasAttribute('hidden');
          if (isHidden) {
            return;
          }
          _this8.updateItemsNodeHeight();
        },
        name: 'recalculateHeight',
        phase: 'write'
      };
    }
  }, {
    key: "getHideOutsideViewportModifier",
    value: function getHideOutsideViewportModifier() {
      var _this9 = this;
      return {
        enabled: true,
        fn: function fn(_ref2) {
          var state = _ref2.state;
          var isHidden = state.elements.popper.hasAttribute('hidden');
          if (isHidden) {
            return;
          }
          var _this9$_widgetNode$ge = _this9._widgetNode.getBoundingClientRect(),
            referenceTop = _this9$_widgetNode$ge.top,
            referenceBottom = _this9$_widgetNode$ge.bottom;
          var _window = window,
            windowHeight = _window.innerHeight;
          if (referenceBottom < 0 || referenceTop > windowHeight) {
            _this9.toggleItemsContainer(false);
          }
        },
        name: 'hideOutsideViewport',
        phase: 'main'
      };
    }
  }, {
    key: "initItemsContainer",
    value: function initItemsContainer() {
      var popperConfig = {
        modifiers: [{
          name: 'offset',
          options: {
            offset: [0, POPPER_OFFSET]
          }
        }, this.getRecalculateHeightModifier(), this.getHideOutsideViewportModifier()],
        placement: 'bottom-start',
        strategy: 'fixed'
      };
      this._itemsContainerPopperInstance = (0, index_1.createPopper)(this._widgetNode, this._itemsContainerNode, popperConfig);
    }
  }, {
    key: "initItems",
    value: function initItems() {
      var _this0 = this;
      var items = this.getItemsNodes();
      items.forEach(function (item) {
        item.addEventListener('click', _this0.onItemClick);
      });
    }
  }, {
    key: "initSearch",
    value: function initSearch() {
      var _this1 = this;
      this._searchInstance.init();
      var searchInput = this._searchInstance.getInputElement();
      searchInput.addEventListener('input', function () {
        _this1.searchItems(searchInput.value);
      });
    }
  }, {
    key: "initKeyboardWidgetOpenEvent",
    value: function initKeyboardWidgetOpenEvent() {
      var _this10 = this;
      if (this._widgetNode instanceof HTMLButtonElement) {
        return;
      }
      this._keyboard.bindKey(['Enter', ' '], function (event) {
        event.preventDefault();
        _this10.toggleItemsContainer();
      }, this._widgetNode);
    }
  }, {
    key: "initKeyboardDropdownSelectEvent",
    value: function initKeyboardDropdownSelectEvent() {
      var _this11 = this;
      this._keyboard.bindKey(['Enter', ' '], function (event) {
        var activeElement = window.document.activeElement;
        if (_this11._isExpanded && activeElement !== null && activeElement !== void 0 && activeElement.classList.contains('ids-dropdown__item') && activeElement instanceof HTMLElement) {
          event.preventDefault();
          activeElement.click();
        }
      }, this._itemsContainerNode);
    }
  }, {
    key: "initKeyboardDropdownCloseEvent",
    value: function initKeyboardDropdownCloseEvent() {
      var _this12 = this;
      this._keyboard.bindKey(['Escape'], function (event) {
        if (_this12._isExpanded) {
          event.preventDefault();
          _this12.toggleItemsContainer(false);
          _this12._widgetNode.focus();
        }
      }, this._itemsContainerNode);
    }
  }, {
    key: "moveFocusBetweenItems",
    value: function moveFocusBetweenItems(event, isMovingDown) {
      var activeElement = window.document.activeElement;
      if (!this._isExpanded || !(activeElement instanceof HTMLLIElement) || !activeElement.classList.contains('ids-dropdown__item')) {
        return;
      }
      var visibleItemsNodes = this.getVisibleItemsNodes();
      var offset = isMovingDown ? NEXT_ITEM_OFFSET : PREVIOUS_ITEM_OFFSET;
      var nextItemIndex = visibleItemsNodes.indexOf(activeElement) + offset;
      var nextItemNode = nextItemIndex >= 0 ? visibleItemsNodes.at(nextItemIndex) : undefined;
      if (nextItemNode) {
        event.preventDefault();
        nextItemNode.focus();
      }
    }
  }, {
    key: "initKeyboardDropdownMoveEvents",
    value: function initKeyboardDropdownMoveEvents() {
      var _this13 = this;
      this._keyboard.bindKey(['ArrowDown'], function (event) {
        _this13.moveFocusBetweenItems(event, true);
      }, this._itemsContainerNode);
      this._keyboard.bindKey(['ArrowUp'], function (event) {
        _this13.moveFocusBetweenItems(event, false);
      }, this._itemsContainerNode);
    }
  }, {
    key: "initKeyboard",
    value: function initKeyboard() {
      this.initKeyboardWidgetOpenEvent();
      this.initKeyboardDropdownSelectEvent();
      this.initKeyboardDropdownCloseEvent();
      this.initKeyboardDropdownMoveEvents();
    }
  }, {
    key: "init",
    value: function init() {
      this.initExpander();
      this.initItemsContainer();
      this.initItems();
      this.initSearch();
      this.initKeyboard();
      _superPropGet(BaseDropdown, "init", this, 3)([]);
    }
  }]);
}(base_1.Base);
exports.BaseDropdown = BaseDropdown;

/***/ }),

/***/ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/partials/base_dropdown/index.ts":
/*!************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/partials/base_dropdown/index.ts ***!
  \************************************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {

"use strict";


var __createBinding = this && this.__createBinding || (Object.create ? function (o, m, k, k2) {
  if (k2 === undefined) k2 = k;
  var desc = Object.getOwnPropertyDescriptor(m, k);
  if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
    desc = {
      enumerable: true,
      get: function get() {
        return m[k];
      }
    };
  }
  Object.defineProperty(o, k2, desc);
} : function (o, m, k, k2) {
  if (k2 === undefined) k2 = k;
  o[k2] = m[k];
});
var __exportStar = this && this.__exportStar || function (m, exports) {
  for (var p in m) if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports, p)) __createBinding(exports, m, p);
};
Object.defineProperty(exports, "__esModule", ({
  value: true
}));
__exportStar(__webpack_require__(/*! ./base_dropdown */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/partials/base_dropdown/base_dropdown.ts"), exports);

/***/ }),

/***/ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/partials/base_dropdown/utils.ts":
/*!************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/partials/base_dropdown/utils.ts ***!
  \************************************************************************************************************/
/***/ (function(__unused_webpack_module, exports) {

"use strict";


Object.defineProperty(exports, "__esModule", ({
  value: true
}));
exports.getItemsHeight = exports.getBetterFittingPlacementHeight = exports.getBottomAndTopAvailableSpace = void 0;
var getBottomAndTopAvailableSpace = function getBottomAndTopAvailableSpace(referenceElement) {
  var _window = window,
    windowHeight = _window.innerHeight;
  var _referenceElement$get = referenceElement.getBoundingClientRect(),
    referenceTop = _referenceElement$get.top,
    referenceBottom = _referenceElement$get.bottom;
  return {
    bottom: windowHeight - referenceBottom,
    top: referenceTop
  };
};
exports.getBottomAndTopAvailableSpace = getBottomAndTopAvailableSpace;
var getBetterFittingPlacementHeight = function getBetterFittingPlacementHeight(currentHeight, _ref) {
  var top = _ref.top,
    bottom = _ref.bottom;
  if (bottom < currentHeight && top < currentHeight) {
    return Math.max(top, bottom);
  }
  return currentHeight;
};
exports.getBetterFittingPlacementHeight = getBetterFittingPlacementHeight;
var getItemsHeight = function getItemsHeight(availableHeight, _ref2) {
  var itemsContainer = _ref2.itemsContainer,
    itemsList = _ref2.itemsList;
  var _window$getComputedSt = window.getComputedStyle(itemsContainer),
    itemsMarginTop = _window$getComputedSt.marginTop,
    itemsMarginBottom = _window$getComputedSt.marginBottom;
  var _itemsContainer$getBo = itemsContainer.getBoundingClientRect(),
    itemsContainerTop = _itemsContainer$getBo.top,
    itemsContainerBottom = _itemsContainer$getBo.bottom;
  var _itemsList$getBoundin = itemsList.getBoundingClientRect(),
    itemsTop = _itemsList$getBoundin.top,
    itemsBottom = _itemsList$getBoundin.bottom;
  var topHeight = parseInt(itemsMarginTop, 10) + (itemsTop - itemsContainerTop);
  var bottomHeight = parseInt(itemsMarginBottom, 10) + (itemsContainerBottom - itemsBottom);
  var calculatedAvailableHeight = availableHeight - topHeight - bottomHeight;
  return calculatedAvailableHeight;
};
exports.getItemsHeight = getItemsHeight;

/***/ }),

/***/ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/partials/base_field.ts":
/*!***************************************************************************************************!*\
  !*** ./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/partials/base_field.ts ***!
  \***************************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {

"use strict";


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
exports.BaseField = void 0;
var base_1 = __webpack_require__(/*! ./base */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/partials/base.ts");
var helper_text_1 = __webpack_require__(/*! ../components/helper_text */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/helper_text.ts");
var label_1 = __webpack_require__(/*! ../components/label */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/label.ts");
var ValidatorManager_1 = __importDefault(__webpack_require__(/*! ../validators/ValidatorManager */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/validators/ValidatorManager.ts"));
var BaseField = /*#__PURE__*/function (_base_1$Base) {
  function BaseField(container) {
    var _this;
    _classCallCheck(this, BaseField);
    _this = _callSuper(this, BaseField, [container]);
    _defineProperty(_this, "_labelInstance", null);
    _defineProperty(_this, "_helperTextInstance", null);
    _defineProperty(_this, "_validatorManager", void 0);
    _defineProperty(_this, "_hasError", false);
    _defineProperty(_this, "_errorMessage", '');
    var labelContainer = _this._container.querySelector('.ids-label');
    if (labelContainer) {
      _this._labelInstance = new label_1.Label(labelContainer);
    }
    var helperTextContainer = _this._container.querySelector('.ids-helper-text');
    if (helperTextContainer) {
      _this._helperTextInstance = new helper_text_1.HelperText(helperTextContainer);
    }
    _this._validatorManager = new ValidatorManager_1.default();
    return _this;
  }
  _inherits(BaseField, _base_1$Base);
  return _createClass(BaseField, [{
    key: "setHasError",
    value: function setHasError(value) {
      if (this._hasError === value) {
        return;
      }
      this._hasError = value;
      if (this._labelInstance) {
        this._labelInstance.setHasError(value);
      }
      if (this._helperTextInstance) {
        this._helperTextInstance.setHasError(value);
      }
    }
  }, {
    key: "getHasError",
    value: function getHasError() {
      return this._hasError;
    }
  }, {
    key: "setErrorMessage",
    value: function setErrorMessage(value) {
      if (this._errorMessage === value) {
        return;
      }
      this._errorMessage = value;
      if (this._helperTextInstance) {
        if (this._hasError) {
          this._helperTextInstance.setMessage(value);
        } else {
          this._helperTextInstance.changeToDefaultMessage();
        }
      }
    }
  }, {
    key: "initChildren",
    value: function initChildren() {
      var _this$_labelInstance, _this$_helperTextInst;
      (_this$_labelInstance = this._labelInstance) === null || _this$_labelInstance === void 0 || _this$_labelInstance.init();
      (_this$_helperTextInst = this._helperTextInstance) === null || _this$_helperTextInst === void 0 || _this$_helperTextInst.init();
    }
  }, {
    key: "init",
    value: function init() {
      _superPropGet(BaseField, "init", this, 3)([]);
      this.initChildren();
    }
  }]);
}(base_1.Base);
exports.BaseField = BaseField;

/***/ }),

/***/ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/partials/base_inputs_list.ts":
/*!*********************************************************************************************************!*\
  !*** ./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/partials/base_inputs_list.ts ***!
  \*********************************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {

"use strict";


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
exports.BaseInputsList = void 0;
var base_field_1 = __webpack_require__(/*! ./base_field */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/partials/base_field.ts");
var BaseInputsList = /*#__PURE__*/function (_base_field_1$BaseFie) {
  function BaseInputsList() {
    _classCallCheck(this, BaseInputsList);
    return _callSuper(this, BaseInputsList, arguments);
  }
  _inherits(BaseInputsList, _base_field_1$BaseFie);
  return _createClass(BaseInputsList);
}(base_field_1.BaseField);
exports.BaseInputsList = BaseInputsList;

/***/ }),

/***/ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/partials/index.ts":
/*!**********************************************************************************************!*\
  !*** ./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/partials/index.ts ***!
  \**********************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {

"use strict";


var __createBinding = this && this.__createBinding || (Object.create ? function (o, m, k, k2) {
  if (k2 === undefined) k2 = k;
  var desc = Object.getOwnPropertyDescriptor(m, k);
  if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
    desc = {
      enumerable: true,
      get: function get() {
        return m[k];
      }
    };
  }
  Object.defineProperty(o, k2, desc);
} : function (o, m, k, k2) {
  if (k2 === undefined) k2 = k;
  o[k2] = m[k];
});
var __exportStar = this && this.__exportStar || function (m, exports) {
  for (var p in m) if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports, p)) __createBinding(exports, m, p);
};
Object.defineProperty(exports, "__esModule", ({
  value: true
}));
__exportStar(__webpack_require__(/*! ./base */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/partials/base.ts"), exports);
__exportStar(__webpack_require__(/*! ./base_choice_input */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/partials/base_choice_input.ts"), exports);
__exportStar(__webpack_require__(/*! ./base_dropdown */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/partials/base_dropdown/index.ts"), exports);
__exportStar(__webpack_require__(/*! ./base_field */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/partials/base_field.ts"), exports);
__exportStar(__webpack_require__(/*! ./base_inputs_list */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/partials/base_inputs_list.ts"), exports);

/***/ }),

/***/ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/utils/Keyboard.ts":
/*!**********************************************************************************************!*\
  !*** ./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/utils/Keyboard.ts ***!
  \**********************************************************************************************/
/***/ (function(__unused_webpack_module, exports) {

"use strict";


function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function _classCallCheck(a, n) { if (!(a instanceof n)) throw new TypeError("Cannot call a class as a function"); }
function _defineProperties(e, r) { for (var t = 0; t < r.length; t++) { var o = r[t]; o.enumerable = o.enumerable || !1, o.configurable = !0, "value" in o && (o.writable = !0), Object.defineProperty(e, _toPropertyKey(o.key), o); } }
function _createClass(e, r, t) { return r && _defineProperties(e.prototype, r), t && _defineProperties(e, t), Object.defineProperty(e, "prototype", { writable: !1 }), e; }
function _defineProperty(e, r, t) { return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, { value: t, enumerable: !0, configurable: !0, writable: !0 }) : e[r] = t, e; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == _typeof(i) ? i : i + ""; }
function _toPrimitive(t, r) { if ("object" != _typeof(t) || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r || "default"); if ("object" != _typeof(i)) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }
Object.defineProperty(exports, "__esModule", ({
  value: true
}));
exports.Keyboard = void 0;
var Keyboard = /*#__PURE__*/function () {
  function Keyboard() {
    _classCallCheck(this, Keyboard);
    _defineProperty(this, "_listenersSignalsMap", new Map());
  }
  return _createClass(Keyboard, [{
    key: "getKey",
    value: function getKey(key, target) {
      return {
        key: key,
        target: target !== null && target !== void 0 ? target : window
      };
    }
  }, {
    key: "bindKey",
    value: function bindKey(keys, callback, node) {
      var _this = this;
      var listenerElement = node !== null && node !== void 0 ? node : window;
      keys.forEach(function (key) {
        var listenerKey = _this.getKey(key, listenerElement);
        var handleKeyDown = function handleKeyDown(event) {
          if (event instanceof KeyboardEvent && event.key === key) {
            callback(event);
          }
        };
        listenerElement.addEventListener('keydown', handleKeyDown);
        _this._listenersSignalsMap.set(listenerKey, handleKeyDown);
      });
    }
  }]);
}();
exports.Keyboard = Keyboard;

/***/ }),

/***/ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/utils/dom.ts":
/*!*****************************************************************************************!*\
  !*** ./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/utils/dom.ts ***!
  \*****************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {

"use strict";


function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t.return && (u = t.return(), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }
Object.defineProperty(exports, "__esModule", ({
  value: true
}));
exports.createNodesFromTemplate = void 0;
var escape_1 = __webpack_require__(/*! @ids-core/helpers/escape */ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/ids-core/dist/helpers/escape.js");
var createNodesFromTemplate = function createNodesFromTemplate(template, placeholders) {
  var container = document.createElement('div');
  var result = template;
  Object.entries(placeholders).forEach(function (_ref) {
    var _ref2 = _slicedToArray(_ref, 2),
      placeholder = _ref2[0],
      value = _ref2[1];
    var escapedValue = (0, escape_1.escapeHTMLAttribute)(value);
    result = result.replaceAll(placeholder, function () {
      return escapedValue;
    });
  });
  container.innerHTML = result;
  if (container instanceof HTMLElement && container.childNodes.length > 0) {
    return container.childNodes;
  }
  return null;
};
exports.createNodesFromTemplate = createNodesFromTemplate;

/***/ }),

/***/ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/validators/ValidatorManager.ts":
/*!***********************************************************************************************************!*\
  !*** ./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/validators/ValidatorManager.ts ***!
  \***********************************************************************************************************/
/***/ (function(__unused_webpack_module, exports) {

"use strict";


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
function _defineProperty(e, r, t) { return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, { value: t, enumerable: !0, configurable: !0, writable: !0 }) : e[r] = t, e; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == _typeof(i) ? i : i + ""; }
function _toPrimitive(t, r) { if ("object" != _typeof(t) || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r || "default"); if ("object" != _typeof(i)) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }
Object.defineProperty(exports, "__esModule", ({
  value: true
}));
var ValidatorManager = /*#__PURE__*/function () {
  function ValidatorManager() {
    var validators = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : [];
    _classCallCheck(this, ValidatorManager);
    _defineProperty(this, "_validators", void 0);
    this._validators = validators;
  }
  return _createClass(ValidatorManager, [{
    key: "addValidator",
    value: function addValidator(validator) {
      this._validators.push(validator);
    }
  }, {
    key: "removeValidator",
    value: function removeValidator(validator) {
      this._validators = this._validators.filter(function (savedValidator) {
        return savedValidator !== validator;
      });
    }
  }, {
    key: "validate",
    value: function validate(value) {
      var errors = this._validators.reduce(function (errorsAcc, validator) {
        if (!validator.validate(value)) {
          return [].concat(_toConsumableArray(errorsAcc), [validator.getErrorMessage()]);
        }
        return errorsAcc;
      }, []);
      return {
        isValid: !errors.length,
        messages: errors
      };
    }
  }]);
}();
exports["default"] = ValidatorManager;

/***/ })

},
/******/ function(__webpack_require__) { // webpackRuntimeModules
/******/ var __webpack_exec__ = function(moduleId) { return __webpack_require__(moduleId); }
/******/ var __webpack_exports__ = (__webpack_exec__("./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/admin.contenttype.selection.js"), __webpack_exec__("./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/admin.card.toggle.group.js"), __webpack_exec__("./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/admin.contenttype.relation.default.location.js"), __webpack_exec__("./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/admin.contenttype.edit.js"), __webpack_exec__("./vendor/se7enxweb/fieldtype-matrix/src/bundle/Resources/public/js/scripts/admin.contenttype.matrix.js"), __webpack_exec__("./vendor/se7enxweb/ibexa-fieldtype-enhanced-link/bundle/Resources/public/admin/field_definition.js"));
/******/ }
]);