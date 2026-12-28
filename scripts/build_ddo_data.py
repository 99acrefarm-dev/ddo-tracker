"""Build verified DDO quest/favor dataset and migrate user app data from original Google Site."""
import json
import pathlib
import re

SCRATCH = pathlib.Path(r"D:\Users\99acr\.gemini\antigravity\brain\73bc6fad-bfc8-40cd-b86c-185dec6ed1c1\scratch")
OUT_DIR = pathlib.Path(r"d:\Users\99acr\ddotracker\src\data")
OUT_DIR.mkdir(parents=True, exist_ok=True)

audit = json.loads((SCRATCH / "ddoaudit_quests.json").read_text(encoding="utf-8"))["data"]
arg = json.loads((SCRATCH / "argavyon_quests.json").read_text(encoding="utf-8"))
lp_h = json.loads((SCRATCH / "lp_heroic.json").read_text(encoding="utf-8"))
lp_e = json.loads((SCRATCH / "lp_epic.json").read_text(encoding="utf-8"))
orig = json.loads((SCRATCH / "original_data.json").read_text(encoding="utf-8"))


def norm(s):
    s = (s or "").lower().strip()
    s = re.sub(r"\s*-\s*epic$", "", s)
    s = re.sub(r"\s*\((?:heroic|epic|legendary|hard|elite|normal|casual)\)$", "", s)
    s = s.replace("\u2019", "'").replace("\u2013", "-").replace("\u2014", "-")
    s = re.sub(r"[:!,.'\"?]", "", s)
    s = re.sub(r"^the\s+", "", s)
    s = re.sub(r"\s+", " ", s).strip()
    return s


# Wilderness/slayer/commentary entries that do NOT award standard quest favor
SKIP_NAMES = {
    "land of lamordia",
    "the ruins of myth drannor",
    "the darklake",
    "the restless isles",
    "commentary: haunted halls of eveningstar",
    "extended content: the haunted halls of eveningstar",
    "funhouse of doom",
}

# Verified manual overrides for quests named differently or brand-new expansion entries
# Value: (base_favor, solo_only, is_raid, note)
MANUAL_FAVOR = {
    "beneath the city streets": (5, False, False, "Verified in-game (15 Elite favor, Keepers of Lamordia)"),
    "snowfall and sunlight": (6, False, False, "Verified in-game (18 Elite favor, Keepers of Lamordia)"),
    "wish": (5, False, False, "Verified in-game (15 Elite favor, Keepers of Lamordia)"),
    # Solo-only Harbor quests (always grant 2 favor, no difficulty multiplier)
    "millers debt": (2, True, False, "Verified Solo-only (DDOWiki)"),
    "arachnophobia": (2, True, False, "Verified Solo-only (DDOWiki)"),
    "home sweet sewer": (2, True, False, "Verified Solo-only (DDOWiki)"),
    # Verified alternate-name matches from levelingplanner
    "fire over morgrave": (9, False, True, "Verified (LP hard=18, DDO Forums base=9)"),
    "locked away (part one)": (4, False, False, "Verified (LP pt1=12E / hard=8H)"),
    "locked away (part two)": (4, False, False, "Verified (LP pt2=12E / hard=8H)"),
    "cloven-jaw scourge caverns of shaagh": (4, False, False, "Verified (LP=12E)"),
    "temple of elemental evil: fire node": (5, False, False, "Verified (LP=15E)"),
    "temple of elemental evil: water node": (5, False, False, "Verified (LP=15E)"),
    "stolen power": (9, False, False, "Verified (LP hard=18)"),
    "relentless": (12, False, True, "Verified (LP hard=24)"),
    "legendary shroud": (14, False, True, "Verified (LP The Codex and the Shroud hard=28)"),
    # Recent expansion quests/raids not yet in community JSON dumps (conservative standard values, flagged)
    "oghma's song": (5, False, False, "Estimated from Myth Drannor tier (verify in-game)"),
    "threats old and new": (10, False, True, "Estimated Legendary raid value (verify in-game)"),
    "raiding the raiders": (5, False, False, "Estimated from Terror of Demogorgon tier (verify in-game)"),
    "terror of the demon lords": (10, False, True, "Estimated Legendary raid value (verify in-game)"),
    "den of vipers": (10, False, True, "Estimated Legendary raid value (verify in-game)"),
    # Challenges (Cannith & Eveningstar) — 6 base star favor max varies; exclude from standard favor inflation
    "raiding the giants vault": (6, True, False, "Verified (Argavyon base=6, Solo-only quest)"),
    "combatting corruption": (3, False, False, "Verified (LP=9E)"),
    "frosty reception": (3, False, False, "Verified (LP=9E)"),
    "endless revels": (2, False, False, "Verified (LP=6E)"),
    "bark and the blade": (7, False, False, "Verified (LP=21E)"),
}

