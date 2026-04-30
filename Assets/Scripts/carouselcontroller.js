//@input Component.ScriptComponent carousel
//@input Component.Image image
//@input Asset.Material butterflymat

//@ui {"widget":"separator"}
//@ui {"widget":"label", "label":"Product Image (crossfade shader)"}
//@input Component.Image extraImage {"label":"Product Image"}
//@input Asset.Texture[] extraTextures {"label":"Product Textures (per index)"}
//@input string prevTexProperty = "previousTexture" {"label":"Prev Texture Property"}
//@input string nextTexProperty = "nextTexture" {"label":"Next Texture Property"}
//@input string crossfadeRatioProperty = "crossfadeRatio" {"label":"Ratio Property"}
//@input float productCrossfadeDuration = 0.4 {"label":"Crossfade Duration"}
//@input float productScalePulse = 0.1 {"label":"Scale Pulse (0-1)", "hint":"How much to scale up at the midpoint of the crossfade. 0=no pulse, 0.1=110% peak, 0.2=120%."}

//@ui {"widget":"separator"}
//@ui {"widget":"label", "label":"Foundation Opacity (per carousel index)"}
//@input float startOpacity = 0.3 {"label":"Start Opacity (index 0)", "widget":"slider", "min":0, "max":1, "step":0.01}
//@input float peakOpacity = 0.5 {"label":"Peak Opacity (middle)", "widget":"slider", "min":0, "max":1, "step":0.01}
//@input float endOpacity = 0.1 {"label":"End Opacity (last index)", "widget":"slider", "min":0, "max":1, "step":0.01}
//@input int peakIndex = 12 {"label":"Peak Index", "hint":"Which carousel index gets peak opacity. Indices below this ramp up from start, above ramp down to end."}

//@ui {"widget":"separator"}
//@ui {"widget":"label", "label":"Product Name (fades on selection switch)"}
//@input Component.Text productNameText {"label":"Product Name Text"}
//@input float productNameFadeDuration = 0.25 {"label":"Fade Duration (each direction)"}

//@ui {"widget":"separator"}
//@ui {"widget":"label", "label":"Trigger on first user selection"}
//@input Component.ScriptComponent[] introScripts {"label":"Intro Animation Scripts", "hint":"Array of IntroToLoopAnimation scripts — play() is called on each one the first time the user selects after the carousel slides in"}
//@input float introScriptStagger = 0.15 {"label":"Stagger Between (s)", "hint":"Delay between each intro script firing"}
//@input Component.ScriptComponent mainScript {"label":"Main Script", "hint":"main.js — its fadeOutHelperImage() is called on first user selection"}
//@input int carouselHintId = 1 {"label":"Carousel Hint ID", "hint":"Hint hidden via global.HideHint on first user selection"}


const PRODUCT_NAMES = [
    "2 FAIR PORCELAIN",
    "5 FAIR IVORY",
    "6 LIGHT",
    "8 VANILLA",
    "9 LIGHT NUDE",
    "11 CLASSIC IVORY",
    "12 NATURAL",
    "13 LIGHT SAND",
    "14 TRUE BEIGE",
    "15 BUFF",
    "16 NATURAL BEIGE",
    "17 MEDIUM OLIVE",
    "19 WARM BEIGE",
    "20 CLASSIC TAN",
    "23 GOLDEN CARAMEL",
    "24 GOLDEN",
    "27 TRUE CARAMEL",
    "29 WARM PECAN",
    "30 LIGHT NUTMEG",
    "32 CAPUCCINO",
    "34 MAHOGANY",
    "35 SOFT MOCHA",
    "39 COCOA",
    "41 WARM WALNUT",
    "43 DEEP EBONY",
    "45 RICH COCOA"
];

