// Tweens.js
// This script contains global animation helpers.

global.touchSystem.touchBlocking = true;

global.matPropertyAnimation = function(pass, propertyName, startVal, endVal, duration, delay, onComplete) {
    duration = duration || 1.0;
    delay = delay || 0;
    let tween = new CustomTween({
        easing: global.Easings.CubicOut,
        duration: duration,
        delay: delay,
        onUpdate: (progress) => {
            pass[propertyName] = startVal + progress * (endVal - startVal);
        },
        onComplete: onComplete
    });
    tween.start();
};

global.slideAnimation = function(tr, targetx, targety, duration, delay) {
    duration = duration || 2;
    delay = delay || 0;
    let x, y;
    let tween = new CustomTween({
        easing: global.Easings.CubicOut,
        duration: duration,
        delay: delay,
        onStart: () => {
            x = tr.anchors.getCenter().x;
            y = tr.anchors.getCenter().y;
        },
        onUpdate: (progress) => {
            tr.anchors.setCenter(new vec2(x + progress * (targetx - x), y + progress * (targety - y)));
        }
    });
    tween.start();
};

global.fadeOutAnimation = function(mat, duration, delay) {
    duration = duration || 1.0;
    delay = delay || 0;
    let startOpacity;
    let tween = new CustomTween({
        easing: global.Easings.CubicOut,
        duration: duration,
        delay: delay,
        onStart: () => {
            startOpacity = mat.mainPass.baseColor.w;
        },
        onUpdate: (progress) => {
            mat.mainPass.baseColor = new vec4(1, 1, 1, startOpacity * (1 - progress));
        }
    });
    tween.start();
};
global.fadeInAnimation = function(mat, duration, delay) {
    duration = duration || 1.0;
    delay = delay || 0;
    let tween = new CustomTween({
        easing: global.Easings.CubicOut,
        duration: duration,
        delay: delay,
        onUpdate: (progress) => {
            mat.mainPass.baseColor = new vec4(1, 1, 1, progress);
        }
    });
    tween.start();
};
global.fadeInAnimationst = function(mat, duration, delay) {
    duration = duration || 1.0;
    delay = delay || 0;
    let tween = new CustomTween({
        easing: global.Easings.CubicOut,
        duration: duration,
        delay: delay,
        onUpdate: (progress) => {
            mat.mainPass.baseColor = new vec4(1, 1, 1, 0.85 * progress);
        }
    });
    tween.start();
};
global.fadeOutAnimationst = function(mat, duration, delay) {
    duration = duration || 1.0;
    delay = delay || 0;
    let tween = new CustomTween({
        easing: global.Easings.CubicOut,
        duration: duration,
        delay: delay,
        onUpdate: (progress) => {
            mat.mainPass.baseColor = new vec4(1, 1, 1, 0.7 * (1 - progress));
        }
    });
    tween.start();
};
global.RevInAnimation = function(mat, duration, delay, onComplete) {
    duration = duration || 1.0;
    delay = delay || 0;
    let tween = new CustomTween({
        easing: global.Easings.CubicIn,
        duration: duration,
        delay: delay,
        onUpdate: (progress) => {
            mat.mainPass.revealRatio = progress
        },
        onComplete: onComplete
    });
    tween.start();
};
global.RevOutAnimation = function(mat, duration, delay) {
    duration = duration || 1.0;
    delay = delay || 0;
    let startRatio;
    let tween = new CustomTween({
        easing: global.Easings.CubicIn,
        duration: duration,
        delay: delay,
        onStart: () => {
            startRatio = mat.mainPass.revealRatio;
        },
        onUpdate: (progress) => {
            mat.mainPass.revealRatio = startRatio * (1 - progress);
        }
    });
    tween.start();
};
global.fadeToAnimation = function(mat, targetOpacity, duration, delay) {
    duration = duration || 0.5;
    delay = delay || 0;
    let startOpacity = mat.mainPass.baseColor.w;
    let tween = new CustomTween({
        easing: global.Easings.CubicOut,
        duration: duration,
        delay: delay,
        onUpdate: (progress) => {
            mat.mainPass.baseColor = new vec4(1, 1, 1, startOpacity + progress * (targetOpacity - startOpacity));
        }
    });
    tween.start();
};