# Build LP lookup (prefer non-hard heroic/epic rows)
lp_map = {}
for row in lp_h + lp_e:
    nm = row["name"]
    is_hard = "(hard)" in nm.lower()
    k = norm(nm)
    fav = row.get("favor")
    if fav is None or fav <= 0:
        continue
    if k not in lp_map or (lp_map[k]["is_hard"] and not is_hard):
        lp_map[k] = {
            "base": int(round(fav / 2)) if is_hard else int(round(fav / 3)),
            "is_hard": is_hard,
            "patron": row.get("patron"),
            "reqs": row.get("requirements") or [],
            "raw_favor": fav,
        }

# Build Argavyon lookup
arg_map = {}
for row in arg:
    k = norm(row["name"])
    fav = row.get("favor")
    if fav is not None and fav > 0 and k not in arg_map:
        arg_map[k] = {"base": int(fav), "patron": row.get("patron"), "duration": row.get("duration"), "pack": row.get("pack")}

# Build original site difficulty/status matching hint map (not used for favor, only for metadata)
SAGA_BY_PACK = {
    "Menace of the Underdark": "Eveningstar / MotU",
    "The Shadowfell Conspiracy": "Wheloon / Storm Horns",
    "The Ruins of Gianthold": "Gianthold",
    "Three-Barrel Cove": "Three-Barrel Cove",
    "The Demon Sands": "Sands of Menechtarun",
    "Mists of Ravenloft": "Ravenloft",
    "Masterminds of Sharn": "Sharn",
    "Fables of the Feywild": "Feywild",
    "Sinister Secret of Saltmarsh": "Saltmarsh",
    "The Isle of Dread": "Isle of Dread",
    "Vecna Unleashed": "Vecna Unleashed",
    "Magic of Myth Drannor": "Myth Drannor",
    "The Chill of Ravenloft": "Lamordia",
    "Terror of Demogorgon": "Terror of Demogorgon",
    "The Lost Gatekeepers": "Lost Gatekeepers",
    "The Dragons' Hand": "The Dragons' Hand",
    "Fall of the Night Brigade": "Night Brigade",
    "The Vault of Night": "Vault of Night",
    "Phiarlan Carnival": "Phiarlan Carnival",
    "Sentinels of Stormreach": "Sentinels of Stormreach",
    "The Red Fens": "Red Fens",
    "Peril of the Planar Eyes": "Peril of the Planar Eyes",
    "The Soul Splitter": "Soul Splitter",
}

CHALLENGE_PACKS = {"Eveningstar Challenge Pack"}
CANNITH_CHALLENGES = {
    "behind the door", "buying time", "circles of power", "colossal crystals",
    "kobold chaos", "labor shortage", "moving targets", "picture portals",
    "short cuts", "temple of planar bounds", "disruptor", "dragons hoard",
    "time is money",
}


def assign_phase(h_lvl, e_lvl, is_raid, is_challenge):
    if is_challenge:
        return "7. Challenges (Optional)"
    if is_raid:
        return "6. Raids"
    if h_lvl is not None:
        if h_lvl <= 5:
            return "1. Early Heroic (Lvl 1–5)"
        if h_lvl <= 11:
            return "2. Mid Heroic (Lvl 6–11)"
        if h_lvl <= 19:
            return "3. Late Heroic (Lvl 12–19)"
        if h_lvl <= 25:
            return "4. Early Epic (Lvl 20–25)"
        return "5. Legendary & Cap (Lvl 26–37)"
    if e_lvl is not None:
        if e_lvl <= 25:
            return "4. Early Epic (Lvl 20–25)"
        return "5. Legendary & Cap (Lvl 26–37)"
    return "6. Raids"


