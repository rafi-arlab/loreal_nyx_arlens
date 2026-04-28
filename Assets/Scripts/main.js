//@input Component.ScreenTransform[] texts
//@input float rotationDeg = 8 {"label":"Rotation Compensation (deg)", "hint":"Flip sign if it drifts up instead of down"}
//@input float slideDistance = 0.8 {"label":"Slide Distance"}
//@input float slideDuration = 1.5 {"label":"Slide Duration"}
//@input float staggerDelay = 0.5 {"label":"Stagger Delay"}
//@input float carouseldelay = 0.5 {"label":"Carousel Slide Delay", "hint":"Delay after texts finish sliding out before sliding carousel in"}
//@ui {"widget":"separator"}
//@ui {"widget":"label", "label":"Tap → reset texts → reveal carousel"}
//@input Component.InteractionComponent tapTarget {"label":"Tap Target"}
//@input float textsSlideOutDelay = 0 {"label":"Texts Slide Out Delay", "hint":"Delay after tap before texts begin sliding back"}
//@input Component.ScreenTransform carousel {"label":"Carousel Transform"}
//@input float carouselSlideDuration = 0.8 {"label":"Carousel Slide Duration"}
//@input float carouselOffscreenX = -2.5 {"label":"Carousel Offscreen X", "hint":"Where the carousel sits before sliding in. -2.5 is well off the left edge."}

//@ui {"widget":"separator"}
//@ui {"widget":"label", "label":"Cannon Animation"}
//@input SceneObject product {"label":"Product (Cannon)"}
//@input Component.ScreenTransform mirrorTarget {"label":"Counter-Rotate Target", "hint":"Optional ScreenTransform that rotates opposite to the product during the wiggle"}
//@input float wiggleAmplitude = 15 {"label":"Wiggle Angle (°)", "hint":"Max rotation left/right during the wiggle"}
//@input float wiggleCycles = 3 {"label":"Wiggle Cycles", "hint":"Number of left-right oscillations"}
//@input float wiggleDuration = 0.45 {"label":"Wiggle Duration"}
//@input float compressScale = 0.85 {"label":"Compress Scale"}
//@input float compressBackZ = -0.3 {"label":"Compress Back Distance (Z)", "hint":"How far it pushes back during the squat"}
//@input float compressDuration = 0.18 {"label":"Compress Duration"}
//@input float holdDuration = 0.12 {"label":"Hold Duration", "hint":"Pause between compress and launch — simulates putting in effort"}
//@input float launchUpY = 0.3 {"label":"Launch Up Distance (Y)"}
//@input float launchDuration = 0.3 {"label":"Launch Duration"}

//@ui {"widget":"separator"}
//@ui {"widget":"label", "label":"Optional Slide-Out (after launch, on a target ScreenTransform)"}
//@input Component.ScreenTransform slideTarget {"label":"Slide Target", "hint":"Which ScreenTransform to slide. Leave empty to skip."}
//@input float parkOffsetX = 0 {"label":"Slide X Amount"}
//@input float parkOffsetY = 0 {"label":"Slide Y Amount"}
//@input float parkDelay = 0.1 {"label":"Slide Delay", "hint":"Pause between launch end and slide start"}
//@input float parkDuration = 0.6 {"label":"Slide Duration"}

//@ui {"widget":"separator"}
//@ui {"widget":"label", "label":"Optional zoom blur (during wiggle)"}
//@input Asset.Material blurMaterial {"label":"Blur Material", "hint":"Material with a 0-1 blur factor property"}
//@input string blurPropertyName = "blurAmount" {"label":"Blur Property Name", "showIf":"blurMaterial"}
//@input float blurAmount = 1.0 {"label":"Peak Blur (0-1)", "widget":"slider", "min":0, "max":3, "step":0.01, "showIf":"blurMaterial"}

const rad = script.rotationDeg * Math.PI / 180
const dx = script.slideDistance * Math.cos(rad)
const dy = script.slideDistance * Math.sin(rad)