global.scaleToAnimation = function(sceneObj, targetScale, duration, delay) {
    duration = duration || 1;
    delay = delay || 0;
    let transform = sceneObj.getTransform();
    let startScale = transform.getLocalScale();
    let targetScaleVec = new vec3(targetScale, targetScale, targetScale);
    let tween = new CustomTween({
        easing: global.Easings.CubicOut,
        duration: duration,
        delay: delay,
        onUpdate: (progress) => {
            transform.setLocalScale(vec3.lerp(startScale, targetScaleVec, progress));
        }
    });
    tween.start();
};

global.moveAnimation = function(sceneObj, target, targetRot, duration, delay, onComplete, targetScale) {
    duration = duration || 2;
    delay = delay || 0;
    let transform = sceneObj.getTransform();
    let startPos, startRot, startScale;
    
    let targetIsObject = (typeof target === "object" && target.getTransform);

    let tween = new CustomTween({
        easing: global.Easings.SinusoidalOut,
        duration: duration,
        delay: delay,
        onStart: () => {
            startPos = transform.getWorldPosition();
            startRot = transform.getWorldRotation();
            startScale = transform.getWorldScale();
        },
        onUpdate: (progress) => {
            let currentTargetPos, currentTargetRot, currentTargetScale;
            
            if (targetIsObject) {
                let targetTransform = target.getTransform();
                currentTargetPos = targetTransform.getWorldPosition();
                currentTargetRot = targetTransform.getWorldRotation();
                currentTargetScale = targetTransform.getWorldScale();
            } else {
                currentTargetPos = target;
                currentTargetRot = targetRot;
                currentTargetScale = targetScale || startScale; 
            }

            transform.setWorldPosition(vec3.lerp(startPos, currentTargetPos, progress));
            if (currentTargetRot) {
                transform.setWorldRotation(quat.slerp(startRot, currentTargetRot, progress));
            }
            transform.setWorldScale(vec3.lerp(startScale, currentTargetScale, progress));
        },
        onComplete: onComplete
    });
    tween.start();
};

global.floatElement = function(tr, minY, maxY, duration, delay) {
    let y;
    let tween = new CustomTween({
        easing: global.Easings.Linear,
        duration: duration,
        delay: delay,
        repeatDelay: 0,
        repeatMode: global.LoopType.PingPong,
        repeatNumber: -1,
        onStart: () => {
            y = tr.anchors.getCenter().y;
        },
        onUpdate: (progress) => {
            tr.anchors.setCenter(new vec2(tr.anchors.getCenter().x, y + (maxY - minY) * progress));
        }
    });
    tween.start();
    return tween;
};

global.colorFadeAnimation = function(mat, targetColor, duration, delay) {
    duration = duration || 2;
    delay = delay || 0;
    let startColor;
    let tween = new CustomTween({
        easing: global.Easings.CubicOut,
        duration: duration,
        delay: delay,
        onStart: () => {
            startColor = mat.mainPass.baseColor;
        },
        onUpdate: (progress) => {
            mat.mainPass.baseColor = vec4.lerp(startColor, targetColor, progress);
        }
    });
    tween.start();
};

global.rotateElementPingPong = function(tr, minAngle, maxAngle, duration, delay) {
    let startRot;
    let tween = new CustomTween({
        easing: global.Easings.Linear,
        duration: duration,
        delay: delay,
        repeatDelay: 0,
        repeatMode: global.LoopType.PingPong,
        repeatNumber: -1,
        onStart: () => {
            startRot = tr.rotation;
        },
        onUpdate: (progress) => {
            let angle = minAngle + progress * (maxAngle - minAngle);
            tr.rotation = startRot.multiply(quat.fromEulerAngles(0, 0, angle * Math.PI / 180));
        }
    });
    tween.start();
    return tween;
};

global.disableElement = function(delay, element) {
    var delayedEvent = script.createEvent("DelayedCallbackEvent");
    delayedEvent.bind(() => {
        element.enabled = false;
    });
    delayedEvent.reset(delay);
};
