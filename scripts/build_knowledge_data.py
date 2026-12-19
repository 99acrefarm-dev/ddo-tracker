"""Distill public named gear DB (ddo-gear-planner) and Mini-Builder knowledge (DDOBuilderV2)."""
import json
import pathlib
import xml.etree.ElementTree as ET

SCRATCH = pathlib.Path(r"D:\Users\99acr\.gemini\antigravity\brain\73bc6fad-bfc8-40cd-b86c-185dec6ed1c1\scratch")
PUBLIC_DATA = pathlib.Path(r"d:\Users\99acr\ddotracker\public\data")
PUBLIC_DATA.mkdir(parents=True, exist_ok=True)
SRC_DATA = pathlib.Path(r"d:\Users\99acr\ddotracker\src\data")
SRC_DATA.mkdir(parents=True, exist_ok=True)

# 1. Compact Named Gear DB -> public/data/named-gear.json
raw_items = json.loads((SCRATCH / "gp_items.json").read_text(encoding="utf-8"))
raw_sets = json.loads((SCRATCH / "gp_sets.json").read_text(encoding="utf-8"))

compact_items = []
for it in raw_items:
    affixes = []
    for a in (it.get("affixes") or [])[:8]:
        nm = a.get("name") or ""
        val = a.get("value")
        tp = a.get("type") or ""
        if tp == "Bool" or val in (1, "1", None, ""):
            affixes.append(nm)
        else:
            affixes.append(f"{nm} {val} ({tp})" if tp and tp != "Enhancement" else f"{nm} {val}")
    compact_items.append({
        "n": it.get("name"),
        "ml": it.get("ml") or 0,
        "s": it.get("slot") or "",
        "t": it.get("type") or "",
        "q": (it.get("quests") or [])[:2],
        "sets": it.get("sets") or [],
        "a": affixes,
        "u": it.get("url") or "",
    })

compact_sets = {}
for sname, tiers in raw_sets.items():
    compact_sets[sname] = [
        {
            "th": t.get("threshold"),
            "a": [
                f"{a.get('name')} {a.get('value')} ({a.get('type')})"
                if a.get("type") and a.get("type") != "Bool"
                else a.get("name")
                for a in (t.get("affixes") or [])[:8]
            ],
        }
        for t in (tiers or [])
    ]

(PUBLIC_DATA / "named-gear.json").write_text(
    json.dumps({"items": compact_items, "sets": compact_sets}, separators=(",", ":")),
    encoding="utf-8",
)
print(f"Wrote named-gear.json: {len(compact_items)} items, {len(compact_sets)} sets, {(PUBLIC_DATA / 'named-gear.json').stat().st_size:,} bytes")

# 2. Mini-Builder Knowledge -> public/data/builder-knowledge.json
tree_files = json.loads((SCRATCH / "ddob_trees.json").read_text(encoding="utf-8"))
epic_destinies = []
universal_trees = []
racial_trees = []
class_trees = []

DESTINY_KEYWORDS = {
    "Draconic Incarnation", "Divine Crusader", "Exalted Angel", "Fatesinger",
    "Fury of the Wild", "Grandmaster of Flowers", "Legendary Dreadnought",
    "Machrotech", "Magus of the Eclipse", "Primal Avatar", "Shadowdancer",
    "Shiradi Champion", "Unyielding Sentinel",
}
UNIVERSAL_KEYWORDS = {
    "Falconry", "Feydark Illusionist", "Harper Agent", "Horizon Walker",
    "Inquisitive", "Vistani Knife Fighter",
}
RACIAL_KEYWORDS = {
    "Aasimar", "Aasimar Scourge", "Bladeforged", "Deep Gnome", "Dhampir",
    "Dragonborn", "Drow", "Duergar", "Dwarf", "Eladrin", "Eladrin Chaosmancer",
    "Elf", "Gnome", "Half-Elf", "Half-Orc", "Halfling", "Human", "Morninglord",
    "Purple Dragon Knight", "Razorclaw Shifter", "Shadar-Kai", "Shifter",
    "Sun Elf", "Tabaxi", "Tabaxi Trailblazer", "Tiefling", "Tiefling Scoundrel",
    "Warforged", "Wood Elf",
}

import re as _re
for fn in sorted(tree_files):
    if not fn.endswith(".tree.xml"):
        continue
    raw = fn[:-len(".tree.xml")]
    # Split CamelCase & underscores cleanly
    if "_" in raw:
        name = raw.replace("_", ": ")
        name = _re.sub(r"([a-z])([A-Z])", r"\1 \2", name).strip()
    else:
        name = _re.sub(r"([a-z])([A-Z])", r"\1 \2", raw).strip()
    compact = raw.lower().replace("_", "")
    if any(d.lower().replace(" ", "") in compact for d in DESTINY_KEYWORDS):
        epic_destinies.append(name)
    elif any(u.lower().replace(" ", "") in compact for u in UNIVERSAL_KEYWORDS):
        universal_trees.append(name)
    elif any(r.lower().replace(" ", "").replace("-", "") == compact for r in RACIAL_KEYWORDS) or compact in {"aasimarscourgeoftheundead", "darkbargainer", "eladrinchaosmancer", "razorclaw", "shifter", "sunelfmorninglord", "tieflingscoundrel", "duergarmindcleaver", "tabaxitrailblazer"}:
        racial_trees.append(name)
    else:
        class_trees.append(name)

