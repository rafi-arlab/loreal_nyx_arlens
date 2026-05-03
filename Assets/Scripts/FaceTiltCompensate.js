// Counter-translates and/or counter-rotates the silhouette butterfly based on the face's
// pitch (looking up/down). Helps align the screen-space silhouette with the face-mask's
// UV-mapped opacity at extreme tilts.
//
// This is a workaround — perfect alignment requires rendering the silhouette in face-mesh
// space, which is more involved. Use the tunable knobs below to dial in compensation that
// makes the foundation stay centered when the user tilts the phone.

//@input SceneObject silhouetteButterfly {"label":"Silhouette to Compensate", "hint":"The butterfly that renders to the opacity RT"}
//@input SceneObject faceReference {"label":"Face Reference", "hint":"Empty SceneObject with Head Binding — provides the face's current rotation"}

//@ui {"widget":"separator"}
//@ui {"widget":"label", "label":"Pitch (looking up/down)"}
//@input float pitchOffsetY = 0 {"label":"Pitch → Y Offset", "hint":"Multiplier: how much to translate the silhouette in Y per radian of face pitch. Try 0.5 to start. Negative values flip direction."}
//@input float pitchRotateX = 0 {"label":"Pitch → X Rotation", "widget":"slider", "min":-2, "max":2, "step":0.05, "hint":"Counter-rotate the silhouette around X-axis. 0 = no compensation, 1 = full counter-rotation."}

//@ui {"widget":"separator"}
//@ui {"widget":"label", "label":"Yaw (looking left/right)"}
//@input float yawOffsetX = 0 {"label":"Yaw → X Offset", "hint":"Multiplier: translate silhouette in X per radian of face yaw"}
//@input float yawRotateY = 0 {"label":"Yaw → Y Rotation", "widget":"slider", "min":-2, "max":2, "step":0.05}

var initialPos = null
var initialRot = null

script.createEvent("OnStartEvent").bind(() => {
    if (!script.silhouetteButterfly) {
        print("FaceTiltCompensate: silhouetteButterfly not assigned")
        return
    }
    if (!script.faceReference) {
        print("FaceTiltCompensate: faceReference not assigned")
        return
    }
    initialPos = script.silhouetteButterfly.getTransform().getLocalPosition()
    initialRot = script.silhouetteButterfly.getTransform().getLocalRotation()
    print("FaceTiltCompensate: ready")
})

script.createEvent("UpdateEvent").bind(() => {
    if (!script.silhouetteButterfly || !script.faceReference || !initialPos) return

    // Read face's local rotation and convert to Euler angles manually
    const faceRot = script.faceReference.getTransform().getLocalRotation()
    const euler = quatToEuler(faceRot)
    const pitch = euler.pitch  // looking up/down
    const yaw = euler.yaw      // looking left/right

    // Position compensation: translate the silhouette to counter the drift
    const offsetY = pitch * script.pitchOffsetY
    const offsetX = yaw * script.yawOffsetX

    script.silhouetteButterfly.getTransform().setLocalPosition(new vec3(
        initialPos.x + offsetX,
        initialPos.y + offsetY,
        initialPos.z
    ))

    // Rotation compensation: rotate to counter the visual change
    const rotPitch = quat.angleAxis(-pitch * script.pitchRotateX, vec3.right())
    const rotYaw = quat.angleAxis(-yaw * script.yawRotateY, vec3.up())
    script.silhouetteButterfly.getTransform().setLocalRotation(
        initialRot.multiply(rotPitch).multiply(rotYaw)
    )
})

// Manual quaternion → Euler (pitch around X, yaw around Y) in radians.
// Uses the standard ZYX intrinsic conversion. Roll (Z) is computed but unused here.
function quatToEuler(q) {
    const x = q.x, y = q.y, z = q.z, w = q.w

    // Pitch (X-axis rotation)
    const t0 = 2 * (w * x + y * z)
    const t1 = 1 - 2 * (x * x + y * y)
    const pitch = Math.atan2(t0, t1)

    // Yaw (Y-axis rotation), clamped to avoid asin domain error
    var t2 = 2 * (w * y - z * x)
    if (t2 > 1) t2 = 1
    if (t2 < -1) t2 = -1
    const yaw = Math.asin(t2)

    return { pitch: pitch, yaw: yaw }
}
