"""Build the data and images for the interactive walkthrough on the project page.

Every number, tool ranking, reasoning text, answer and masked input shown in the walkthrough comes
from the run records listed in EXAMPLES below. The only hand-written text is in NOTES: a one- or
two-sentence comment per step, and those comments are checked against the records further down.

Writes:
  static/walkthrough/data.js          window.MEA_WALKTHROUGH = {...}
  static/walkthrough/vision_*.png     input image, tool overlays and masked inputs for the vision example

Run from anywhere with a Python that has numpy, Pillow and matplotlib:
  python website/scripts/build_walkthrough.py
"""
import difflib
import json
import re
from pathlib import Path

import numpy as np
from matplotlib import colormaps
from PIL import Image

TRIAL = Path(__file__).resolve().parents[2]          # .../trial_2
SITE = TRIAL / "website"
OUT = SITE / "static" / "walkthrough"

CUB_ROOT = TRIAL / "dataset_full" / "image" / "CUB_200_2011"
# "003.Sooty_Albatross" -> "Sooty Albatross"; keys are the 0-based class ids used in the run records.
CUB_CLASSES = {str(int(i) - 1): name.split(".", 1)[1].replace("_", " ")
               for i, name in (line.split() for line in (CUB_ROOT / "classes.txt").read_text().splitlines())}

# Untrained backbone vs. trained MEA, on the same question.
EXAMPLES = {
    "tabular": {
        "label": "Tabular · Breast Cancer",
        "dataset": "Breast Cancer (Wisconsin)", "model": "TabNN",
        "classes": {"0": "malignant", "1": "benign"},
        "base": "baseline_outputs/Qwen3.6_tabular/{kind}/tabular/cancer_tabnn/q1/64",
        "mea": "trained_outputs/Qwen3.6_tabular_withimage/{kind}/tabular/cancer_tabnn/q1/64",
    },
    "text": {
        "label": "Text · IMDB review",
        "dataset": "IMDB", "model": "two-layer neural network",
        "classes": {"0": "negative", "1": "positive"},
        "base": "baseline_outputs/Qwen3.6_text/{kind}/text/imdb_2layernn/q1/51",
        "mea": "trained_outputs/Qwen3.6_text_withImage/{kind}/text/imdb_2layernn/q1/51",
    },
    "vision": {
        "label": "Vision · CUB-200 bird",
        "dataset": "CUB-200-2011", "model": "ResNet-50",
        "classes": CUB_CLASSES,
        "base": "baseline_outputs/Qwen35B_VL_vision_withImage/{kind}/vision/cub_resnet/q1/82",
        "mea": "trained_outputs/Qwen3.6_vision_withImage/{kind}/vision/cub_resnet/q1/82",
        "mask_file": "mask_cub_resnet_82.png",
    },
}

TOOL_NAMES = {
    "shap": "SHAP", "lime": "LIME", "integrated_gradients": "Integrated Gradients",
    "gradcam": "Grad-CAM", "smoothgrad": "SmoothGrad", "guided_backprop": "Guided Backprop",
    "sensitivity_analysis": "Sensitivity analysis",
}
TOOL_SCORE_LABEL = {
    "shap": "SHAP value", "lime": "LIME weight", "integrated_gradients": "attribution",
    "sensitivity_analysis": "probability drop when removed",
}

