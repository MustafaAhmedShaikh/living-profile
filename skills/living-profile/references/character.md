# Making the character

Goal: one approved base picture, then every other pose made **from that base picture**, not from the photo. That is what keeps the face the same.

## 1. Choose how to make pictures

Use the first one that is available:

1. **Your own image tool**, if it accepts a reference picture.
2. **A service the user has connected** that edits images from a reference. Before the first call, tell the user the service name, that their photo is sent to it, and the total cost for the base and all poses. Wait for a yes.
3. **The user makes them.** Give them the prompts below to paste into any image tool that accepts a photo. Tell them the file names and the folder to save in.

A tool that only takes text cannot keep a likeness. Don't use one for photos.

**Handing over the photo:** use the tool's own file input or upload. Never put a photo on a public file host, paste site or repository just to get a link for it. If the tool only accepts links and has no upload of its own, use option 3.

Download every result as soon as it is ready. Result links often expire within an hour. While the base picture's own result link still works, you can use it as the reference for the poses.

## 2. Check the photo

It should show one person, facing the camera, with good light and the whole head visible. If it has several people, sunglasses or heavy shadow, ask for another. If the person looks under 18, don't use the photo. Offer a character from a description instead.

## 3. Base picture

Ask which style they like: soft 3D animation (default), clay, flat illustration or anime. Describe a style, never a studio, artist or existing character. Attach the photo and send:

> Turn the person in this photo into an original [STYLE] character. Keep what makes them recognisable: face shape, skin tone, hairstyle and hair colour, facial hair, glasses, head covering and any distinctive features. Do not make them younger, slimmer or lighter-skinned. Friendly, relaxed expression, mouth closed, eyes open, looking straight at the camera. Wearing [CLOTHES]. Framed from the waist up, facing forward, arms down, with empty space above the hair and on both sides. The body runs off the bottom edge of the picture only. Soft, even studio light. The background is one flat, solid green colour, hex 00B140, with no shadow, gradient, floor or objects. No green on the character. No text, logo or watermark. Portrait orientation, 4:5.

If they wear green, use flat magenta (hex FF00C8) for every picture instead.

Show the user the result next to nothing else and ask, **"Does this feel like you?"** Change it until they say yes. Save it as `base.png`.

## 4. Poses

For each pose, attach **base.png** and send:

> Edit this picture. Keep the same character, face, hair, clothes, art style, lighting, camera, size and position in the frame, and the same flat green background. Change only this: [CHANGE].

| File | [CHANGE] |
|---|---|
| `smile` | a big, warm smile with teeth showing |
| `laugh` | laughing with the mouth open and the eyes squeezed happily |
| `blink` | both eyes gently closed; everything else exactly the same |
| `waving` | smiling and waving with one raised hand, elbow bent and close to the body, the whole hand inside the frame |
| `pointing` | smiling and pointing with one hand toward the right side of the picture, elbow bent and close to the body, the whole hand inside the frame |
| `thinking` | one hand on the chin, looking up to the side, curious |

Do `smile` first and compare it with the base. If the face or framing drifts, fix that before making the rest. Try a pose twice at most, then leave it out.

## 5. If they already have a character

- Transparent PNG or plain background: use it as it is.
- Busy background: ask your image tool to keep the character unchanged and replace the background with flat green, or use any background remover.
- Only one picture: make the poses from it with the step 4 prompts if they own the character and agree. Otherwise use the one picture.

## Their own room (optional)

The built-in rooms are `studio`, `space` and `city`. For a room of their own, make a wide picture of an **empty** room: no people, no text, darker on the left where the name goes, and nothing important in the lower fifth. Then run `node prepare.mjs WORK --room picture.png`. You can also draw the room as an SVG, which stays sharp and can move. See style.md.