var active = false;
var nameTween = null;
var productCrossfadeTween = null;
var lastProductTexture = null;  // tracks the currently-displayed product texture for the next transition
var firstUserSelection = true;
var productBaseScale = null;  // captured once so the scale pulse always re-anchors to the editor scale
var scaleUpTween = null;        // tween that scales up on swipe start
var swipeInProgress = false;    // true between onSwipeStart and the next applyProductCrossfade

script.createEvent("OnStartEvent").bind(() => {
    if (!script.carousel) {
        print("WARNING: CarouselController missing carousel input")
        return
    }
    if (!script.carousel.onSelectionUpdate) {
        print("WARNING: bound script has no onSelectionUpdate (wrong script assigned?)")
        return
    }

    // Swipe-start: ramp the product image up (the "first half" of the pulse)
    if (script.carousel.onSwipeStart && script.carousel.onSwipeStart.add) {
        script.carousel.onSwipeStart.add(() => {
            if (!active) return
            swipeInProgress = true
            startProductScaleUp()
        })
    }

    script.carousel.onSelectionUpdate.add((index, texture, color) => {
        if (!active) return
        applySelection(index, texture, color, true)

        if (firstUserSelection) {
            firstUserSelection = false

            // Hide the carousel hint
            if (global.HideHint) {
                global.HideHint(script.carouselHintId, 0)
                global.HideHint(2, 0)
            }

            // 1. Trigger helper image fade-out immediately
            var fadeOutDuration = 0
            if (script.mainScript && script.mainScript.fadeOutHelperImage) {
                script.mainScript.fadeOutHelperImage()
                fadeOutDuration = script.mainScript.helperFadeInDuration || 0
                print("Helper fade-out started, duration " + fadeOutDuration + "s")
            }

            // 2. After the fade-out completes, fire the intro animations.
            //    Each intro's play() then waits for the texture to hit frame 0 internally.
            print("First user selection — will trigger " + (script.introScripts ? script.introScripts.length : 0) + " intro animation(s) after fade with " + script.introScriptStagger + "s stagger")
            if (script.introScripts) {
                script.introScripts.forEach((s, i) => {
                    if (!s || !s.play) {
                        print("  ! introScripts[" + i + "] missing or has no play()")
                        return
                    }
                    s.onIntroShown = null  // no longer used for fadeout
                    const totalDelay = fadeOutDuration + i * script.introScriptStagger
                    if (totalDelay <= 0) {
                        s.play()
                    } else {
                        new global.CustomTween({
                            name: "introStagger",
                            duration: totalDelay,
                            delay: 0,
                            easing: global.Easings.Linear,
                            onUpdate: () => {},
                            onComplete: () => { s.play() }
                        }).start()
                    }
                })
            }
        }
    })
})

script.activate = function () {
    if (active) {
        print("CarouselController.activate(): already active")
        return
    }
    active = true

    const tex = script.carousel.getSelectedImage && script.carousel.getSelectedImage()
    const color = script.carousel.getSelectedColor && script.carousel.getSelectedColor()
    const idx = script.carousel.getSelected && script.carousel.getSelected()
    print("CarouselController.activate(): firing — index=" + idx + ", tex=" + !!tex + ", color=" + !!color)
    applySelection(typeof idx === "number" ? idx : -1, tex, color, false)
}

function applySelection(index, texture, color, animate) {
    // Carousel-shared image — keeps its baseTex/color from the carousel selection
    if (script.image) {
        if (texture) script.image.mainPass.baseTex = texture
        if (color) script.image.mainPass.baseColor = color
    }
    if (script.butterflymat) {
        script.butterflymat.mainPass.colorTint = color
        script.butterflymat.mainPass.baseColor = color
        script.butterflymat.mainPass.opacityMul = calculateFoundationOpacity(index)
    }
    // Product image — uses crossfade shader
    applyProductCrossfade(index, animate)

    // Product name fade
    applyProductName(index, animate)
}

