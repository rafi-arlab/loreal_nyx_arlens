//@input Component.ScreenTransform[] texts
//@input float rotationDeg = 8 {"label":"Rotation Compensation (deg)", "hint":"Flip sign if it drifts up instead of down"}
//@input float slideDistance = 0.8 {"label":"Slide Distance"}
//@input float slideDuration = 1.5 {"label":"Slide Duration"}
//@input float staggerDelay = 0.5 {"label":"Stagger Delay"}
//@input float carouseldelay = 0.5 {"label":"Carousel Slide Delay", "hint":"Delay after texts finish sliding out before sliding carousel in"}
//@input int introHintId = 0 {"label":"Intro Hint ID", "hint":"Hint to show via global.ShowHint after the texts finish sliding in"}
//@input int carouselHintId = 1 {"label":"Carousel Hint ID", "hint":"Hint to show after the carousel finishes sliding in (hidden when user makes a selection)"}
//@ui {"widget":"separator"}
//@ui {"widget":"label", "label":"Tap → reset texts → reveal carousel"}
//@input Component.InteractionComponent tapTarget {"label":"Tap Target"}
//@input float textsSlideOutDelay = 0 {"label":"Texts Slide Out Delay", "hint":"Delay after tap before texts begin sliding back"}
//@input Component.ScreenTransform carousel {"label":"Carousel Transform"}
//@input Component.ScriptComponent carouselScript {"label":"Carousel Script", "hint":"The Image Carousel script — used to toggle interaction during slide-in"}
//@input Component.ScriptComponent carouselControllerScript {"label":"Carousel Controller", "hint":"The carouselcontroller.js script — activated when slide-in completes so selections start applying"}
//@input int carouselDefaultIndex = 7 {"label":"Default Selected Index", "hint":"Which item to select when the carousel finishes sliding in. -1 to skip and use whatever the carousel was on (typically 0)."}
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
//@ui {"widget":"label", "label":"Projectile Prefabs (shoot out of the bottle on launch)"}
//@input Asset.ObjectPrefab projectilePrefab {"label":"Projectile Prefab"}
//@input SceneObject projectileSpawnParent {"label":"Spawn Parent", "hint":"Empty SceneObject placed at the bottle's mouth — prefabs spawn here"}
//@input float projectileOffsetX = 0 {"label":"Spawn Offset X", "hint":"Nudge spawn point — useful for centering on the bottle tip"}
//@input float projectileOffsetY = 0 {"label":"Spawn Offset Y"}
//@input int projectileCount = 10 {"label":"Spawn Count"}
//@input float projectileSpread = 90 {"label":"Spread Angle (°)", "hint":"Outer cone width. Each prefab fires somewhere between MinAngle and ±this/2."}
//@input float projectileMinAngle = 20 {"label":"Min Angle (°)", "hint":"Center-excluded cone — no prefab fires within this angle of straight up. Creates the left/right split."}
//@input float projectileShootDistance = 0.5 {"label":"Shoot Distance (avg)"}
//@input float projectileDistanceVariation = 0.4 {"label":"Distance Variation (0-1)", "hint":"Random distance per prefab. 0.4 = 60%–140% of avg, gives the arc-like spread."}
//@input float projectileShootDuration = 0.35 {"label":"Shoot Duration"}
//@input float projectileMinScale = 0.7 {"label":"Min Scale", "hint":"Smallest size a prefab can spawn at"}
//@input float projectileMaxScale = 1.3 {"label":"Max Scale", "hint":"Largest size a prefab can spawn at. Each prefab picks a random size between Min and Max."}
//@input float projectileFadeDelay = 0.2 {"label":"Fade Delay", "hint":"How long the prefab holds visible after parking"}
//@input float projectileFadeDuration = 0.5 {"label":"Fade Duration"}
//@input float projectileSpawnStagger = 0.03 {"label":"Spawn Stagger (s)"}

//@ui {"widget":"separator"}
//@ui {"widget":"label", "label":"Optional Slide-Out (after launch, on a target ScreenTransform)"}
//@input Component.ScreenTransform slideTarget {"label":"Slide Target", "hint":"Which ScreenTransform to slide. Leave empty to skip."}
//@input float parkOffsetX = 0 {"label":"Slide X Amount"}
//@input float parkOffsetY = 0 {"label":"Slide Y Amount"}
//@input float parkDelay = 0.1 {"label":"Slide Delay", "hint":"Pause between launch end and slide start"}
//@input float parkDuration = 0.6 {"label":"Slide Duration"}