# Parse Feats.xml
feats = []
feats_root = ET.fromstring((SCRATCH / "ddob_Feats.xml").read_text(encoding="utf-8", errors="ignore"))
for f in feats_root.findall(".//Feat"):
    nm = (f.findtext("Name") or "").strip()
    if not nm or nm.startswith("TODO"):
        continue
    desc = (f.findtext("Description") or "").strip().replace("\n", " ")[:220]
    group = (f.findtext("Group") or "").strip()
    if not group:
        group = "General"
    feats.append({"n": nm, "g": group, "d": desc})

# Deduplicate feats by name
seen_f = set()
dedup_feats = []
for f in feats:
    if f["n"] in seen_f:
        continue
    seen_f.add(f["n"])
    dedup_feats.append(f)

# Parse Spells.xml
spells = []
spells_root = ET.fromstring((SCRATCH / "ddob_Spells.xml").read_text(encoding="utf-8", errors="ignore"))
for sp in spells_root.findall(".//Spell"):
    nm = (sp.findtext("Name") or "").strip()
    if not nm:
        continue
    school = (sp.findtext("School") or "").strip()
    desc = (sp.findtext("Description") or "").strip().replace("\n", " ")[:180]
    lvls = {}
    for tag in ["Alchemist", "Artificer", "Bard", "Cleric", "Druid", "FavoredSoul", "Paladin", "Ranger", "Sorcerer", "Warlock", "Wizard"]:
        v = sp.findtext(tag)
        if v and v.isdigit():
            lvls[tag.replace("FavoredSoul", "FvS")] = int(v)
    spells.append({"n": nm, "sc": school, "l": lvls, "d": desc})

knowledge = {
    "epicDestinies": sorted(set(epic_destinies)),
    "universalTrees": sorted(set(universal_trees)),
    "racialTrees": sorted(set(racial_trees)),
    "classTrees": sorted(set(class_trees)),
    "feats": sorted(dedup_feats, key=lambda x: x["n"]),
    "spells": sorted(spells, key=lambda x: x["n"]),
}
(PUBLIC_DATA / "builder-knowledge.json").write_text(
    json.dumps(knowledge, separators=(",", ":")),
    encoding="utf-8",
)
print(
    f"Wrote builder-knowledge.json: {len(knowledge['feats'])} feats, "
    f"{len(knowledge['spells'])} spells, "
    f"{len(knowledge['epicDestinies'])} destinies, "
    f"{len(knowledge['universalTrees'])} universal, "
    f"{len(knowledge['racialTrees'])} racial, "
    f"{len(knowledge['classTrees'])} class trees | "
    f"{(PUBLIC_DATA / 'builder-knowledge.json').stat().st_size:,} bytes"
)

# 3. Static Deities & Favored Weapons -> src/data/deities.js
DEITIES = [
    {"name": "The Silver Flame", "weapon": "Longbow", "style": "ranged-bow", "alignment": "Lawful Good / Good", "note": "Longbow proficiency & favored weapon; top ranged FvS/Cleric choice."},
    {"name": "The Sovereign Host", "weapon": "Longsword", "style": "melee", "alignment": "Any", "note": "Strong self-healing clicky (Unyielding Sovereignty)."},
    {"name": "The Lord of Blades", "weapon": "Greatsword", "style": "melee", "alignment": "Warforged / Bladeforged", "note": "Classic THF melee favored weapon."},
    {"name": "Aureon", "weapon": "Quarterstaff", "style": "melee", "alignment": "Any", "note": "Great for caster sticks & TA staff builds."},
    {"name": "The Blood of Vol", "weapon": "Dagger", "style": "melee", "alignment": "Non-Good", "note": "Dagger favored weapon; pairs cleanly with Vistani Knife Fighter."},
    {"name": "Olladra", "weapon": "Sickle", "style": "caster", "alignment": "Any", "note": "Great caster deity with Boon of Undeath / healing."},
    {"name": "Onatar", "weapon": "Warhammer", "style": "melee", "alignment": "Any", "note": "Forge deity; Warhammer favored weapon."},
    {"name": "Vulkoor", "weapon": "Shortsword", "style": "melee", "alignment": "Drow", "note": "Drow Shortsword deity."},
    {"name": "Undying Court", "weapon": "Scimitar", "style": "melee", "alignment": "Elf / Wood Elf", "note": "Elf Scimitar favored weapon."},
    {"name": "Helm", "weapon": "Bastard Sword", "style": "melee", "alignment": "Iconic / FR", "note": "Bastard Sword favored weapon for tanks/SWF."},
    {"name": "Silvanus", "weapon": "Maul", "style": "melee", "alignment": "FR / Iconic", "note": "Top THF crit profile deity (+2 crit range w/ Blessing of Silvanus!)."},
    {"name": "Amaunator", "weapon": "Heavy Mace", "style": "caster", "alignment": "FR / Morninglord", "note": "Heavy Mace favored weapon; light/fire caster flavor."},
    {"name": "Path of Light", "weapon": "Handwraps", "style": "melee", "alignment": "Monk / Light", "note": "Unarmed Handwraps favored weapon."},
    {"name": "None / Not Applicable", "weapon": "Any", "style": None, "alignment": "Any", "note": "Use build name & enhancements to detect weapon style."},
]
(SRC_DATA / "deities.js").write_text(
    "// DDO Deities & Favored Weapons\nexport const DDO_DEITIES = " + json.dumps(DEITIES, indent=2) + ";\n",
    encoding="utf-8",
)
print(f"Wrote deities.js: {len(DEITIES)} deities")