# One comment per step. {placeholders} are filled from the records.
NOTES = {
    "tabular": {
        "question": "TabNN says malignant (p = {p0}). Which of the 30 features drove it?",
        "base_proposer": "Hedges: two knowledge tasks plus two attribution tools.",
        "base_tools": "The grounding task answers from medical knowledge, not from this model. SHAP and LIME disagree.",
        "base_actor": "Merges both rankings into eight features.",
        "base_check": "Barely moves the model: {p0} → {p1}.",
        "mea_proposer": "Commits to one tool that measures this model directly.",
        "mea_tools": "Masks one feature at a time and records the drop.",
        "mea_actor": "Reports the features with the largest drops.",
        "mea_check": "{p0} → {p1}: the prediction flips to {cls1}.",
    },
    "text": {
        "question": "The model says negative (p = {p0}). Which words drove it?",
        "base_proposer": "A grounding task for negative-sounding phrases, plus three tools.",
        "base_tools": "LIME and sensitivity analysis agree on “uneasy”, “awhile”, “stay”. “weird” pushes the other way.",
        "base_actor": "Picks what sounds negative to a person. Only “uneasy” is backed by the tools; “weird” works against the prediction.",
        "base_check": "Only {p0} → {p1}; still {cls1}.",
        "mea_proposer": "Sensitivity analysis alone.",
        "mea_tools": "Deletes one word at a time and records the drop.",
        "mea_actor": "Reports the words the model actually uses, even odd ones like “cabin”. Less intuitive, more faithful.",
        "mea_check": "{p0} → {p1}: the prediction flips to {cls1}.",
    },
    "vision": {
        "question": "ResNet-50 says Sooty Albatross (p = {p0}). Which region drove it?",
        "base_proposer": "Hedges: three language-model tasks plus four attribution tools.",
        "base_tools": "The language model boxes the “head” at {grounding_head}, which is the upper wing. SmoothGrad peaks lower, on the real head and neck.",
        "base_actor": "Boxes the upper wing as “head and bill” and says the maps agree. Only {sg_in_base} of SmoothGrad's strongest pixels fall inside.",
        "base_check": "No effect: {p0} → {p1}; still {cls1}.",
        "mea_proposer": "SmoothGrad alone.",
        "mea_tools": "SmoothGrad peaks on the head and neck.",
        "mea_actor": "Answers with SmoothGrad's box: {ratio1} of the image.",
        "mea_check": "{p0} → {p1}: the model now says {cls1}. A small box ({ratio1} of the image; untrained: {ratio0}), placed where the model looks.",
    },
}


def load(path_tmpl, kind):
    return TRIAL / path_tmpl.format(kind=kind)


def top_items(tool, res, k=6):
    """The tool's ranked list, as [{name, value}], in the order the tool reported it."""
    st = res.get("statistics", {})
    for key, name_key, val_key in [
        ("feature_sensitivity", "feature", "prob_drop"), ("feature_importance", "feature", None),
        ("word_sensitivity", "word", "prob_drop"), ("word_importance", "word", None),
        ("token_importance", "token", "attribution_score"),
    ]:
        if key in st:
            items = []
            for it in st[key]:
                v = it.get(val_key) if val_key else it.get("shap_value", it.get("weight"))
                items.append({"name": it[name_key], "value": round(float(v), 4)})
            return items[:k]
    return None


def autonomous(results):
    tasks = []
    for ttype, t in (results.get("autonomous_results") or {}).items():
        if not isinstance(t, dict) or not t.get("success"):
            continue
        r = t.get("result") or {}
        item = {"type": ttype, "query": t.get("query", ""), "explanation": r.get("explanation", "")}
        if "features" in r: item["features"] = r["features"]
        if "bounding_boxes" in r: item["boxes"] = r["bounding_boxes"]
        if "findings" in r and isinstance(r["findings"], list):
            item["spans"] = [f.get("text_span") for f in r["findings"] if isinstance(f, dict) and f.get("text_span")]
        tasks.append(item)
    return tasks


def removed_ranges(original, masked):
    """Character ranges of `original` that the evaluation removed, found by diffing the masked text."""
    a, b = re.split(r"(\s+)", original), re.split(r"(\s+)", masked)
    out, pos = [], 0
    starts = []
    for tok in a:
        starts.append(pos); pos += len(tok)
    sm = difflib.SequenceMatcher(a=a, b=b, autojunk=False)
    for op, i1, i2, j1, j2 in sm.get_opcodes():
        if op in ("delete", "replace"):
            for i in range(i1, i2):
                tok = a[i]
                if tok.strip() == "":
                    continue
                kept = b[j1:j2]
                # a word may lose only part of itself, e.g. "weird." -> "."
                core = tok
                for k in kept:
                    if k and k in tok and k.strip():
                        core = tok.replace(k, "", 1)
                        break
                off = tok.find(core)
                out.append([starts[i] + off, starts[i] + off + len(core)])
    return out