// Drives the product's crossfade shader: previousTexture / nextTexture / crossfadeRatio.
// `ratio = 0` shows previous, `ratio = 1` shows next. Animates 0→1 to transition.
function applyProductCrossfade(index, animate) {
    if (!script.extraImage || !script.extraTextures) return
    if (index < 0 || index >= script.extraTextures.length) return
    const newTex = script.extraTextures[index]
    if (!newTex) return

    const pass = script.extraImage.mainPass
    const PREV = script.prevTexProperty
    const NEXT = script.nextTexProperty
    const RATIO = script.crossfadeRatioProperty

    // Mid-flight crossfade interrupted: treat current "next" as the arrived state
    if (productCrossfadeTween) {
        try { productCrossfadeTween.stop() } catch (e) {}
        productCrossfadeTween = null
        lastProductTexture = pass[NEXT] || lastProductTexture
    }

    // First apply (activate) — seed both slots to current texture, ratio=0, no animation
    if (!animate || !lastProductTexture) {
        pass[PREV] = newTex
        pass[NEXT] = newTex
        pass[RATIO] = 0
        lastProductTexture = newTex
        print("Crossfade seed: prev=next=" + newTex.name + ", ratio=0")
        return
    }

    // Subsequent change — animate from lastProductTexture → newTex
    pass[PREV] = lastProductTexture
    pass[NEXT] = newTex
    pass[RATIO] = 0
    print("Crossfade: prev=" + lastProductTexture.name + ", next=" + newTex.name + ", ratio 0->1, swipe=" + swipeInProgress)

    // Capture editor-scale once so animations always pivot off the editor pose
    const productSo = script.extraImage.getSceneObject()
    const productScreenTr = productSo.getComponent("Component.ScreenTransform")
    const productTr = productSo.getTransform()
    if (!productBaseScale) {
        productBaseScale = productScreenTr ? productScreenTr.scale : productTr.getLocalScale()
    }
    const baseS = productBaseScale
    const pulse = script.productScalePulse || 0

    // Cancel any in-flight scale-up tween so we own the scale during crossfade
    if (scaleUpTween) { try { scaleUpTween.stop() } catch (e) {}  scaleUpTween = null }

    // Read current scale multiplier (1 if at rest, ~1+pulse if scaled up from a swipe)
    const currentScale = productScreenTr ? productScreenTr.scale : productTr.getLocalScale()
    const startMul = (baseS.x !== 0) ? (currentScale.x / baseS.x) : 1
    const fromSwipe = swipeInProgress
    swipeInProgress = false  // consume the flag

    productCrossfadeTween = new global.CustomTween({
        name: "productCrossfade",
        duration: script.productCrossfadeDuration,
        delay: 0,
        easing: global.Easings.Linear,
        onUpdate: (t) => {
            pass[RATIO] = t
            // Choose scale curve based on whether this came from a swipe or a tap.
            // Swipe path: linear scale-down from current (already up) → 1.0
            // Tap path:   bell curve 1.0 → 1+pulse → 1.0 (original behavior)
            var scaleMul
            if (fromSwipe) {
                scaleMul = startMul + t * (1 - startMul)
            } else {
                scaleMul = 1 + pulse * Math.sin(t * Math.PI)
            }
            const newScale = new vec3(baseS.x * scaleMul, baseS.y * scaleMul, baseS.z)
            if (productScreenTr) {
                productScreenTr.scale = newScale
            } else {
                productTr.setLocalScale(newScale)
            }
        },
        onComplete: () => {
            pass[PREV] = newTex
            pass[NEXT] = newTex
            pass[RATIO] = 0
            if (productScreenTr) {
                productScreenTr.scale = baseS
            } else {
                productTr.setLocalScale(baseS)
            }
            lastProductTexture = newTex
            productCrossfadeTween = null
        }
    })
    productCrossfadeTween.start()
}