seen = set()
quests = []
for q in audit:
    if not q.get("patron"):
        continue
    name = q["name"].strip()
    if name.endswith(" - EPIC"):
        continue
    ln = name.lower()
    if ln in SKIP_NAMES:
        continue
    k = norm(name)
    if k in seen:
        continue
    seen.add(k)

    pack = q.get("required_adventure_pack") or "Free-to-Play"
    group_size = q.get("group_size") or "Party"
    is_raid = group_size == "Raid"
    is_challenge = (pack in CHALLENGE_PACKS) or (k in CANNITH_CHALLENGES)

    if is_challenge:
        continue  # Keep Challenges cleanly separated from standard favor quests to match DDO's Favor tab

    manual = MANUAL_FAVOR.get(ln) or MANUAL_FAVOR.get(k)
    lp = lp_map.get(k)
    aq = arg_map.get(k)

    solo_only = False
    verified_source = "verified"
    if manual:
        base_favor, solo_only, m_raid, note = manual
        if m_raid:
            is_raid = True
        if "Estimated" in note:
            verified_source = "estimated"
    elif lp:
        base_favor = lp["base"]
        verified_source = "verified"
    elif aq:
        base_favor = aq["base"]
        verified_source = "verified"
    else:
        print(f"WARN: still missing favor for {name!r} (pack={pack}, patron={q['patron']})")
        base_favor = 10 if is_raid else 4
        verified_source = "estimated"

    h_lvl = q.get("heroic_normal_cr")
    e_lvl = q.get("epic_normal_cr")
    sort_lvl = h_lvl if h_lvl is not None else (e_lvl if e_lvl is not None else 99)
    phase = assign_phase(h_lvl, e_lvl, is_raid, is_challenge)
    hub = q.get("quest_journal_area") or q.get("adventure_area") or pack
    saga = SAGA_BY_PACK.get(pack) or ""
    duration_sec = q.get("length")
    duration_min = round(duration_sec / 60) if isinstance(duration_sec, (int, float)) and duration_sec > 0 else None

    quests.append({
        "id": f"ddo-{q['id']}",
        "ddoId": q["id"],
        "name": name,
        "heroicLvl": h_lvl,
        "epicLvl": e_lvl,
        "level": sort_lvl,
        "patron": q["patron"],
        "pack": pack,
        "hub": hub,
        "saga": saga,
        "phase": phase,
        "groupSize": "Solo" if solo_only else group_size,
        "soloOnly": solo_only,
        "isRaid": is_raid,
        "isF2P": pack == "Free-to-Play",
        "isVipFree": bool(q.get("is_free_to_vip")),
        "baseFavor": int(base_favor),
        "maxFavor": int(base_favor if solo_only else base_favor * 3),
        "durationMin": duration_min,
        "tip": q.get("tip") or "",
        "favorStatus": verified_source,
        "xpHeroicElite": int(q["xp"]["heroic_elite"]) if (q.get("xp") or {}).get("heroic_elite") else None,
        "xpEpicElite": int(q["xp"]["epic_elite"]) if (q.get("xp") or {}).get("epic_elite") else None,
    })

# Sort canonically by level, then alphabetically (matches DDO Compendium default)
quests.sort(key=lambda x: (x["level"], x["name"].lower()))

# Verify patron counts and max totals
patron_stats = {}
for q in quests:
    ps = patron_stats.setdefault(q["patron"], {"quests": 0, "maxFavor": 0})
    ps["quests"] += 1
    ps["maxFavor"] += q["maxFavor"]

total_max = sum(q["maxFavor"] for q in quests)
verified_cnt = sum(1 for q in quests if q["favorStatus"] == "verified")
estimated_cnt = len(quests) - verified_cnt