def run_record(ex, which, vision_dir):
    base = load(ex[which], "complete_results") / "complete_results.json"
    d = json.loads(base.read_text())
    q, s, r, f = d["question"], d["strategy"], d["results"], d["evaluation"]["faithfulness"]
    tools = [t["tool_name"] for t in s.get("selected_tools", [])]
    tres = []
    for t in tools:
        res = r["tool_results"].get(t, {})
        item = {"tool": t, "name": TOOL_NAMES.get(t, t), "score_label": TOOL_SCORE_LABEL.get(t, "")}
        ranked = top_items(t, res)
        if ranked: item["top"] = ranked
        if "suggested_bounding_box" in res: item["box"] = res["suggested_bounding_box"]
        if vision_dir is not None:
            item["image"] = f"static/walkthrough/vision_{which}_{t}.png"
        tres.append(item)
    rec = {
        "source": str(base.relative_to(TRIAL)),
        "strategy": s.get("strategy_type"),
        "strategy_reasoning": s.get("reasoning", ""),
        "tool_reasoning": (s.get("tool_selection") or {}).get("reasoning", ""),
        "tools": tools,
        "tool_results": tres,
        "tasks": autonomous(r),
        "explanation": r.get("explanation", ""),
        "output": r.get("output", {}),
        "faith": {
            "score": round(f["score"], 4), "p0": round(f["p_original"], 4), "p1": round(f["p_modified"], 4),
            "cls0": ex["classes"][f["original_class"]], "cls1": ex["classes"][f["modified_class"]],
            "flipped": f["original_class"] != f["modified_class"],
            "ratio": round(f["details"].get("region_ratio", 0), 4),
        },
    }
    return q, rec


def overlay(img, heat, alpha=0.5):
    rgb = colormaps["jet"](np.clip(heat, 0, 1))[..., :3]
    return Image.fromarray((np.asarray(img, dtype=np.float32) / 255 * (1 - alpha) + rgb * alpha).clip(0, 1).__mul__(255).astype(np.uint8))


def crop_panel(fig_path, index):
    """Crop the index-th image panel out of a matplotlib figure (white background, panels side by side)."""
    a = np.asarray(Image.open(fig_path).convert("RGB")).astype(int)
    ink = (a < 235).any(axis=2)
    cols = ink.mean(axis=0) > 0.5
    runs, start = [], None
    for x, c in enumerate(list(cols) + [False]):
        if c and start is None: start = x
        if not c and start is not None:
            if x - start > 100: runs.append((start, x))
            start = None
    x0, x1 = runs[index]
    rows = ink[:, x0:x1].mean(axis=1) > 0.9
    ys = np.where(rows)[0]
    return Image.open(fig_path).convert("RGB").crop((x0, ys[0], x1, ys[-1] + 1))


def model_input(image_path):
    """The 224x224 image the classifier sees: torchvision Resize(224) + CenterCrop(224), as in
    models_to_read/vision/load_cub_resnet.py (Resize truncates the long side)."""
    im = Image.open(image_path).convert("RGB")
    w, h = im.size
    im = im.resize((224, int(224 * h / w)) if w <= h else (int(224 * w / h), 224), Image.BILINEAR)
    w, h = im.size
    left, top = int(round((w - 224) / 2.0)), int(round((h - 224) / 2.0))
    return im.crop((left, top, left + 224, top + 224))


