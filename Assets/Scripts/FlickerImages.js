// Flickers the filled-in child of each outline image like a broken light.
// Each entry independently picks its own "mostly visible" or "mostly invisible" default.
// On each flicker event the image rapidly toggles in-out-in-out a few times, then sticks
// back at its default state. Each entry runs its own random schedule so they don't sync.

/*
  @typedef FlickerEntry
  @property {SceneObject} outline
  @property {bool} mostlyVisible {"label":"Mostly Visible"}
*/

//@input FlickerEntry[] entries {"label":"Flicker Items"}

//@ui {"widget":"separator"}
//@ui {"widget":"label", "label":"Alpha Levels"}
//@input float visibleAlpha = 1.0 {"widget":"slider", "min":0, "max":1, "step":0.01, "label":"Visible Alpha"}
//@input float invisibleAlpha = 0.0 {"widget":"slider", "min":0, "max":1, "step":0.01, "label":"Invisible Alpha"}

//@ui {"widget":"separator"}
//@ui {"widget":"label", "label":"Flicker Timing"}
//@input float intervalMin = 2.0 {"label":"Min Interval (s)", "hint":"Shortest gap between flicker events"}
//@input float intervalMax = 5.0 {"label":"Max Interval (s)", "hint":"Longest gap between flicker events"}

//@ui {"widget":"label", "label":"Burst Pattern"}
//@input int cyclesMin = 2 {"label":"Min Toggle Cycles", "hint":"Each cycle = one in-out flick. 2 cycles = 'in out in out' then sticks."}
//@input int cyclesMax = 3 {"label":"Max Toggle Cycles"}
//@input float toggleStepMin = 0.04 {"label":"Min Step (s)", "hint":"Duration of one in OR one out within the burst"}
//@input float toggleStepMax = 0.09 {"label":"Max Step (s)"}

//@ui {"widget":"separator"}
//@input bool useChildImage = true {"label":"Use Child Image", "hint":"On = flicker the first child's Image. Off = flicker the parent's own Image."}

script.createEvent("OnStartEvent").bind(onStart);

function onStart() {
    if (!script.entries || script.entries.length === 0) {
        print("FlickerImages: no entries assigned");
        return;
    }

    script.entries.forEach((entry) => {
        if (!entry || !entry.outline) return;
        const img = resolveFlickerImage(entry.outline);
        if (!img) {
            print("FlickerImages: " + entry.outline.name + " has no flickerable Image (child or self)");
            return;
        }
        startFlicker(img, entry.mostlyVisible);
    });
}

function resolveFlickerImage(outlineSo) {
    if (script.useChildImage) {
        if (outlineSo.getChildrenCount() === 0) return null;
        return outlineSo.getChild(0).getComponent("Component.Image");
    }
    return outlineSo.getComponent("Component.Image");
}

function startFlicker(img, mostlyVisible) {
    const base = img.mainPass.baseColor;
    const r = base.r, g = base.g, b = base.b;

    const defaultAlpha = mostlyVisible ? script.visibleAlpha : script.invisibleAlpha;
    const flickerAlpha = mostlyVisible ? script.invisibleAlpha : script.visibleAlpha;

    setAlpha(img, r, g, b, defaultAlpha);
    scheduleNextEvent(img, r, g, b, defaultAlpha, flickerAlpha);
}

function scheduleNextEvent(img, r, g, b, defaultAlpha, flickerAlpha) {
    const wait = randRange(script.intervalMin, script.intervalMax);

    new global.CustomTween({
        duration: wait,
        easing: global.Easings.Linear,
        onUpdate: () => { /* idle */ },
        onComplete: () => {
            const cycles = Math.max(1, Math.round(randRange(script.cyclesMin, script.cyclesMax)));
            runBurst(img, r, g, b, defaultAlpha, flickerAlpha, cycles);
        }
    }).start();
}

// Each burst plays N cycles of [snap-to-flicker → snap-back-to-default] then schedules the next event.
function runBurst(img, r, g, b, defaultAlpha, flickerAlpha, cyclesRemaining) {
    if (cyclesRemaining <= 0) {
        scheduleNextEvent(img, r, g, b, defaultAlpha, flickerAlpha);
        return;
    }

    snapTo(img, r, g, b, defaultAlpha, flickerAlpha, () => {
        snapTo(img, r, g, b, flickerAlpha, defaultAlpha, () => {
            runBurst(img, r, g, b, defaultAlpha, flickerAlpha, cyclesRemaining - 1);
        });
    });
}

function snapTo(img, r, g, b, fromAlpha, toAlpha, onComplete) {
    const dur = Math.max(randRange(script.toggleStepMin, script.toggleStepMax), 0.001);
    new global.CustomTween({
        duration: dur,
        easing: global.Easings.Linear,
        onUpdate: (t) => {
            setAlpha(img, r, g, b, fromAlpha + t * (toAlpha - fromAlpha));
        },
        onComplete: onComplete
    }).start();
}

function setAlpha(img, r, g, b, a) {
    img.mainPass.baseColor = new vec4(r, g, b, a);
}

function randRange(min, max) {
    return min + Math.random() * (max - min);
}