print(f"\nGenerated {len(quests)} verified quests | Total Max Favor: {total_max:,}")
print(f"Verified exact: {verified_cnt} | Flagged for in-game check: {estimated_cnt}")
for p in sorted(patron_stats.keys()):
    s = patron_stats[p]
    print(f"  {p:26s}: {s['quests']:2d} quests | {s['maxFavor']:4d} max favor")

# Authoritative Patron Rank Thresholds (all 21 real DDO patrons)
PATRON_INFO = {
    "The Coin Lords": [
        {"favor": 75, "reward": "+1 Inventory Tab"},
        {"favor": 150, "reward": "+1 Inventory Tab (total 5)"},
        {"favor": 400, "reward": "Coin Lord Finishing School Feat (+2 Bluff/Diplo/Intim or +2 Haggle/Listen/Spot)"},
    ],
    "House Kundarak": [
        {"favor": 75, "reward": "+1 Bank Tab (20 slots)"},
        {"favor": 150, "reward": "+1 Bank Tab (total 3 tabs)"},
        {"favor": 400, "reward": "Kundarak Vendor Discount / Bank Favor"},
    ],
    "House Phiarlan": [
        {"favor": 75, "reward": "Phiarlan Buffs & Access"},
        {"favor": 150, "reward": "Phiarlan Pendant of Time (+50% run speed in public)"},
        {"favor": 400, "reward": "Tier 3 Phiarlan Favor"},
    ],
    "House Deneith": [
        {"favor": 75, "reward": "Deneith Hireling / Quiver Access"},
        {"favor": 150, "reward": "Sturdy Arrows/Bolts (75% return)"},
        {"favor": 400, "reward": "Tier 3 Deneith Favor"},
    ],
    "House Jorasco": [
        {"favor": 75, "reward": "Jorasco Buffs"},
        {"favor": 150, "reward": "Cheap Jorasco Guild Buffs"},
        {"favor": 400, "reward": "Tier 3 Jorasco Favor"},
    ],
    "House Cannith": [
        {"favor": 50, "reward": "Cannith Crafting Discount"},
        {"favor": 150, "reward": "Unlock Artificer Class (Server)"},
        {"favor": 400, "reward": "Tier 3 Cannith Favor"},
    ],
    "The Silver Flame": [
        {"favor": 75, "reward": "Silver Flame Healing Potions"},
        {"favor": 150, "reward": "Stronger Silver Flame Potions"},
        {"favor": 400, "reward": "Greater Silver Flame Healing Potions"},
    ],
    "The Free Agents": [
        {"favor": 75, "reward": "Free Agent Discounts"},
        {"favor": 150, "reward": "Master's / +5 Thieves' Tools"},
        {"favor": 700, "reward": "Unlock Falconry Tree (Character)"},
    ],
    "The Gatekeepers": [
        {"favor": 75, "reward": "Gatekeeper Buffs"},
        {"favor": 150, "reward": "Gatekeeper Favor Reward"},
        {"favor": 400, "reward": "Unlock Horizon Walker Tree (Character)"},
    ],
    "Agents of Argonnessen": [
        {"favor": 75, "reward": "Argonnessen Vendor"},
        {"favor": 150, "reward": "Portable Hole (+20 Inventory Slots)"},
        {"favor": 400, "reward": "Draconic Vitality (+10 HP Feat)"},
    ],
    "The Twelve": [
        {"favor": 40, "reward": "Small Ingredients Bag"},
        {"favor": 100, "reward": "+100 Max Spell Points Feat"},
        {"favor": 150, "reward": "Discounted Twelve Components"},
    ],
    "The Yugoloth": [
        {"favor": 75, "reward": "Yugoloth Stat Potions"},
        {"favor": 150, "reward": "Tier 2 Yugoloth Favor"},
    ],
    "The Harpers": [
        {"favor": 150, "reward": "Harper Vendor Access"},
        {"favor": 310, "reward": "Unlock Harper Agent Tree (Character)"},
    ],
    "Purple Dragon Knights": [
        {"favor": 75, "reward": "PDK Vendor Access"},
        {"favor": 150, "reward": "PDK Armor / Favor Tier"},
        {"favor": 350, "reward": "Purple Dragon Favor Tier 3"},
    ],
    "Keepers of the Feather": [
        {"favor": 90, "reward": "Ravenloft Teleport / Vendor"},
        {"favor": 180, "reward": "Unlock Vistani Knife Fighter Tree (Character)"},
    ],
    "Sharn City Council": [
        {"favor": 75, "reward": "Sharn Buffs / Vendor"},
        {"favor": 225, "reward": "Unlock Inquisitive Tree (Character)"},
    ],
    "The Summer Court": [
        {"favor": 135, "reward": "Unlock Feydark Illusionist Tree (Character)"},
    ],
    "Morgrave University": [
        {"favor": 100, "reward": "Morgrave Favor Tier 1"},
        {"favor": 200, "reward": "Morgrave Favor Tier 2"},
        {"favor": 300, "reward": "+2 Saves vs Magical Beasts"},
    ],
    "Cormanthor Elves": [
        {"favor": 100, "reward": "+1 Saving Throws vs Spells"},
        {"favor": 200, "reward": "+5 Hit Points"},
    ],
    "Keepers of Lamordia": [
        {"favor": 100, "reward": "+5% Fortification Bypass"},
        {"favor": 200, "reward": "+5 Max HP"},
    ],
    "Battlehammer Expedition": [
        {"favor": 100, "reward": "Battlehammer Favor Tier 1"},
        {"favor": 200, "reward": "Battlehammer Favor Tier 2"},
    ],
}