def build_vision(ex, recs, q):
    """Rebuild the model input from the original photo, check it against both saved masked inputs
    (identical outside each answer box, grey inside), then make the tool overlays from the saved heatmaps."""
    img = model_input(CUB_ROOT / "images" / q["image_path"].split("/images/", 1)[1])
    a = np.asarray(img)
    for which in ("base", "mea"):
        mk = np.asarray(Image.open(load(ex[which], "masked_inputs") / ex["mask_file"]).convert("RGB"))
        x1, y1, x2, y2 = recs[which]["output"]["bounding_box"]
        outside = np.ones((224, 224), bool)
        outside[y1:y2, x1:x2] = False
        assert (mk[outside] == a[outside]).all(), f"rebuilt input differs from the {which} masked input"
        assert (mk[~outside] == 128).all(), f"{which} box is not grey-filled"
        Image.fromarray(mk).save(OUT / f"vision_{which}_masked.png")
    img.save(OUT / "vision_input.png")
    for which in ("base", "mea"):
        xdir = load(ex[which], "xai_outputs")
        for t in recs[which]["tools"]:
            prefix = {"integrated_gradients": "ig"}.get(t, t)
            heat = list(xdir.glob(f"{prefix}_*_heatmap.npy"))
            if heat:
                overlay(img, np.load(heat[0])).save(OUT / f"vision_{which}_{t}.png")
            else:   # LIME saves no heatmap: use the panel that outlines its top positive segments
                fig = next(xdir.glob(f"{prefix}_*.png"))
                crop_panel(fig, 1).resize((224, 224), Image.LANCZOS).save(OUT / f"vision_{which}_{t}.png")


