// Samples the average pixel color from an Image's source texture and sets it as the
// user's skin tone on a target carousel controller.
//
// Setup requirement: the source Image's texture must be readable. Easiest way is to use a
// small Render Target (e.g., 8×8 px) that captures the face/cheek area via face tracking.
// Tiny render targets average naturally and are cheap to read.

//@input Asset.Texture sourceTexture {"label":"Skin Source Texture", "hint":"Direct reference to a Render Target / procedural texture showing the user's skin. Preferred over sourceImage."}
//@input Component.Image sourceImage {"label":"Skin Source Image", "hint":"Alternative: an Image displaying a render-target texture. Used only if sourceTexture is empty."}
//@input Component.ScriptComponent carouselController {"label":"Carousel Controller", "hint":"The carouselcontroller.js script — its setUserSkinTone() will be called"}
//@input float sampleInterval = 0.5 {"label":"Sample Interval (s)", "hint":"How often to re-sample the skin tone"}
//@input bool autoStart = true {"label":"Auto Start"}

var elapsed = 0
var running = false

script.createEvent("OnStartEvent").bind(() => {
    if (script.autoStart) script.start()
})

script.start = function () {
    if (running) return
    running = true
    elapsed = 0
    print("SkinSampler: started, interval " + script.sampleInterval + "s")
    const updateEvent = script.createEvent("UpdateEvent")
    updateEvent.bind(() => {
        if (!running) return
        elapsed += getDeltaTime()
        if (elapsed >= script.sampleInterval) {
            elapsed = 0
            sampleSkinTone()
        }
    })
}

script.stop = function () {
    running = false
}

// Public API: trigger a single sample on demand
script.sampleNow = function () {
    sampleSkinTone()
}

function sampleSkinTone() {
    // Prefer direct texture reference; fall back to sourceImage's baseTex
    var tex = script.sourceTexture
    if (!tex && script.sourceImage) tex = script.sourceImage.mainPass.baseTex
    if (!tex) {
        print("SkinSampler: ! no source — assign either sourceTexture or sourceImage")
        return
    }

    const provider = tex.control || (typeof tex.getProvider === "function" ? tex.getProvider() : null)
    if (!provider) {
        print("SkinSampler: ! texture has no readable provider — needs to be a Render Target")
        return
    }

    // Diagnostic: list what's actually on the provider so we know what API is available
    var providerKeys = []
    for (var key in provider) providerKeys.push(key)
    print("SkinSampler: provider has these properties/methods: " + providerKeys.slice(0, 30).join(", "))

    var pixels = null
    try {
        if (typeof provider.getPixels === "function") pixels = provider.getPixels()
    } catch (e) { print("SkinSampler: getPixels() threw: " + e) }
    if (!pixels) {
        try {
            if (typeof provider.copyFrame === "function") pixels = provider.copyFrame()
        } catch (e) { print("SkinSampler: copyFrame() threw: " + e) }
    }
    if (!pixels) {
        // Try newer API: provider.getColorTexture().getPixels() or similar
        try {
            if (provider.colorTexture && provider.colorTexture.control && typeof provider.colorTexture.control.getPixels === "function") {
                pixels = provider.colorTexture.control.getPixels()
            }
        } catch (e) {}
    }

    if (!pixels) {
        print("SkinSampler: ! could not read pixels. The provider above doesn't have getPixels()/copyFrame().")
        print("SkinSampler: ! Make sure the source Image's texture is a RENDER TARGET (not the raw camera feed).")
        return
    }

    const width = tex.getWidth()
    const height = tex.getHeight()
    const count = pixels.length / 4
    if (count <= 0) {
        print("SkinSampler: ! empty pixel buffer")
        return
    }

    var r = 0, g = 0, b = 0
    for (var i = 0; i < pixels.length; i += 4) {
        r += pixels[i]
        g += pixels[i + 1]
        b += pixels[i + 2]
    }
    r /= count; g /= count; b /= count
    if (r > 1.5 || g > 1.5 || b > 1.5) { r /= 255; g /= 255; b /= 255 }

    const avgColor = new vec4(r, g, b, 1)
    const r255 = Math.round(r * 255)
    const g255 = Math.round(g * 255)
    const b255 = Math.round(b * 255)
    print("SkinSampler: sampled " + count + " px (" + width + "x" + height + ") → rgb(" + r255 + ", " + g255 + ", " + b255 + ") = (" + r.toFixed(3) + ", " + g.toFixed(3) + ", " + b.toFixed(3) + ")")

    if (!script.carouselController) {
        print("SkinSampler: ! carouselController not assigned, cannot push skin tone")
        return
    }
    if (!script.carouselController.setUserSkinTone) {
        print("SkinSampler: ! bound script has no setUserSkinTone()")
        return
    }
    script.carouselController.setUserSkinTone(avgColor)
    print("SkinSampler: → pushed to carouselController.setUserSkinTone()")
}