const originalPositions = []
const slideInTweens = []
let tapped = false
let carouselRestX = 0
let carouselRestY = 0

script.createEvent("OnStartEvent").bind(() => {
    // Capture each text's editor position so we can return to it on tap
    script.texts.forEach((text) => {
        const c = text.anchors.getCenter()
        originalPositions.push({ x: c.x, y: c.y })
    })

    // Capture the carousel's rest position then park it offscreen-left
    if (script.carousel) {
        const c = script.carousel.anchors.getCenter()
        carouselRestX = c.x
        carouselRestY = c.y
        script.carousel.anchors.setCenter(new vec2(script.carouselOffscreenX, carouselRestY))
    }

    // Initial text slide-in (staggered)
    let delay = 0
    script.texts.forEach((text, i) => {
        const orig = originalPositions[i]
        const tw = new global.CustomTween({
            easing: global.Easings.CubicOut,
            duration: script.slideDuration,
            delay: delay,
            onUpdate: (t) => {
                text.anchors.setCenter(new vec2(orig.x + t * dx, orig.y + t * dy))
            }
        })
        tw.start()
        slideInTweens.push(tw)
        delay += script.staggerDelay
    })

    if (script.tapTarget) {
        script.tapTarget.onTap.add(onTap)
    }
})

function onTap() {
    if (tapped) return
    tapped = true

    // Cannon animation on the product (charge → recoil → launch)
    fireCannon()

    // Cancel any in-flight slide-in tweens — taps can land mid-slide-in
    slideInTweens.forEach((tw) => { try { tw.stop() } catch (e) {} })

    // Slide every text back to its original (offscreen) position after the configured delay.
    // Capture the start position inside onStart so it reads the position when the delay ends —
    // otherwise the slide-in tweens we just stopped might still leave anchors in flux.
    script.texts.forEach((text, i) => {
        const orig = originalPositions[i]
        let startX, startY
        new global.CustomTween({
            easing: global.Easings.CubicIn,
            duration: script.slideDuration,
            delay: script.textsSlideOutDelay,
            onStart: () => {
                const c = text.anchors.getCenter()
                startX = c.x
                startY = c.y
            },
            onUpdate: (t) => {
                text.anchors.setCenter(new vec2(
                    startX + t * (orig.x - startX),
                    startY + t * (orig.y - startY)
                ))
            }
        }).start()
    })

    // After the texts have returned, slide the carousel in from offscreen-left
    if (script.carousel) {
        new global.CustomTween({
            easing: global.Easings.CubicOut,
            duration: script.carouselSlideDuration,
            delay: script.textsSlideOutDelay + script.slideDuration + script.carouseldelay,
            onUpdate: (t) => {
                const x = script.carouselOffscreenX + t * (carouselRestX - script.carouselOffscreenX)
                script.carousel.anchors.setCenter(new vec2(x, carouselRestY))
            }
        }).start()
    }
}

