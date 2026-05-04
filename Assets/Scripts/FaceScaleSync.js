// Scales ONE SceneObject (typically the silhouette / opacity butterfly) based on the
// user's face distance to camera. The visible 3D butterfly stays untouched — only this
// secondary object is dynamically resized so its apparent size on the face matches.
//
// Closer face → bigger silhouette. Farther face → smaller silhouette.

//@input SceneObject silhouetteButterfly {"label":"Silhouette to Scale", "hint":"The opacity-mask butterfly. Visible 3D butterfly stays untouched — leave it out of here."}
//@input SceneObject faceReference {"label":"Face Reference", "hint":"Empty SceneObject with Head Binding — provides current face position"}
//@input Component.Camera camera {"label":"Main Camera"}

//@ui {"widget":"separator"}
//@ui {"widget":"label", "label":"Scale"}
//@input float referenceDistance = 50 {"label":"Reference Distance", "hint":"At this distance, scale = Base Scale"}
//@input float baseScale = 1.0 {"label":"Base Scale"}
//@input float scaleSensitivity = 1.0 {"label":"Scale Sensitivity", "widget":"slider", "min":0, "max":2, "step":0.05, "hint":"How aggressively distance affects scale. 0=no change ever, 0.5=gentle, 1.0=natural perspective, 2.0=extreme."}
//@input float minScale = 0.3 {"label":"Min Scale (face very far)"}
//@input float maxScale = 3.0 {"label":"Max Scale (face very close)"}
//@input float smoothing = 0.2 {"label":"Smoothing", "hint":"0 = instant, 0.2 = smooth, 1 = locked"}

//@ui {"widget":"separator"}
//@input bool lockYPosition {"label":"Lock Y Position", "hint":"Forces a target SceneObject's world Y to a fixed value each frame"}
//@input SceneObject lockYTarget {"label":"Lock Y Target", "showIf":"lockYPosition", "hint":"Which SceneObject to lock. Independent of the Silhouette to Scale target."}
//@input float lockedYValue = 0 {"label":"Locked Y Value", "showIf":"lockYPosition"}

//@ui {"widget":"separator"}
//@ui {"widget":"label", "label":"Y Position Compensation (moves a target object based on distance)"}
//@input bool enableYOffset {"label":"Enable Y Offset"}
//@input SceneObject yOffsetTarget {"label":"Y Offset Target", "showIf":"enableYOffset", "hint":"SceneObject to move (typically the silhouette camera). Leave empty to apply to the silhouette butterfly itself."}
//@input float yOffsetCloseDistance = 30 {"label":"Close Distance", "showIf":"enableYOffset", "hint":"At this distance or closer, applied offset = Close Y"}
//@input float yOffsetFarDistance = 100 {"label":"Far Distance", "showIf":"enableYOffset", "hint":"At this distance or farther, applied offset = Far Y"}
//@input float yOffsetClose = -2 {"label":"Close Y Offset", "showIf":"enableYOffset", "hint":"Y offset when face is close (negative = lower in target's local Y)"}
//@input float yOffsetFar = 2 {"label":"Far Y Offset", "showIf":"enableYOffset", "hint":"Y offset when face is far (positive = higher)"}

var currentScale = 1.0
var initialScale = null
var initialPosition = null
var initialYOffsetTargetPos = null
var frameCounter = 0

script.createEvent("OnStartEvent").bind(() => {
    //print("FaceScaleSync: starting — checking inputs")
    if (!script.silhouetteButterfly) {
        //print("  ! silhouetteButterfly NOT assigned")
    } else {
        //print("  ✓ silhouetteButterfly = " + script.silhouetteButterfly.name)
    }
    if (!script.faceReference) {
        //print("  ! faceReference NOT assigned")
    } else {
        //print("  ✓ faceReference = " + script.faceReference.name)
    }
    if (!script.camera) {
        //print("  ! camera NOT assigned")
    } else {
        //print("  ✓ camera = " + script.camera.getSceneObject().name)
    }

    if (!script.silhouetteButterfly || !script.faceReference || !script.camera) {
        //print("FaceScaleSync: missing inputs, will not run")
        return
    }

    initialScale = script.silhouetteButterfly.getTransform().getLocalScale()
    initialPosition = script.silhouetteButterfly.getTransform().getLocalPosition()
    if (script.yOffsetTarget) {
        initialYOffsetTargetPos = script.yOffsetTarget.getTransform().getLocalPosition()
    }
    currentScale = script.baseScale
    //print("FaceScaleSync: initialScale = (" + initialScale.x.toFixed(2) + ", " + initialScale.y.toFixed(2) + ", " + initialScale.z.toFixed(2) + ")")
})