def fmt(x):
    return f"{x:.3f}"


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    data = {}
    for key, ex in EXAMPLES.items():
        recs, q = {}, None
        for which in ("base", "mea"):
            q, recs[which] = run_record(ex, which, OUT if key == "vision" else None)
        fb, fm = recs["base"]["faith"], recs["mea"]["faith"]
        assert fb["p0"] == fm["p0"], "the two runs must score the same input"
        item = {
            "label": ex["label"], "modality": key, "dataset": ex["dataset"], "model": ex["model"],
            "question": q["question"], "prediction": fb["cls0"], "p0": fb["p0"],
            "base": recs["base"], "mea": recs["mea"],
        }
        if key == "tabular":
            item["features"] = q["features"]
            for which in ("base", "mea"):
                masked = json.loads((load(ex[which], "masked_inputs") / "mask_cancer_tabnn_64.json").read_text())
                recs[which]["masked"] = {k: v for k, v in masked.items() if v != q["features"][k]}
                assert set(recs[which]["masked"]) <= set(recs[which]["output"]["feature_keys"])
        elif key == "text":
            text = q["features"]["text"]
            item["text"] = text
            for which in ("base", "mea"):
                masked = (load(ex[which], "masked_inputs") / "mask_imdb_2layernn_51.txt").read_text()
                recs[which]["removed"] = removed_ranges(text, masked)
        else:
            build_vision(ex, recs, q)
            item["image"] = "static/walkthrough/vision_input.png"
            item["image_size"] = 224
            recs["base"]["masked_image"] = "static/walkthrough/vision_base_masked.png"
            recs["mea"]["masked_image"] = "static/walkthrough/vision_mea_masked.png"

        # Fill the notes and check the claims they make against the records.
        ctx_base = {"p0": fmt(fb["p0"]), "p1": fmt(fb["p1"]), "cls1": fb["cls1"]}
        ctx_mea = {"p0": fmt(fm["p0"]), "p1": fmt(fm["p1"]), "cls1": fm["cls1"],
                   "ratio1": f"{fm['ratio']:.0%}", "ratio0": f"{fb['ratio']:.0%}"}
        if key == "vision":
            base_box, mea_box = recs["base"]["output"]["bounding_box"], recs["mea"]["output"]["bounding_box"]
            assert recs["base"]["tools"] == ["gradcam", "integrated_gradients", "smoothgrad", "lime"]
            assert [t["type"] for t in recs["base"]["tasks"]] == ["grounding", "reasoning", "comparison"]
            assert recs["mea"]["tools"] == ["smoothgrad"] and not recs["mea"]["tasks"]
            assert mea_box == next(t for t in recs["mea"]["tool_results"] if t["tool"] == "smoothgrad")["box"]
            raw = json.loads((load(ex["base"], "complete_results") / "complete_results.json").read_text())
            head = next(f["bbox"] for f in raw["results"]["autonomous_results"]["grounding"]["result"]["findings"] if f["feature"] == "head")
            assert "head and bill" in recs["base"]["explanation"]
            # SmoothGrad's strongest pixels (top 1%): the same in both runs, peak below the untrained box, inside MEA's.
            def inside(b, xs, ys): return (xs >= b[0]) & (xs < b[2]) & (ys >= b[1]) & (ys < b[3])
            for which in ("base", "mea"):
                heat = np.load(next(load(ex[which], "xai_outputs").glob("smoothgrad_*_heatmap.npy")))
                ys, xs = np.where(heat >= np.quantile(heat, 0.99))
                py, px = np.unravel_index(heat.argmax(), heat.shape)
                assert py >= base_box[3] and inside(mea_box, np.array([px]), np.array([py]))[0], (which, px, py)
                in_base, in_mea = inside(base_box, xs, ys).mean(), inside(mea_box, xs, ys).mean()
                assert in_base < 0.25 and in_mea > 0.95, (which, in_base, in_mea)
                if which == "base": sg_in_base = in_base
            ctx_base["grounding_head"] = str(head).replace(",", ", ").replace("  ", " ")
            ctx_base["sg_in_base"] = f"{sg_in_base:.0%}"
            assert fb["p1"] >= fb["p0"] and not fb["flipped"] and fm["flipped"]
        if key == "text":
            def ranked(sign):
                return {w["name"].strip(".,?!").lower() for t in recs["base"]["tool_results"] for w in t["top"] if sign * w["value"] > 0}
            spans = recs["base"]["output"]["text_spans"]
            assert [s for s in spans if s.lower() in ranked(+1)] == ["uneasy"]
            assert [s for s in spans if s.lower() in ranked(-1)] == ["weird"]
            for tool in ("lime", "sensitivity_analysis"):
                top = next(t for t in recs["base"]["tool_results"] if t["tool"] == tool)["top"]
                assert [w["name"] for w in top[:3]] == ["uneasy", "awhile", "stay"], (tool, top[:3])
                assert any(w["name"].startswith("weird") and w["value"] < 0 for w in top), tool
            assert len(recs["mea"]["output"]["text_spans"]) == 6
            sens = next(t for t in recs["base"]["tool_results"] if t["tool"] == "sensitivity_analysis")["top"]
            assert any(w["name"].startswith("weird") and w["value"] < 0 for w in sens)
        if key == "tabular":
            assert len(recs["base"]["output"]["feature_keys"]) == len(recs["mea"]["output"]["feature_keys"]) == 8
        notes = {}
        for step, txt in NOTES[key].items():
            ctx = {"p0": fmt(fb["p0"])}
            ctx.update(ctx_base if step.startswith("base") else ctx_mea if step.startswith("mea") else {})
            notes[step] = txt.format(**ctx)
        item["notes"] = notes
        assert fm["score"] > fb["score"]
        data[key] = item

    js = "/* Built by scripts/build_walkthrough.py from the run records named in each 'source'. Do not edit by hand. */\n"
    js += "window.MEA_WALKTHROUGH = " + json.dumps(data, ensure_ascii=False, indent=1) + ";\n"
    (OUT / "data.js").write_text(js)
    print("wrote", OUT / "data.js", f"{len(js) // 1024} KB")
    for k, v in data.items():
        print(f"  {k:8s} base {v['base']['faith']['score']:.3f} ({v['base']['source']})")
        print(f"  {'':8s} MEA  {v['mea']['faith']['score']:.3f} ({v['mea']['source']})")


if __name__ == "__main__":
    main()