//@ui {"widget":"separator"}
//@ui {"widget":"label", "label":"Helper Image (fades in after bottle slides out)"}
//@input Component.Image helperImage {"label":"Helper Image"}
//@input float helperFadeInDelay = 0.1 {"label":"Fade In Delay", "hint":"Pause after the bottle slide finishes before this image starts fading in"}
//@input float helperFadeInDuration = 0.5 {"label":"Fade In Duration"}

//@ui {"widget":"separator"}
//@ui {"widget":"label", "label":"Post-Launch Animations (enable SceneObjects after bottle launches)"}
//@input SceneObject postLaunchObject1 {"label":"Animation Object 1", "hint":"Slides off-screen (+X) while playing"}
//@input SceneObject postLaunchObject2 {"label":"Animation Object 2", "hint":"Slides in from +X to its rest position while playing"}
//@input SceneObject postLaunchObject1Sync {"label":"Animation Object 1 Sync", "hint":"Slides identically to Object 1 (e.g., silhouette butterfly)"}
//@input float postLaunchDelay = 0.05 {"label":"Delay After Launch"}
//@input float postLaunchStagger = 0.15 {"label":"Stagger Between Objects"}
//@input float postLaunchSlideDistance1 = 1.0 {"label":"Object 1 Slide-Off Distance (X)", "hint":"How far Object 1 (and its sync) slide in +X over the slide duration"}
//@input float postLaunchSlideDistance2 = 1.0 {"label":"Object 2 Slide-In Distance (X)", "hint":"How far +X Object 2 starts off, slides back to its rest position"}
//@input float postLaunchSlideDuration1 = 0.8 {"label":"Object 1 Slide Duration", "hint":"How long Object 1 (and its sync) take to slide off"}
//@input float postLaunchSlideDuration2 = 0.8 {"label":"Object 2 Slide Duration", "hint":"How long Object 2 takes to slide in"}
//@input SceneObject postLaunchObject2HeadAttachTarget {"label":"Object 2 Head Attach Target", "hint":"Head-tracked SceneObject Object 2 will snap to at the end of its slide-in. Leave empty to keep Object 2 in its original parent."}
//@input vec3 postLaunchObject2HeadAttachOffset = {0, 0, 70} {"label":"Object 2 Head Attach Offset", "hint":"Local position relative to the attach target. Use Z=70+ to place it in front of the head, away from the face."}

//@ui {"widget":"separator"}
//@ui {"widget":"label", "label":"Object 2 Second Animation (different clip on AnimationPlayer)"}
//@input Component.AnimationPlayer postLaunchObject2Player {"label":"Animation Player", "hint":"The AnimationPlayer on Object 2 holding the clips"}
//@input int postLaunchObject2NextClipIndex = 1 {"label":"Next Clip Index", "hint":"Index of the second clip to play (0 or 1)"}
//@input int postLaunchObject2FirstClipIndex = 0 {"label":"First Clip Index", "hint":"Index of the first clip — gets stopped before the second starts. Set to -1 to skip stopping."}
//@input float postLaunchObject2AnimDuration = 2.0 {"label":"First Animation Duration (s)", "hint":"How long the first animation runs. Second starts this many seconds after Object 2 begins."}
//@input float postLaunchObject2NextExtraDelay = 0 {"label":"Extra Delay Before Second"}

//@ui {"widget":"separator"}
//@ui {"widget":"label", "label":"Optional zoom blur (during wiggle)"}
//@input Asset.Material blurMaterial {"label":"Blur Material", "hint":"Material with a 0-1 blur factor property"}
//@input string blurPropertyName = "blurAmount" {"label":"Blur Property Name", "showIf":"blurMaterial"}
//@input float blurAmount = 1.0 {"label":"Peak Blur (0-1)", "widget":"slider", "min":0, "max":3, "step":0.01, "showIf":"blurMaterial"}

