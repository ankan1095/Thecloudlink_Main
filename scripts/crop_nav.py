from PIL import Image

src_path = r"C:\Users\Ankan\.gemini\antigravity\brain\64bbd01a-c76d-4b72-9137-c5c70cc5cc49\.user_uploaded\media_1795335949666_df6d9307.jpg"
im = Image.open(src_path)
w, h = im.size
print("Size:", w, h)
crop_box = (0, int(h * 0.12), w, int(h * 0.25))
cropped = im.crop(crop_box)
cropped.save("qa/crop_navbar.png")
print("Saved qa/crop_navbar.png")

