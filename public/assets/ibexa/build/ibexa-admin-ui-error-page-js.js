"use strict";
(self["webpackChunk"] = self["webpackChunk"] || []).push([["ibexa-admin-ui-error-page-js"],{

/***/ "./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/createPopper.js":
/*!*****************************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui-assets/src/bundle/Resources/public/vendors/@popperjs/core/lib/createPopper.js ***!
  \*****************************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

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

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/admin.error.page.js":
/*!**********************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/admin.error.page.js ***!
  \**********************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _ibexa_design_system_src_bundle_Resources_public_ts_components_alert__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @ibexa-design-system/src/bundle/Resources/public/ts/components/alert */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/alert.ts");
/* harmony import */ var _helpers_notification_helper__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./helpers/notification.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/notification.helper.js");
function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t.return && (u = t.return(), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }
;

(function (doc) {
  var notificationsContainer = doc.querySelector('.ibexa-notifications-container');
  var notifications = JSON.parse(notificationsContainer.dataset.notifications);
  var addNotification = function addNotification(_ref) {
    var detail = _ref.detail;
    var label = detail.label,
      message = detail.message;
    var notificationNode = (0,_helpers_notification_helper__WEBPACK_IMPORTED_MODULE_1__.appendNotification)(notificationsContainer, {
      label: label,
      message: message
    });
    new _ibexa_design_system_src_bundle_Resources_public_ts_components_alert__WEBPACK_IMPORTED_MODULE_0__.Alert(notificationNode).init();
  };
  Object.entries(notifications).forEach(function (_ref2) {
    var _ref3 = _slicedToArray(_ref2, 2),
      label = _ref3[0],
      messages = _ref3[1];
    messages.forEach(function (message) {
      return addNotification({
        detail: {
          label: label,
          message: message
        }
      });
    });
  });
  doc.body.addEventListener('ibexa-notify', addNotification, false);
})(window.document);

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

/***/ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/notification.helper.js":
/*!*********************************************************************************************************!*\
  !*** ./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/notification.helper.js ***!
  \*********************************************************************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   appendNotification: function() { return /* binding */ appendNotification; },
/* harmony export */   showErrorNotification: function() { return /* binding */ showErrorNotification; },
/* harmony export */   showInfoNotification: function() { return /* binding */ showInfoNotification; },
/* harmony export */   showNotification: function() { return /* binding */ showNotification; },
/* harmony export */   showSuccessNotification: function() { return /* binding */ showSuccessNotification; },
/* harmony export */   showWarningNotification: function() { return /* binding */ showWarningNotification; }
/* harmony export */ });
/* harmony import */ var _context_helper__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./context.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/context.helper.js");
/* harmony import */ var _text_helper__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./text.helper */ "./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/helpers/text.helper.ts");


var NOTIFICATION_INFO_LABEL = 'info';
var NOTIFICATION_SUCCESS_LABEL = 'success';
var NOTIFICATION_WARNING_LABEL = 'warning';
var NOTIFICATION_ERROR_LABEL = 'error';

/**
 * Returns the notification template rendered for a given label
 *
 * @function getNotificationTemplate
 * @param {HTMLElement} container notifications container
 * @param {String} label
 * @returns {String}
 */
var getNotificationTemplate = function getNotificationTemplate(container, label) {
  var _container$dataset$te;
  var templateName = "template".concat(label.charAt(0).toUpperCase()).concat(label.slice(1));
  return (_container$dataset$te = container.dataset[templateName]) !== null && _container$dataset$te !== void 0 ? _container$dataset$te : container.dataset.templateInfo;
};

/**
 * Renders a notification from the container's template and appends it to the container
 *
 * @function appendNotification
 * @param {HTMLElement} container notifications container
 * @param {Object} config
 * @param {String} config.label
 * @param {String} config.message message to escape and render
 * @param {Function} [config.onShow] called with the notification node before it is appended, so it can still
 *                                   be modified (e.g. markup injected into the message, a custom icon)
 *                                   without flickering
 * @returns {HTMLElement} appended notification node
 */
var appendNotification = function appendNotification(container, _ref) {
  var label = _ref.label,
    message = _ref.message,
    onShow = _ref.onShow;
  var wrapper = document.createElement('div');
  var notification = getNotificationTemplate(container, label).replace('{{ message }}', function () {
    return (0,_text_helper__WEBPACK_IMPORTED_MODULE_1__.escapeHTML)(message);
  });
  wrapper.insertAdjacentHTML('beforeend', notification);
  var notificationNode = wrapper.querySelector('.ids-alert');
  onShow === null || onShow === void 0 || onShow(notificationNode);
  container.append(notificationNode);
  return notificationNode;
};

