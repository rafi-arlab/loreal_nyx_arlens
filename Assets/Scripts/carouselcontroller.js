//@input Component.ScriptComponent carousel
//@input Component.Image image
//@input Asset.Material butterflymat
script.createEvent("OnStartEvent").bind(() => {
    if (!script.carousel || !script.image) {
        print("WARNING: CarouselController missing carousel or image input")
        return
    }
    if (!script.carousel.onSelectionUpdate) {
        print("WARNING: bound script has no onSelectionUpdate (wrong script assigned?)")
        return
    }

    script.carousel.onSelectionUpdate.add((_index, texture, color) => {
        if (texture) script.image.mainPass.baseTex = texture
        script.butterflymat.mainPass.colorTint = color
        if (color) script.image.mainPass.baseColor = color
    })

    const initialTex = script.carousel.getSelectedImage && script.carousel.getSelectedImage()
    if (initialTex) script.image.mainPass.baseTex = initialTex
    const initialColor = script.carousel.getSelectedColor && script.carousel.getSelectedColor()
    if (initialColor) script.image.mainPass.baseColor = initialColor
})