// Scales the product image UP from rest (or current scale) to (1 + pulse) when a swipe starts.
// The crossfade path then scales it back down to 1 when the selection settles.
function startProductScaleUp() {
    if (!script.extraImage) return
    const productSo = script.extraImage.getSceneObject()
    const productScreenTr = productSo.getComponent("Component.ScreenTransform")
    const productTr = productSo.getTransform()
    if (!productBaseScale) {
        productBaseScale = productScreenTr ? productScreenTr.scale : productTr.getLocalScale()
    }
    const baseS = productBaseScale
    const pulse = script.productScalePulse || 0
    const targetMul = 1 + pulse

    // Read current scale to start the ramp from wherever we are now (no jump)
    const currentScale = productScreenTr ? productScreenTr.scale : productTr.getLocalScale()
    const startMul = (baseS.x !== 0) ? (currentScale.x / baseS.x) : 1

    if (scaleUpTween) { try { scaleUpTween.stop() } catch (e) {} }
    scaleUpTween = new global.CustomTween({
        name: "productScaleUp",
        duration: 0.2,
        delay: 0,
        easing: global.Easings.QuadraticOut,
        onUpdate: (t) => {
            const scaleMul = startMul + t * (targetMul - startMul)
            const newScale = new vec3(baseS.x * scaleMul, baseS.y * scaleMul, baseS.z)
            if (productScreenTr) {
                productScreenTr.scale = newScale
            } else {
                productTr.setLocalScale(newScale)
            }
        }
    })
    scaleUpTween.start()
}

function applyProductName(index, animate) {
    if (!script.productNameText) return
    if (index < 0 || index >= PRODUCT_NAMES.length) return
    const newName = PRODUCT_NAMES[index] || ""

    if (nameTween) { try { nameTween.stop() } catch (e) {} nameTween = null }

    const dur = script.productNameFadeDuration

    if (!animate) {
        script.productNameText.text = newName
        nameTween = new global.CustomTween({
            duration: dur,
            easing: global.Easings.Linear,
            onUpdate: (t) => setTextAlpha(script.productNameText, t)
        })
        nameTween.start()
        return
    }

    nameTween = new global.CustomTween({
        duration: dur,
        easing: global.Easings.Linear,
        onUpdate: (t) => setTextAlpha(script.productNameText, 1 - t),
        onComplete: () => {
            script.productNameText.text = newName
            nameTween = new global.CustomTween({
                duration: dur,
                easing: global.Easings.Linear,
                onUpdate: (t) => setTextAlpha(script.productNameText, t)
            })
            nameTween.start()
        }
    })
    nameTween.start()
}

function setTextAlpha(textComp, a) {
    if (!textComp || !textComp.textFill) return
    const c = textComp.textFill.color
    textComp.textFill.color = new vec4(c.r, c.g, c.b, a)
}

// Foundation opacity ramps by carousel index:
//   index 0           → startOpacity
//   index = peakIndex → peakOpacity
//   index = last      → endOpacity
// Linearly interpolated on each side of the peak.
function calculateFoundationOpacity(index) {
    if (typeof index !== "number" || index < 0) return script.peakOpacity

    const total = PRODUCT_NAMES.length
    const peak = script.peakIndex
    const last = total - 1

    if (index <= peak) {
        const t = peak > 0 ? index / peak : 0
        return script.startOpacity + t * (script.peakOpacity - script.startOpacity)
    } else {
        const denom = last - peak
        const t = denom > 0 ? (index - peak) / denom : 0
        return script.peakOpacity + t * (script.endOpacity - script.peakOpacity)
    }
}

function colorString(c) {
    const r255 = Math.round(c.r * 255)
    const g255 = Math.round(c.g * 255)
    const b255 = Math.round(c.b * 255)
    return "rgb(" + r255 + ", " + g255 + ", " + b255 + ") = (" +
           c.r.toFixed(2) + ", " + c.g.toFixed(2) + ", " + c.b.toFixed(2) + ")"
}