//@ui {"widget":"separator"}
//@ui {"widget":"label", "label":"Trail Blur Fade (after butterfly shoots out)"}
//@input Asset.Material trailBlurMaterial {"label":"Trail Blur Material"}
//@input string trailBlurProperty = "blurFactor" {"label":"Blur Property Name"}
//@input Asset.Material trailFadeMaterial {"label":"Trail Fade Material", "hint":"Optional second material — its baseColor alpha fades to 0 at the same time as the blur"}
//@input string trailFadeColorProperty = "baseColor" {"label":"Color Property Name", "hint":"Property holding the vec4 color whose alpha is faded"}
//@input float trailBlurDelay = 0.1 {"label":"Delay After Launch", "hint":"Seconds after the bottle launches before the blur starts fading to 0"}
//@input float trailBlurFadeDuration = 0.5 {"label":"Fade Duration", "hint":"How long the blur takes to reach 0"}

const rad = script.rotationDeg * Math.PI / 180
const dx = script.slideDistance * Math.cos(rad)
const dy = script.slideDistance * Math.sin(rad)

const originalPositions = []
const slideInTweens = []
let tapped = false
let carouselRestX = 0
let carouselRestY = 0
const postLaunchRestPos = { obj1: null, obj2: null, obj1Sync: null, obj3: null }