/**
 * Dispatches notification event
 *
 * @function showNotification
 * @param {Object} detail
 * @param {String} detail.message
 * @param {String} detail.label
 * @param {Function} [detail.onShow] to be called with the notification Node before it is shown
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
 * @param {Function} [onShow] to be called with the notification Node before it is shown
 */
var showInfoNotification = function showInfoNotification(message, onShow) {
  return showNotification({
    message: message,
    label: NOTIFICATION_INFO_LABEL,
    onShow: onShow
  });
};

/**
 * Dispatches success notification event
 *
 * @function showSuccessNotification
 * @param {String} message
 * @param {Function} [onShow] to be called with the notification Node before it is shown
 */
var showSuccessNotification = function showSuccessNotification(message, onShow) {
  return showNotification({
    message: message,
    label: NOTIFICATION_SUCCESS_LABEL,
    onShow: onShow
  });
};

/**
 * Dispatches warning notification event
 *
 * @function showWarningNotification
 * @param {String} message
 * @param {Function} [onShow] to be called with the notification Node before it is shown
 */
var showWarningNotification = function showWarningNotification(message, onShow) {
  return showNotification({
    message: message,
    label: NOTIFICATION_WARNING_LABEL,
    onShow: onShow
  });
};

/**
 * Dispatches error notification event
 *
 * @function showErrorNotification
 * @param {(string | Error)} error
 * @param {Function} [onShow] to be called with the notification Node before it is shown
 */
var showErrorNotification = function showErrorNotification(error, onShow) {
  var isErrorObj = error instanceof Error;
  var message = isErrorObj ? error.message : error;
  showNotification({
    message: message,
    label: NOTIFICATION_ERROR_LABEL,
    onShow: onShow
  });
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

/***/ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/alert.ts":
/*!************************************************************************************************!*\
  !*** ./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/alert.ts ***!
  \************************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {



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
exports.Alert = void 0;
var partials_1 = __webpack_require__(/*! ../partials */ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/partials/index.ts");
var EVENT_DISMISS_BEFORE = 'ids:alert:dismiss:before';
var EVENT_DISMISS_AFTER = 'ids:alert:dismiss:after';
var Alert = /*#__PURE__*/function (_partials_1$Base) {
  function Alert(container) {
    var _this;
    _classCallCheck(this, Alert);
    _this = _callSuper(this, Alert, [container]);
    _defineProperty(_this, "closeBtn", void 0);
    _this.closeBtn = _this._container.querySelector('.ids-alert__close-btn');
    return _this;
  }
  _inherits(Alert, _partials_1$Base);
  return _createClass(Alert, [{
    key: "handleCloseClick",
    value: function handleCloseClick(event) {
      event.stopPropagation();
      this.dismiss();
    }
  }, {
    key: "dismiss",
    value: function dismiss() {
      var dismissBeforeEvent = new CustomEvent(EVENT_DISMISS_BEFORE, {
        cancelable: true,
        detail: {
          component: this
        }
      });
      this._container.dispatchEvent(dismissBeforeEvent);
      if (dismissBeforeEvent.defaultPrevented) {
        return;
      }
      this._container.remove();
      this._container.dispatchEvent(new CustomEvent(EVENT_DISMISS_AFTER, {
        detail: {
          component: this
        }
      }));
    }
  }, {
    key: "initCloseBtn",
    value: function initCloseBtn() {
      var _this$closeBtn;
      (_this$closeBtn = this.closeBtn) === null || _this$closeBtn === void 0 || _this$closeBtn.addEventListener('click', this.handleCloseClick.bind(this));
    }
  }, {
    key: "init",
    value: function init() {
      _superPropGet(Alert, "init", this, 3)([]);
      this.initCloseBtn();
    }
  }]);
}(partials_1.Base);
exports.Alert = Alert;

/***/ }),

/***/ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/expander.ts":
/*!***************************************************************************************************!*\
  !*** ./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/components/expander.ts ***!
  \***************************************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {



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

/***/ "./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/helpers/object.instances.ts":
/*!********************************************************************************************************!*\
  !*** ./vendor/se7enxweb/design-system-twig/src/bundle/Resources/public/ts/helpers/object.instances.ts ***!
  \********************************************************************************************************/
/***/ (function(__unused_webpack_module, exports) {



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
/******/ var __webpack_exports__ = (__webpack_exec__("./vendor/se7enxweb/admin-ui/src/bundle/Resources/public/js/scripts/admin.error.page.js"));
/******/ }
]);