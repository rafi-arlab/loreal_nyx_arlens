// Animates a ScreenTransform with a continuous attention-grabbing motion.
// Pick rotation, X-slide, or both. Each runs as a smooth sine wave around the editor pose
// so the hint pivots/oscillates around its starting position.

//@input Component.ScreenTransform target {"label":"Target"}

//@ui {"widget":"separator"}
//@ui {"widget":"label", "label":"Rotation"}
//@input bool enableRotate {"label":"Rotate Back and Forth"}
//@input float rotateAmplitude = 10 {"label":"Rotate Amplitude (°)", "showIf":"enableRotate", "hint":"How far it tilts each side of rest"}
//@input float rotateDuration = 1.0 {"label":"Rotate Cycle (s)", "showIf":"enableRotate", "hint":"Time for one full back-and-forth cycle"}

//@ui {"widget":"separator"}
//@ui {"widget":"label", "label":"X-Axis Slide"}
//@input bool enableMoveX {"label":"Move X Back and Forth"}
//@input float moveAmplitude = 0.05 {"label":"Move Amplitude", "showIf":"enableMoveX", "hint":"How far it slides each side of rest (anchor units)"}
//@input float moveDuration = 1.0 {"label":"Move Cycle (s)", "showIf":"enableMoveX"}

//@ui {"widget":"separator"}
//@input bool autoStart = true {"label":"Auto Start", "hint":"Off = call script.play() manually."}

var rotateTween = null
var moveTween = null
var startRot = null
var startCenter = null

script.createEvent("OnStartEvent").bind(() => {
    if (script.autoStart) script.play()
})

script.play = function () {
    if (!script.target) {
        print("HintAnimator: no target assigned")
        return
    }

    // Capture rest pose once so animations always pivot around it
    if (!startRot) startRot = script.target.rotation
    if (!startCenter) {
        const c = script.target.anchors.getCenter()
        startCenter = new vec2(c.x, c.y)
    }

    if (script.enableRotate && !rotateTween) startRotate()
    if (script.enableMoveX && !moveTween) startMoveX()
}

script.stop = function () {
    if (rotateTween) { try { rotateTween.stop() } catch (e) {} rotateTween = null }
    if (moveTween)   { try { moveTween.stop()   } catch (e) {} moveTween = null }
    // Snap back to rest pose
    if (startRot) script.target.rotation = startRot
    if (startCenter) script.target.anchors.setCenter(startCenter)
}

function startRotate() {
    const ampRad = script.rotateAmplitude * Math.PI / 180
    rotateTween = new global.CustomTween({
        name: "hintRotate",
        duration: script.rotateDuration,
        delay: 0,
        repeatMode: global.LoopType.Loop,
        repeatNumber: -1,
        easing: global.Easings.Linear,
        onUpdate: (t) => {
            // Smooth sine wave: starts at 0, peaks at +amp, back through 0 to -amp, back to 0
            const angle = Math.sin(t * 2 * Math.PI) * ampRad
            script.target.rotation = startRot.multiply(quat.angleAxis(angle, vec3.forward()))
        }
    })
    rotateTween.start()
}

function startMoveX() {
    moveTween = new global.CustomTween({
        name: "hintMoveX",
        duration: script.moveDuration,
        delay: 0,
        repeatMode: global.LoopType.Loop,
        repeatNumber: -1,
        easing: global.Easings.Linear,
        onUpdate: (t) => {
            const offset = Math.sin(t * 2 * Math.PI) * script.moveAmplitude
            script.target.anchors.setCenter(new vec2(startCenter.x + offset, startCenter.y))
        }
    })
    moveTween.start()
}