script.createEvent("OnStartEvent").bind(() => {
    // Capture each text's editor position so we can return to it on tap
    script.texts.forEach((text) => {
        const c = text.anchors.getCenter()
        originalPositions.push({ x: c.x, y: c.y })
    })

    // Hide the helper image at start — it'll fade in after the bottle slides out
    if (script.helperImage) {
        const c = script.helperImage.mainPass.baseColor
        script.helperImage.mainPass.baseColor = new vec4(c.r, c.g, c.b, 0)
    }

    // Capture each post-launch object's rest position BEFORE disabling. Once disabled+re-enabled,
    // the AnimationMixer may have moved them, so getLocalPosition() at slide-time would be wrong.
    if (script.postLaunchObject1) {
        postLaunchRestPos.obj1 = script.postLaunchObject1.getTransform().getLocalPosition()
        script.postLaunchObject1.enabled = false
    }
    if (script.postLaunchObject2) {
        postLaunchRestPos.obj2 = script.postLaunchObject2.getTransform().getLocalPosition()
        script.postLaunchObject2.enabled = false
    }
    if (script.postLaunchObject1Sync) {
        postLaunchRestPos.obj1Sync = script.postLaunchObject1Sync.getTransform().getLocalPosition()
        script.postLaunchObject1Sync.enabled = false
    }

    // Capture the carousel's rest position, park it offscreen-left, and disable its SceneObject.
    // Disabling the SceneObject is the most reliable way to kill all interactions while it's
    // hidden — disableInteraction() alone may leave the InteractionComponent area still capturing taps.
    if (script.carousel) {
        const c = script.carousel.anchors.getCenter()
        carouselRestX = c.x
        carouselRestY = c.y
        script.carousel.anchors.setCenter(new vec2(script.carouselOffscreenX, carouselRestY))
        script.carousel.getSceneObject().enabled = false
    }
    if (script.carouselScript && script.carouselScript.disableInteraction) {
        script.carouselScript.disableInteraction()
    }

    // Initial text slide-in (staggered)
    let delay = 0
    script.texts.forEach((text, i) => {
        const orig = originalPositions[i]
        const isLast = (i === script.texts.length - 1)
        const tw = new global.CustomTween({
            easing: global.Easings.CubicOut,
            duration: script.slideDuration,
            delay: delay,
            onUpdate: (t) => {
                text.anchors.setCenter(new vec2(orig.x + t * dx, orig.y + t * dy))
            },
            onComplete: isLast ? () => {
                if (global.ShowHint) {
                    global.ShowHint(script.introHintId, 0, () => {
                        script.tapTarget.enabled = true
                    })
                } else {
                    print("WARNING: global.ShowHint not available — make sure HintsManager is loaded")
                }
            } : undefined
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
    global.HideHint(script.introHintId)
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
            onStart: () => {
                // Enable the SceneObject right when the slide-in begins so it becomes visible
                script.carousel.getSceneObject().enabled = true
                if (script.carouselDefaultIndex >= 0 && script.carouselScript && script.carouselScript.setSelected) {
                    script.carouselScript.setSelected(script.carouselDefaultIndex, false)
                }
            },
            onUpdate: (t) => {
                const x = script.carouselOffscreenX + t * (carouselRestX - script.carouselOffscreenX)
                script.carousel.anchors.setCenter(new vec2(x, carouselRestY))
            },
            onComplete: () => {
                // Slide-in done — enable carousel interaction, snap to default selection, and activate the controller
                print("Carousel slide-in complete — enabling interaction and activating controller")
                if (script.carouselScript && script.carouselScript.enableInteraction) {
                    script.carouselScript.enableInteraction()
                } else {
                    print("  ! carouselScript input not assigned — interaction stays whatever it was")
                }
                // Snap to the configured default index BEFORE activating, so the controller's
                // initial apply reads the new selection rather than firing twice.

                if (script.carouselControllerScript && script.carouselControllerScript.activate) {
                    script.carouselControllerScript.activate()
                } else {
                    print("  ! carouselControllerScript input not assigned — selections will NOT apply")
                }
                // Show the carousel hint now that the carousel is settled and interactive
                if (global.ShowHint) {
                    global.ShowHint(script.carouselHintId, 0)
                    global.ShowHint(2, 0)
                } else {
                    print("  ! global.ShowHint not available — make sure HintsManager is loaded")
                }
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

    // Capture starting state in whichever transform type drives this object.
    // We capture rotation too so wiggle can multiply ON TOP of the product's rest rotation
    // (e.g. -10° on Z) instead of overwriting it.
    let startCenter2D, startScale2D, startRot2D, startMirrorRot2D, startPos3D, startRot3D, startScale3D
    if (screenTr) {
        const c = screenTr.anchors.getCenter()
        startCenter2D = new vec2(c.x, c.y)
        startScale2D = screenTr.scale
        startRot2D = screenTr.rotation
    } else {
        startPos3D = tr.getLocalPosition()
        startRot3D = tr.getLocalRotation()
        startScale3D = tr.getLocalScale()
    }
    if (script.mirrorTarget) {
        startMirrorRot2D = script.mirrorTarget.rotation
    }

    const setRotation = (angle) => {
        const wiggleQuat = quat.angleAxis(angle, vec3.forward())
        if (screenTr) {
            // Multiply wiggle onto the rest rotation so the product's default tilt is preserved
            screenTr.rotation = startRot2D.multiply(wiggleQuat)
        } else {
            tr.setLocalRotation(startRot3D.multiply(quat.angleAxis(angle, vec3.up())))
        }
        if (script.mirrorTarget) {
            script.mirrorTarget.rotation = startMirrorRot2D.multiply(quat.angleAxis(-angle, vec3.forward()))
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

    // Projectile burst — instantiates N prefab copies at spawnParent, each fanning out within
    // the spread cone, scaling 0 → endScale, bursting fast then snapping to a stop.
    if (script.projectilePrefab && script.projectileSpawnParent) {
        shootProjectiles(script.wiggleDuration + script.compressDuration + script.holdDuration)
    }

    // Post-launch animations: enable the SceneObjects after the launch finishes (their
    // animation components auto-play when enabled). Each gets a synchronized X-axis slide:
    //   Object 1 + sync: slide OFF (start at rest, end at +slideDistance1)
    //   Object 2:       slide IN (start at +slideDistance2, end at rest)
    const launchEndTime = script.wiggleDuration + script.compressDuration + script.holdDuration + script.launchDuration
    const sd1 = script.postLaunchSlideDuration1
    const sd2 = script.postLaunchSlideDuration2
    const s1 = script.postLaunchSlideDistance1
    const s2 = script.postLaunchSlideDistance2
    // All animations start at the same time (launchEndTime + postLaunchDelay).
    // The stagger only delays the SLIDE tween — Object 2's animation plays from the start,
    // off-screen during the stagger window, then the slide-in begins.
    schedulePostLaunchAnim(script.postLaunchObject1, launchEndTime + script.postLaunchDelay, "Object 1", 0, s1, sd1, postLaunchRestPos.obj1, 0)
    schedulePostLaunchAnim(script.postLaunchObject1Sync, launchEndTime + script.postLaunchDelay, "Object 1 Sync", 0, s1, sd1, postLaunchRestPos.obj1Sync, 0)
    // Object 2 uses a special "world-space slide → attach to head" path if a head attach target is set.
    if (script.postLaunchObject2HeadAttachTarget) {
        scheduleObject2WithHeadAttach(launchEndTime + script.postLaunchDelay, s2, sd2, script.postLaunchStagger)
    } else {
        schedulePostLaunchAnim(script.postLaunchObject2, launchEndTime + script.postLaunchDelay, "Object 2", s2, 0, sd2, postLaunchRestPos.obj2, script.postLaunchStagger)
    }
    // Object 2 second animation: trigger a different layer on the same AnimationMixer
    // after the first animation finishes.
    const object2NextTime = script.postLaunchDelay + script.postLaunchObject2AnimDuration + script.postLaunchObject2NextExtraDelay
    scheduleObject2NextAnim(launchEndTime + object2NextTime)

    // Trail blur fade — fades the trail blur material's property to 0 starting at launch + delay.
    // If a second material is provided, fades its color alpha to 0 in parallel.
    const launchStartTime = script.wiggleDuration + script.compressDuration + script.holdDuration
    const trailFadeStart = launchStartTime + script.trailBlurDelay

    if (script.trailBlurMaterial && script.trailBlurProperty) {
        const startValue = script.trailBlurMaterial.mainPass[script.trailBlurProperty]
        new global.CustomTween({
            name: "trailBlurFade",
            duration: script.trailBlurFadeDuration,
            delay: trailFadeStart,
            easing: global.Easings.CubicOut,
            onUpdate: (t) => {
                script.trailBlurMaterial.mainPass[script.trailBlurProperty] = startValue * (1 - t)
            },
            onComplete: () => {
                script.trailBlurMaterial.mainPass[script.trailBlurProperty] = 0
            }
        }).start()
    }

    if (script.trailFadeMaterial && script.trailFadeColorProperty) {
        const startColor = script.trailFadeMaterial.mainPass[script.trailFadeColorProperty]
        const r = startColor ? startColor.r : 1
        const g = startColor ? startColor.g : 1
        const b = startColor ? startColor.b : 1
        const startA = startColor ? startColor.a : 1
        new global.CustomTween({
            name: "trailMatFade",
            duration: script.trailBlurFadeDuration,
            delay: trailFadeStart,
            easing: global.Easings.CubicOut,
            onUpdate: (t) => {
                script.trailFadeMaterial.mainPass[script.trailFadeColorProperty] = new vec4(r, g, b, startA * (1 - t))
            },
            onComplete: () => {
                script.trailFadeMaterial.mainPass[script.trailFadeColorProperty] = new vec4(r, g, b, 0)
            }
        }).start()
    }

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
            },
            onComplete: () => {
                fadeInHelperImage()
            }
        }).start()
    } else {
        // No slide-out configured — fade in the helper right after launch ends instead
        fadeInHelperImage(script.wiggleDuration + script.compressDuration + script.holdDuration + script.launchDuration)
    }
}

// Enables a SceneObject after delaySec seconds and animates its X position from
// (rest + slideStart) to (rest + slideEnd) over slideDuration.
// `restPos` is the SceneObject's editor position captured BEFORE it was disabled — using
// the live position after re-enable can be wrong if the AnimationMixer moves it on activation.
function schedulePostLaunchAnim(so, delaySec, label, slideStart, slideEnd, slideDuration, restPos, slideDelay) {
    if (!so) return
    if (delaySec <= 0) {
        enableAndSlide(so, label, slideStart, slideEnd, slideDuration, restPos, slideDelay)
        return
    }
    new global.CustomTween({
        name: "postLaunch_" + label,
        duration: delaySec,
        delay: 0,
        easing: global.Easings.Linear,
        onUpdate: () => {},
        onComplete: () => { enableAndSlide(so, label, slideStart, slideEnd, slideDuration, restPos, slideDelay) }
    }).start()
}

function enableAndSlide(so, label, slideStart, slideEnd, slideDuration, restPos, slideDelay) {
    const tr = so.getTransform()
    const basePos = restPos || tr.getLocalPosition()

    // Snap to slide-start offset and enable the SceneObject — animation starts now
    tr.setLocalPosition(new vec3(basePos.x + slideStart, basePos.y, basePos.z))
    so.enabled = true
    print("Post-launch " + label + ": enabled at offset " + slideStart.toFixed(2) +
          ", slide " + slideStart.toFixed(2) + " → " + slideEnd.toFixed(2) +
          " starts in " + (slideDelay || 0).toFixed(2) + "s, duration " + slideDuration + "s")

    if (slideDuration <= 0 || Math.abs(slideEnd - slideStart) < 0.001) return

    const easing = (Math.abs(slideEnd) < Math.abs(slideStart)) ? global.Easings.CubicOut : global.Easings.CubicIn

    new global.CustomTween({
        name: "slideX_" + label,
        duration: slideDuration,
        delay: slideDelay || 0,  // animation has already started, just delay the slide tween
        easing: easing,
        onUpdate: (t) => {
            const x = basePos.x + slideStart + t * (slideEnd - slideStart)
            tr.setLocalPosition(new vec3(x, basePos.y, basePos.z))
        }
    }).start()
}

// Schedules a switch from Object 2's first animation clip to a second clip on the same
// AnimationPlayer. Resolves clip names from indices into the player's clips array.
function scheduleObject2NextAnim(absoluteDelay) {
    const player = script.postLaunchObject2Player
    if (!player) return
    const nextIdx = script.postLaunchObject2NextClipIndex
    const firstIdx = script.postLaunchObject2FirstClipIndex

    new global.CustomTween({
        name: "obj2_nextAnim",
        duration: absoluteDelay > 0 ? absoluteDelay : 0.001,
        delay: 0,
        easing: global.Easings.Linear,
        onUpdate: () => {},
        onComplete: () => {
            if (firstIdx >= 0) stopClipAtIndex(player, firstIdx, "stop first")
            playClipAtIndex(player, nextIdx, "start second")
        }
    }).start()
}

function playClipAtIndex(player, index, label) {
    if (!player || index < 0) return false
    try {
        if (!player.clips || index >= player.clips.length) {
            print("Object 2 anim " + label + ": ! clip index " + index + " out of range (player has " + (player.clips ? player.clips.length : 0) + " clips)")
            return false
        }
        const clipName = player.clips[index].name
        if (typeof player.playClip === "function") {
            player.playClip(clipName)
            print("Object 2 anim " + label + ": playClip(\"" + clipName + "\") OK")
            return true
        }
        // Fallback: try playClipAtIndex if exposed
        if (typeof player.playClipAtIndex === "function") {
            player.playClipAtIndex(index)
            print("Object 2 anim " + label + ": playClipAtIndex(" + index + ") OK")
            return true
        }
        print("Object 2 anim " + label + ": ! no playClip() method on AnimationPlayer")
    } catch (e) {
        print("Object 2 anim " + label + ": threw " + e)
    }
    return false
}

function stopClipAtIndex(player, index, label) {
    if (!player || index < 0) return false
    try {
        if (!player.clips || index >= player.clips.length) return false
        const clipName = player.clips[index].name
        if (typeof player.stopClip === "function") {
            player.stopClip(clipName)
            print("Object 2 anim " + label + ": stopClip(\"" + clipName + "\") OK")
            return true
        }
        if (typeof player.pauseClip === "function") {
            player.pauseClip(clipName)
            print("Object 2 anim " + label + ": pauseClip(\"" + clipName + "\") OK")
            return true
        }
    } catch (e) {
        print("Object 2 anim " + label + ": threw " + e)
    }
    return false
}

// Converts a local position (in attachTarget's space) to a world position.
// "What world position would Object 2 have if it were a child of attachTarget at localPos?"
function localToWorld(attachTarget, localPos) {
    const parentWorldPos = attachTarget.getTransform().getWorldPosition()
    const parentWorldRot = attachTarget.getTransform().getWorldRotation()
    const rotated = parentWorldRot.multiplyVec3(localPos)
    return new vec3(parentWorldPos.x + rotated.x, parentWorldPos.y + rotated.y, parentWorldPos.z + rotated.z)
}

// Backward-compat alias used elsewhere in this script
function computeAttachRestWorld(attachTarget, localOffset) {
    return localToWorld(attachTarget, localOffset || new vec3(0, 0, 0))
}

// Special path for Object 2: keep it parented under its head-tracked parent the whole time,
// but during the slide we OVERRIDE its world position each frame — that visually decouples it
// from the head. At the end we set local position to (0,0,0) so it locks onto the head naturally.
// No setParent() risk, no "object disappears" problems.
function scheduleObject2WithHeadAttach(animStartDelay, slideOffsetX, slideDuration, slideDelay) {
    const obj = script.postLaunchObject2
    const attachTarget = script.postLaunchObject2HeadAttachTarget
    if (!obj || !attachTarget) return

    new global.CustomTween({
        name: "obj2_animDelay",
        duration: animStartDelay > 0 ? animStartDelay : 0.001,
        delay: 0,
        easing: global.Easings.Linear,
        onUpdate: () => {},
        onComplete: () => {
            obj.enabled = true
            const player = script.postLaunchObject2Player
            if (player) {
                stopClipAtIndex(player, script.postLaunchObject2NextClipIndex, "stop next on init")
                playClipAtIndex(player, script.postLaunchObject2FirstClipIndex, "start first")
            }
            const lockOffset = script.postLaunchObject2HeadAttachOffset || new vec3(0, 0, 0)
            const startLocal = new vec3(lockOffset.x + slideOffsetX, lockOffset.y, lockOffset.z)
            const endLocal = new vec3(lockOffset.x, lockOffset.y, lockOffset.z)

            obj.getTransform().setWorldPosition(localToWorld(attachTarget, startLocal))
            print("Object 2: enabled, slide start local=(" + startLocal.x.toFixed(1) + "," +
                  startLocal.y.toFixed(1) + "," + startLocal.z.toFixed(1) + ")")

            new global.CustomTween({
                name: "obj2_slideAndAttach",
                duration: slideDuration,
                delay: slideDelay || 0,
                easing: global.Easings.CubicOut,
                onUpdate: (t) => {
                    const lx = startLocal.x + t * (endLocal.x - startLocal.x)
                    const ly = startLocal.y + t * (endLocal.y - startLocal.y)
                    const lz = startLocal.z + t * (endLocal.z - startLocal.z)
                    obj.getTransform().setWorldPosition(localToWorld(attachTarget, new vec3(lx, ly, lz)))
                },
                onComplete: () => {
                    obj.getTransform().setLocalPosition(lockOffset)
                    print("Object 2: locked onto head at lockOffset")
                }
            }).start()
        }
    }).start()
}

// Fades the helper image from 0 → 1 alpha after the bottle has slid away.
function fadeInHelperImage(extraDelay) {
    if (!script.helperImage) return
    const c = script.helperImage.mainPass.baseColor
    new global.CustomTween({
        name: "helperFadeIn",
        duration: script.helperFadeInDuration,
        delay: script.helperFadeInDelay + (extraDelay || 0),
        easing: global.Easings.CubicOut,
        onUpdate: (t) => {
            script.helperImage.mainPass.baseColor = new vec4(c.r, c.g, c.b, t)
        }
    }).start()
}

// Public API: fade the helper image out (called by carouselcontroller on first user selection)
script.fadeOutHelperImage = function () {
    if (!script.helperImage) return
    const c = script.helperImage.mainPass.baseColor
    const startA = c.a
    new global.CustomTween({
        name: "helperFadeOut",
        duration: script.helperFadeInDuration,
        delay: 0,
        easing: global.Easings.CubicIn,
        onUpdate: (t) => {
            script.helperImage.mainPass.baseColor = new vec4(c.r, c.g, c.b, startA * (1 - t))
        }
    }).start()
}

// Spawns `projectileCount` prefab instances under spawnParent, each fanning out within the
// spread cone and bursting outward. `delaySec` syncs the burst to the launch phase.
function shootProjectiles(delaySec) {
    const halfSpreadRad = (script.projectileSpread * Math.PI / 180) * 0.5
    const minOffsetRad = (script.projectileMinAngle * Math.PI / 180) * 0.5

    for (let i = 0; i < script.projectileCount; i++) {
        const instance = script.projectilePrefab.instantiate(script.projectileSpawnParent)

        // Bilateral spread: pick a side, then random angle from minOffset → halfSpread on that side.
        // Excludes the center cone so no prefab goes straight up.
        const sign = Math.random() < 0.5 ? -1 : 1
        const magnitude = minOffsetRad + Math.random() * Math.max(0, halfSpreadRad - minOffsetRad)
        const angle = sign * magnitude
        const dirX = Math.sin(angle)
        const dirY = Math.cos(angle)

        // Random scale in the [minScale, maxScale] range
        const finalScale = script.projectileMinScale + Math.random() * (script.projectileMaxScale - script.projectileMinScale)
        // Per-prefab distance variation (existing behavior)
        const distVar = 1 + (Math.random() - 0.5) * 2 * script.projectileDistanceVariation
        const finalDistance = script.projectileShootDistance * distVar

        const myDelay = delaySec + i * script.projectileSpawnStagger

        animateProjectile(instance, myDelay, dirX, dirY, finalScale, finalDistance)
    }
}

function animateProjectile(proj, delaySec, dirX, dirY, finalScale, finalDistance) {
    const projScreenTr = proj.getComponent("Component.ScreenTransform")
    const projTr = proj.getTransform()
    let baseCenter2D, basePos3D, baseScale3D

    if (projScreenTr) {
        const c = projScreenTr.anchors.getCenter()
        baseCenter2D = new vec2(c.x + script.projectileOffsetX, c.y + script.projectileOffsetY)
    } else {
        const p = projTr.getLocalPosition()
        basePos3D = new vec3(p.x + script.projectileOffsetX, p.y + script.projectileOffsetY, p.z)
        baseScale3D = projTr.getLocalScale()
    }

    // Clone the visual's material so per-instance fade doesn't affect the shared prefab material.
    // Captures baseColor RGB so we can rewrite alpha each frame without losing the original tint.
    const visual = proj.getComponent("Component.Image") || proj.getComponent("Component.MeshVisual")
    let mat = null, baseR = 1, baseG = 1, baseB = 1
    if (visual && visual.mainMaterial) {
        mat = visual.mainMaterial.clone()
        visual.clearMaterials()
        visual.addMaterial(mat)
        if (mat.mainPass && mat.mainPass.baseColor) {
            baseR = mat.mainPass.baseColor.r
            baseG = mat.mainPass.baseColor.g
            baseB = mat.mainPass.baseColor.b
        }
    }

    new global.CustomTween({
        duration: script.projectileShootDuration,
        delay: delaySec,
        easing: global.Easings.QuadraticOut,  // bursts fast, decelerates to a stop
        onStart: () => {
            if (projScreenTr) {
                projScreenTr.scale = new vec3(0, 0, 1)
                projScreenTr.anchors.setCenter(baseCenter2D)
            } else {
                projTr.setLocalScale(new vec3(0, 0, 0))
                projTr.setLocalPosition(basePos3D)
            }
        },
        onUpdate: (t) => {
            const s = t * finalScale
            const dist = t * finalDistance
            if (projScreenTr) {
                projScreenTr.scale = new vec3(s, s, 1)
                projScreenTr.anchors.setCenter(new vec2(
                    baseCenter2D.x + dirX * dist,
                    baseCenter2D.y + dirY * dist
                ))
            } else {
                projTr.setLocalScale(new vec3(
                    (baseScale3D.x || 1) * s,
                    (baseScale3D.y || 1) * s,
                    (baseScale3D.z || 1) * s
                ))
                projTr.setLocalPosition(new vec3(
                    basePos3D.x + dirX * dist,
                    basePos3D.y + dirY * dist,
                    basePos3D.z
                ))
            }
        }
    }).start()

    // Fade out + scale down to zero, then destroy (with optional hold delay).
    // Material was cloned per-instance above, so this only affects this prefab.
    new global.CustomTween({
        duration: script.projectileFadeDuration,
        delay: delaySec + script.projectileShootDuration + script.projectileFadeDelay,
        easing: global.Easings.QuadraticIn,
        onUpdate: (t) => {
            const inv = 1 - t
            if (mat && mat.mainPass) {
                mat.mainPass.baseColor = new vec4(baseR, baseG, baseB, inv)
            }
            // Scale from finalScale → 0 alongside the alpha fade
            if (projScreenTr) {
                const s = finalScale * inv
                projScreenTr.scale = new vec3(s, s, 1)
            } else {
                tr_setScaleFinal(projTr, baseScale3D, finalScale * inv)
            }
        },
        onComplete: () => {
            try { proj.destroy() } catch (e) {}
        }
    }).start()
}

// Helper for 3D scale during fade — handles the case where baseScale3D might have zero components
function tr_setScaleFinal(projTr, baseScale3D, s) {
    projTr.setLocalScale(new vec3(
        (baseScale3D.x || 1) * s,
        (baseScale3D.y || 1) * s,
        (baseScale3D.z || 1) * s
    ))
}
