// Plays an intro animated texture once, then swaps to a looping animation.
// Time-based swap: reads the texture's actual duration from its provider if possible,
// falls back to the manual input if not.

//@input Component.Image targetImage {"label":"Target Image"}
//@input Asset.Texture introAnimation {"label":"Intro Animation (plays once)"}
//@input Asset.Texture loopAnimation {"label":"Loop Animation"}
//@input float introDuration = 1.0 {"label":"Intro Duration (s)", "hint":"How long to show intro before swapping. Auto-detected from texture if possible."}
//@input float startDelay = 0 {"label":"Start Delay (s)"}
//@input float fastForwardFps = 240 {"label":"Fast-Forward FPS", "hint":"While waiting for the texture to reach frame 0, temporarily run it at this FPS. Original FPS is restored before showing intro."}
//@input bool autoStart = true {"label":"Auto Start"}

var isPlaying = false

script.createEvent("OnStartEvent").bind(() => {
    if (script.autoStart) script.play()
})

script.play = function () {
    if (isPlaying) {
        print("IntroToLoopAnimation: already playing, ignoring duplicate play()")
        return
    }
    if (!script.targetImage || !script.introAnimation || !script.loopAnimation) {
        print("IntroToLoopAnimation: missing input — targetImage/intro/loop")
        return
    }
    isPlaying = true

    new global.CustomTween({
        name: "introToLoopDelay",
        duration: Math.max(script.startDelay, 0.001),
        delay: 0,
        easing: global.Easings.Linear,
        onUpdate: () => {},
        onComplete: () => {
            waitForFrameZeroThenShow()
        }
    }).start()
}

// Waits for the auto-playing intro texture to wrap back to frame 0, THEN displays it.
// While waiting, temporarily run the texture at fastForwardFps so the wrap happens fast.
// Original FPS is restored before the intro is shown.
function waitForFrameZeroThenShow() {
    const provider = getProvider(script.introAnimation)
    if (!provider) {
        showIntroAndScheduleSwap()
        return
    }

    const originalFps = readFps(provider)
    if (script.fastForwardFps > 0 && originalFps > 0) {
        if (setFps(provider, script.fastForwardFps)) {
            print("IntroToLoopAnimation: fast-forward " + originalFps + " → " + script.fastForwardFps + " fps")
        }
    }

    var prevFrame = -1
    const watcher = script.createEvent("UpdateEvent")
    watcher.bind(() => {
        const frame = readFrame(provider)
        if (frame < 0) return
        const wrapped = (prevFrame > 5 && frame <= 1)
        const atStart = (prevFrame >= 0 && frame === 0)
        if (wrapped || atStart) {
            try { watcher.enabled = false } catch (e) {}
            // Restore original FPS so the intro plays at its intended speed
            if (originalFps > 0) {
                setFps(provider, originalFps)
                print("IntroToLoopAnimation: caught frame " + frame + ", restored fps to " + originalFps)
            } else {
                print("IntroToLoopAnimation: caught frame " + frame)
            }
            showIntroAndScheduleSwap()
            return
        }
        prevFrame = frame
    })
}

function readFps(provider) {
    try {
        if (typeof provider.getFramesPerSecond === "function") return provider.getFramesPerSecond()
        if (typeof provider.framesPerSecond === "number") return provider.framesPerSecond
        if (typeof provider.fps === "number") return provider.fps
    } catch (e) {}
    return -1
}

function setFps(provider, fps) {
    try { if (typeof provider.setFramesPerSecond === "function") { provider.setFramesPerSecond(fps); return true } } catch (e) {}
    try { if ("framesPerSecond" in provider) { provider.framesPerSecond = fps; return true } } catch (e) {}
    try { if ("fps" in provider) { provider.fps = fps; return true } } catch (e) {}
    return false
}

function showIntroAndScheduleSwap() {
    script.targetImage.mainPass.baseTex = script.introAnimation
    // Notify subscribers that the intro just became visible
    if (typeof script.onIntroShown === "function") {
        try { script.onIntroShown() } catch (e) { print("IntroToLoopAnimation: onIntroShown callback error: " + e) }
    }
    const dur = resolveDuration()
    print("IntroToLoopAnimation: showing intro for " + dur.toFixed(3) + "s")
    new global.CustomTween({
        name: "introToLoop",
        duration: dur,
        delay: 0,
        easing: global.Easings.Linear,
        onUpdate: () => {},
        onComplete: () => {
            script.targetImage.mainPass.baseTex = script.loopAnimation
            isPlaying = false
            print("IntroToLoopAnimation: swapped to loop")
        }
    }).start()
}

function readFrame(provider) {
    try {
        if (typeof provider.getCurrentPlayingFrame === "function") return provider.getCurrentPlayingFrame()
        if ("currentFrame" in provider) return provider.currentFrame
    } catch (e) {}
    return -1
}

function resolveDuration() {
    const provider = getProvider(script.introAnimation)
    if (provider) {
        try {
            if (typeof provider.getDuration === "function") {
                const d = provider.getDuration()
                if (d > 0) return d-0.1
            }
            if (typeof provider.duration === "number" && provider.duration > 0) return provider.duration
        } catch (e) {}
    }
    return script.introDuration
}

function getProvider(texture) {
    if (!texture) return null
    try {
        if (texture.control) return texture.control
        if (typeof texture.getProvider === "function") return texture.getProvider()
    } catch (e) {}
    return null
}