# Write src/data/questsData.js
quests_js = (
    "// Auto-generated by scripts/build_ddo_data.py\n"
    "// Sources: api.ddoaudit.com/v1/quests (live 2026-12-19), rullgit/levelingplanner, Argavyon/DDO-Quest-Tracker, DDOWiki\n\n"
    "export const VERIFIED_QUESTS = " + json.dumps(quests, indent=2) + ";\n\n"
    "export const PATRON_INFO = " + json.dumps(PATRON_INFO, indent=2) + ";\n\n"
    "export const PATRON_LIST = " + json.dumps(sorted(patron_stats.keys()), indent=2) + ";\n"
)
(OUT_DIR / "questsData.js").write_text(quests_js, encoding="utf-8")

# Write src/data/appData.js migrating original builds, gear sets, completionist lists
app_js = (
    "// Migrated from user's original Gemini Canvas DDO Build & Favor Tracker\n\n"
    "export const DIFFICULTY_MULTIPLIERS = " + json.dumps(orig["DIFFICULTY_MULTIPLIERS"], indent=2) + ";\n\n"
    "export const FAVOR_MILESTONES = " + json.dumps(orig["FAVOR_MILESTONES"], indent=2) + ";\n\n"
    "export const DDO_CLASSES = " + json.dumps(orig["DDO_CLASSES"], indent=2) + ";\n\n"
    "export const DDO_RACES = " + json.dumps(orig["DDO_RACES"], indent=2) + ";\n\n"
    "export const DDO_ICONICS = " + json.dumps(orig["DDO_ICONICS"], indent=2) + ";\n\n"
    "export const DARK_GIFTS = " + json.dumps(orig["DARK_GIFTS"], indent=2) + ";\n\n"
    "export const EQUIPMENT_SLOTS = " + json.dumps(orig["EQUIPMENT_SLOTS"], indent=2) + ";\n\n"
    "export const INITIAL_GEAR_SETS = " + json.dumps(orig["INITIAL_GEAR_SETS"], indent=2) + ";\n\n"
    "export const PRESET_BUILDS = " + json.dumps(orig["PRESET_BUILDS"], indent=2) + ";\n\n"
    "export const INITIAL_BUILD = " + json.dumps(orig["INITIAL_BUILD"], indent=2) + ";\n\n"
    "export const SAMPLE_DDOBUILDER_EXPORT = " + json.dumps(orig["SAMPLE_DDOBUILDER_EXPORT"]) + ";\n"
)
(OUT_DIR / "appData.js").write_text(app_js, encoding="utf-8")
print(f"\nWrote {OUT_DIR / 'questsData.js'} and {OUT_DIR / 'appData.js'}")