script.createEvent("UpdateEvent").bind(() => {
    if (!script.silhouetteButterfly || !script.faceReference || !script.camera || !initialScale) return

    const facePos = script.faceReference.getTransform().getWorldPosition()
    const camPos = script.camera.getSceneObject().getTransform().getWorldPosition()
    const distance = facePos.distance(camPos)
    if (distance <= 0.001) return

    // Dampened formula: (refDist / dist) ^ sensitivity, then × baseScale.
    // sensitivity=0 → ratio^0 = 1 (no scaling at all)
    // sensitivity=1 → standard inverse-distance
    // sensitivity<1 → softer, less reactive to distance
    // sensitivity>1 → more reactive (extreme scaling at edges)
    const ratio = script.referenceDistance / distance
    var targetScale = Math.pow(ratio, script.scaleSensitivity) * script.baseScale
    targetScale = Math.max(script.minScale, Math.min(script.maxScale, targetScale))

    if (script.smoothing > 0 && script.smoothing < 1) {
        currentScale += (1 - script.smoothing) * (targetScale - currentScale)
    } else {
        currentScale = targetScale
    }

    script.silhouetteButterfly.getTransform().setLocalScale(new vec3(
        initialScale.x * currentScale,
        initialScale.y * currentScale,
        initialScale.z * currentScale
    ))

    // Y position compensation — lerps between Close Y (when face is close) and Far Y (when far)
    var appliedY = 0
    if (script.enableYOffset) {
        const closeD = script.yOffsetCloseDistance
        const farD = script.yOffsetFarDistance
        const range = farD - closeD
        var t = range > 0 ? (distance - closeD) / range : 0
        if (t < 0) t = 0
        if (t > 1) t = 1
        appliedY = script.yOffsetClose + t * (script.yOffsetFar - script.yOffsetClose)

        // Apply to the Y offset target if set, otherwise to the silhouette butterfly itself
        if (script.yOffsetTarget && initialYOffsetTargetPos) {
            script.yOffsetTarget.getTransform().setLocalPosition(new vec3(
                initialYOffsetTargetPos.x,
                initialYOffsetTargetPos.y + appliedY,
                initialYOffsetTargetPos.z
            ))
        } else if (initialPosition) {
            script.silhouetteButterfly.getTransform().setLocalPosition(new vec3(
                initialPosition.x,
                initialPosition.y + appliedY,
                initialPosition.z
            ))
        }
    }

    // Lock Y position in WORLD space on its own target — runs last, overriding any other writes.
    if (script.lockYPosition && script.lockYTarget) {
        const tr = script.lockYTarget.getTransform()
        const worldPos = tr.getWorldPosition()
        tr.setWorldPosition(new vec3(worldPos.x, script.lockedYValue, worldPos.z))
    }

    // Print every ~30 frames so the log isn't spammed — verifies what's being applied
    frameCounter++
    if (frameCounter >= 30) {
        frameCounter = 0
        const actualPos = script.silhouetteButterfly.getTransform().getLocalPosition()
        print("FaceScaleSync: dist=" + distance.toFixed(1) +
              " yEnabled=" + script.enableYOffset +
              " appliedY=" + appliedY.toFixed(1) +
              " initY=" + (initialPosition ? initialPosition.y.toFixed(1) : "?") +
              " actualY=" + actualPos.y.toFixed(1))
    }
})
