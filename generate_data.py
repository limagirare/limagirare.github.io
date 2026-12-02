#!/usr/bin/env python3
"""Génère data/gallery.json, data/aviron.json et les miniatures (thumbs/*.webp).
Usage (à la racine du dépôt) :  pip install pillow && python3 generate_data.py
Sans Pillow, les JSON sont générés quand même (sans miniatures ni dimensions)."""
import json, os, glob
try:
    from PIL import Image, ImageOps
except ImportError:
    Image = None
    print("[!] Pillow absent : pas de miniatures (pip install pillow)")

THUMB = 480  # taille max des miniatures (px)
os.makedirs("data", exist_ok=True)

def load(path):
    try:
        with open(path, encoding="utf-8-sig") as f:
            return json.load(f)
    except (OSError, json.JSONDecodeError) as e:
        print(f"[!] {path} : {e}")

def resolve(base, fn):
    """Renvoie le vrai chemin du fichier, même si la casse du nom diffère (sinon None)."""
    cur = base
    for part in fn.replace("\\", "/").split("/"):
        try:
            names = os.listdir(cur)
        except OSError:
            return None
        hit = part if part in names else next((n for n in names if n.lower() == part.lower()), None)
        if hit is None:
            return None
        cur = f"{cur}/{hit}"
    return cur if os.path.isfile(cur) else None

def media(path):
    """Renvoie (thumb, largeur, hauteur) ; crée la miniature si besoin."""
    if not Image:
        return path, None, None
    t = "thumbs/" + os.path.splitext(path)[0] + ".webp"
    try:
        with Image.open(path) as im:
            im = ImageOps.exif_transpose(im)
            w, h = im.size
            if not os.path.exists(t) or os.path.getmtime(t) < os.path.getmtime(path):
                os.makedirs(os.path.dirname(t), exist_ok=True)
                im.thumbnail((THUMB, THUMB))
                im.convert("RGB").save(t, "WEBP", quality=75, method=6)
        return t, w, h
    except Exception as e:
        print(f"[!] miniature impossible pour {path} : {e}")
        return path, None, None

def photo(pid, path, **extra):
    thumb, w, h = media(path)
    return {"id": pid, "src": path, "thumb": thumb, "w": w, "h": h, **extra}

def dirs(pattern):
    return sorted(d for d in glob.glob(pattern) if os.path.isdir(d) and not d.startswith("img/aviron_events/.") )

# ---------- Galerie : img/<groupe>/metadata.json ----------
gallery, pid = [], 1
for gdir in dirs("img/*"):
    meta = load(f"{gdir}/metadata.json") if os.path.exists(f"{gdir}/metadata.json") else None
    if not meta:
        if not os.path.exists(f"{gdir}/metadata.json") and not gdir.endswith("aviron_events"):
            print(f"[!] {gdir} ignoré : pas de metadata.json")
        continue
    print(f"[i] {gdir} : {len(meta.get('images', []))} image(s) déclarée(s)")
    for im in meta.get("images", []):
        fn = im.get("filename")
        path = resolve(gdir, fn) if fn else None
        if path:
            gallery.append(photo(pid, path,
                title=im.get("title", "Titre inconnu"),
                description=im.get("description", ""),
                theme=im.get("theme", meta.get("theme", "general")),
                groupId=im.get("groupId", meta.get("groupId", os.path.basename(gdir))),
                displayInGrid=im.get("displayInGrid", meta.get("defaultDisplayInGrid", True))))
            pid += 1
        else:
            print(f"[!] image manquante dans {gdir} : {fn}")

for p in sorted(glob.glob("img/*")):  # photos indépendantes
    if os.path.isfile(p) and p.lower().endswith((".jpg", ".jpeg", ".png", ".gif", ".webp")):
        name = os.path.splitext(os.path.basename(p))[0]
        gallery.append(photo(pid, p, title=name, description="", theme="mix",
                             groupId=f"independant_{name}", displayInGrid=True))
        pid += 1

with open("data/gallery.json", "w", encoding="utf-8") as f:
    json.dump(gallery, f, ensure_ascii=False, separators=(",", ":"))

# ---------- Aviron : img/aviron_events/<event>/metadata.json ----------
events, pid = [], 1
for edir in dirs("img/aviron_events/*"):
    meta = load(f"{edir}/metadata.json") if os.path.exists(f"{edir}/metadata.json") else None
    if not meta:
        print(f"[!] metadata.json manquant : {edir}")
        continue
    folder, eid = os.path.basename(edir), meta.get("eventId", os.path.basename(edir))
    photos = []
    for im in meta.get("photos", []):
        fn = im.get("filename")
        path = resolve(edir, fn) if fn else None
        if path:
            photos.append(photo(pid, path,
                title=im.get("title", ""), description=im.get("description", ""),
                groupId=im.get("groupId", f"{eid}_default_group")))
            pid += 1
        else:
            print(f"[!] image manquante dans {edir} : {fn}")
    if photos:
        events.append({"eventId": eid,
                       "eventName": meta.get("eventName", folder.replace("_", " ").capitalize()),
                       "eventDescription": meta.get("eventDescription", ""),
                       "photos": photos})

with open("data/aviron.json", "w", encoding="utf-8") as f:
    json.dump(events, f, ensure_ascii=False, separators=(",", ":"))
print(f"OK : {len(gallery)} photos, {len(events)} événement(s)")