// Three-phase cannon animation. Auto-detects ScreenTransform (2D UI) vs Transform (3D).
//   1. Wiggle: rotate left-right with damping (optionally drives a zoom blur material param)
//   2. Compress: scale down + recoil back (down in 2D, -Z in 3D)
//   3. Launch: scale back to 1.0 + move up, return recoil axis to start
function fireCannon() {
    if (!script.product) return

    const screenTr = script.product.getComponent("Component.ScreenTransform")
    const tr = script.product.getTransform()
    const wiggleAmp = script.wiggleAmplitude * Math.PI / 180
    const useBlur = script.blurMaterial && script.blurPropertyName

    // Capture starting state in whichever transform type drives this object
    let startCenter2D, startScale2D, startPos3D, startRot3D, startScale3D
    if (screenTr) {
        const c = screenTr.anchors.getCenter()
        startCenter2D = new vec2(c.x, c.y)
        startScale2D = screenTr.scale
    } else {
        startPos3D = tr.getLocalPosition()
        startRot3D = tr.getLocalRotation()
        startScale3D = tr.getLocalScale()
    }

    const setRotation = (angle) => {
        if (screenTr) {
            screenTr.rotation = quat.angleAxis(angle, vec3.forward())
        } else {
            tr.setLocalRotation(startRot3D.multiply(quat.angleAxis(angle, vec3.up())))
        }
        if (script.mirrorTarget) {
            script.mirrorTarget.rotation = quat.angleAxis(-angle, vec3.forward())
        }
    }
    const setScaleAndOffset = (s, recoilAmount, upAmount) => {
        if (screenTr) {
            screenTr.scale = new vec3(startScale2D.x * s, startScale2D.y * s, startScale2D.z)
            // 2D recoil = move down (negative Y) and launch = up (positive Y)
            screenTr.anchors.setCenter(new vec2(
                startCenter2D.x,
                startCenter2D.y + recoilAmount + upAmount
            ))
        } else {
            tr.setLocalScale(new vec3(startScale3D.x * s, startScale3D.y * s, startScale3D.z * s))
            // 3D recoil = -Z (push away), launch = +Y (rise)
            tr.setLocalPosition(new vec3(
                startPos3D.x,
                startPos3D.y + upAmount,
                startPos3D.z + recoilAmount
            ))
        }
    }

    // PHASE 1 — wiggle (damped sine). Blur uses a trapezoid: fast up, hold at peak, fast down.
    const BLUR_RAMP = 0.15  // first/last 15% of the wiggle = ramp; middle 70% = held at peak
    new global.CustomTween({
        duration: script.wiggleDuration,
        easing: global.Easings.Linear,
        onUpdate: (t) => {
            const angle = Math.sin(t * Math.PI * 2 * script.wiggleCycles) * wiggleAmp * (1 - t)
            setRotation(angle)
            if (useBlur) {
                let blurT
                if (t < BLUR_RAMP) blurT = t / BLUR_RAMP
                else if (t > 1 - BLUR_RAMP) blurT = (1 - t) / BLUR_RAMP
                else blurT = 1
                script.blurMaterial.mainPass[script.blurPropertyName] = blurT * script.blurAmount
            }
        },
        onComplete: () => {
            setRotation(0)
            if (useBlur) script.blurMaterial.mainPass[script.blurPropertyName] = 0
        }
    }).start()

    // PHASE 2 — compress (scale down + recoil)
    new global.CustomTween({
        duration: script.compressDuration,
        delay: script.wiggleDuration,
        easing: global.Easings.CubicIn,
        onUpdate: (t) => {
            const s = 1 + t * (script.compressScale - 1)
            setScaleAndOffset(s, t * script.compressBackZ, 0)
        }
    }).start()

    // PHASE 3 — launch (scale back + rise, recoil eases back to 0).
    // The holdDuration before this is the "winding up effort" beat where the product stays compressed.
    new global.CustomTween({
        duration: script.launchDuration,
        delay: script.wiggleDuration + script.compressDuration + script.holdDuration,
        easing: global.Easings.BackOut,
        onUpdate: (t) => {
            const s = script.compressScale + t * (1 - script.compressScale)
            setScaleAndOffset(s, script.compressBackZ * (1 - t), t * script.launchUpY)
        }
    }).start()

    // PHASE 4 — optional slide-out on a separate ScreenTransform target.
    // Reads the target's anchor center in onStart so the offset adds to its actual position
    // at that moment, regardless of what the cannon did to the product.
    if (script.slideTarget) {
        const slideTr = script.slideTarget
        let fromX, fromY
        new global.CustomTween({
            duration: script.parkDuration,
            delay: script.wiggleDuration + script.compressDuration + script.holdDuration + script.launchDuration + script.parkDelay,
            easing: global.Easings.CubicInOut,
            onStart: () => {
                const c = slideTr.anchors.getCenter()
                fromX = c.x
                fromY = c.y
            },
            onUpdate: (t) => {
                slideTr.anchors.setCenter(new vec2(
                    fromX + t * script.parkOffsetX,
                    fromY + t * script.parkOffsetY
                ))
            }
        }).start()
    }
}
