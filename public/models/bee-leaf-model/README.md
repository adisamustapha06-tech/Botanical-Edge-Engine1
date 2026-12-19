# Swappable On-Device Leaf Model Slot

BEE v2.4 supports swapping in a trained TensorFlow.js (or TFJS-converted TFLite) crop leaf classifier without changing the UI code.

Place your trained model files in this directory:

- `model.json` — TensorFlow.js `LayersModel` or `GraphModel` topology
- `group1-shard*.bin` — Model weight shard files referenced by `model.json`
- `labels.json` — JSON array mapping output class indices to BEE Codex IDs, for example:

```json
[
  "maize-faw",
  "maize-nitrogen",
  "cassava-potassium",
  "tomato-calcium",
  "tomato-blight",
  "pepper-magnesium",
  "yam-phosphorus",
  "yam-anthracnose",
  "rice-zinc",
  "cocoa-iron-phosphorus",
  "cocoa-blackpod",
  "plantain-potassium",
  "plantain-sigatoka",
  "healthy"
]
```

Expected input shape: `[1, 224, 224, 3]` normalized RGB (`0..1`).
When `model.json` is absent, BEE keeps the app install size small, saves offline photos to the IndexedDB sync queue ("Waiting for network"), and opens the offline visual Symptom Matcher in the Crop Problem Codex.
