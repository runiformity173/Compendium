function getNameForItem(item,concise=true) {
    const withoutSource = item.name.replaceAll(" ","-").toLowerCase();
    if (concise && item === DATATYPE.getByName(withoutSource)) {
        return withoutSource;
    }
    return withoutSource + "--" + item.source;
}
function getItemByName(name,list=items) {
    const itemName = name.split("--")[0].toLowerCase().replaceAll("-"," ");
    if (name.includes("--") && list==items) {
        const itemSource = name.split("--")[1].toLowerCase();
        for (const item of list) {
            if (item.name.toLowerCase().replaceAll("-"," ") == itemName && itemSource == item.source.toLowerCase()) {
                return item;
            }
        }
        // console.log("no item found with name",name)
        // console.log("parsed name \"" + itemName + "\" and source \"" + itemSource + "\"")
    } else {
        let best;
        let bestDist = Infinity;
        for (const item of list) {
            if (item.reprintedAs) continue;
            let dist = stringDistance(itemName, item.name.toLowerCase())
            if (dist < bestDist) {
                bestDist = dist;
                best = item;
            }
        }
        return best;
    }
}
const rarityOrder = ["Common","Uncommon","Rare","Very Rare","Legendary","Artifact","Varies","\u2013"];
const itemDataType = {
    name: "item",
    pluralName: "items",
    siteTitle: "Item List",
    getPageTitle: getPageTitleByNameField,
    allItems: items,
    compare: (a,b) => {
        if (sortingMode == 1) {
            const attune1 = +!!a.reqAttune;
            const attune2 = +!!b.reqAttune;
            if (attune1 != attune2) return attune1 - attune2;
        } else if (sortingMode == 0) {
            if (a.name != b.name) return a.name.localeCompare(b.name);
        } else if (sortingMode == 2) {
            const order1 = rarityOrder.indexOf(DATATYPE.getThirdColumn(a));
            const order2 = rarityOrder.indexOf(DATATYPE.getThirdColumn(b));
            if (order1 != order2) return order1 - order2;
        } else if (sortingMode == 3) {
            if (a.source != b.source) return a.source.localeCompare(b.source);
        }
        const order1 = rarityOrder.indexOf(DATATYPE.getThirdColumn(a));
        const order2 = rarityOrder.indexOf(DATATYPE.getThirdColumn(b));
        if (order1 != order2) return order1 - order2;
        if (a.name != b.name) return a.name.localeCompare(b.name);
        if (a.source != b.source) return a.source.localeCompare(b.source);
        return 0;
    },
    getHTML: getItemHTML,
    getByName: getItemByName,
    getName: getNameForItem,
    filterMatch: (item, filter) => {
        let matches;
        if (filter.field == "special") {
            matches = false;
            if (filter.value == "conditionImmune") matches = !!item.conditionImmune?.length;
            else if (filter.value == "damageImmune") matches = !!item.immune?.length;
            else if (filter.value == "damageResist") matches = !!item.resist?.length;
            else if (filter.value == "languageProf") matches = !!item.grantsLanguage;
            else if (filter.value == "otherProf") matches = !!item.grantsProficiency;
            else if (filter.value == "spellcasting") matches = !!item.attachedSpells;
            else if (filter.value == "ability") matches = !!item.ability;
            else if (filter.value == "charges") matches = !!item.charges;
            else if (filter.value == "curse") matches = !!item.curse;
            else if (filter.value == "light") matches = !!item.light;
            else if (filter.value == "sentient") matches = !!item.sentient;
            else if (filter.value == "modifySpeed") matches = !!item.modifySpeed;
            else if (filter.value == "critThreshold") matches = !!item.critThreshold;
            else if (filter.value == "bonusAc") matches = !!item.bonusAc;
            else if (filter.value == "bonusProficiencyBonus") matches = !!item.bonusProficiencyBonus;
            else if (filter.value == "bonusSpellAttack") matches = !!item.bonusSpellAttack;
            else if (filter.value == "bonusSpellSaveDc") matches = !!item.bonusSpellSaveDc;
            else if (filter.value == "bonusSavingThrow") matches = !!item.bonusSavingThrow;
            else if (filter.value == "bonusWeaponAttack") matches = !!item.bonusWeaponAttack || !!item.bonusWeapon;
            else if (filter.value == "bonusWeaponDamage") matches = !!item.bonusWeaponDamage || !!item.bonusWeapon;
            else if (filter.value == "consumable") matches = (item.miscTags || []).includes("CNS");
        } else if (filter.field == "type") {
            const type = (item.type || "None").split("|")[0];
            if (filter.value == "wondrous") matches = !!item.wondrous;
            else if (filter.value == "staff") matches = !!item.staff;
            else {
                matches = type == filter.value || (item.genericTypes || "").includes(filter.value);
            }
        } else if (filter.field == "attunement") {
            if (filter.value == "optional") matches = item.reqAttune == "optional";
            else if (filter.value == "attunement") matches = !!item.reqAttune;
            else if (!item.reqAttuneTags) matches = false;
            else if (filter.value == "background") matches = !!JSON.stringify(item.reqAttuneTags).includes('"background":"');
            else if (filter.value == "spellcaster") matches = !!JSON.stringify(item.reqAttuneTags).includes('"spellcasting":true');
            else if (filter.value.includes("class:")) matches = !!JSON.stringify(item.reqAttuneTags).includes('"class":"'+filter.value.split(":")[1]);
            else if (filter.value == "alignment") matches = !!JSON.stringify(item.reqAttuneTags).includes('"alignment":[');
            else if (filter.value == "species") matches = !!JSON.stringify(item.reqAttuneTags).includes('"race":"');
            else {
                console.error("unknown attunement requirement:",filter.value)
            }
        } else {
            matches = item[filter.field] == filter.value || 
            Array.isArray(item[filter.field]) && item[filter.field].includes(filter.value);
        }
        return matches;
    },
    getFirstColumn: (item) => item.name,
    getSecondColumn: (item) => !item.reqAttune ? "" : "x", // attunement
    getThirdColumn: (item) => ["varies","common","uncommon","rare","very rare","legendary","artifact"].includes(item.rarity) ? capitalize(item.rarity) : "\u2013", // rarity
    getFourthColumn: (item) => item.source,
    matchesSearch: (item, search) => {
        const processedSearch = search.toLowerCase();
        if (item.name.toLowerCase().includes(processedSearch)) return true;
        return false;
    },
    getHTMLId: (item) => item.name + " " + item.source,
    fieldMap: {
        "Source":"source",
        "Effects":"special",
        "Rarity":"rarity",
        "Type":"type",
        "Bonus":"special",
        "Attunement":"attunement",
        "Damage Resistance":"resist",
        "Damage Immunity":"immune",
    },
    filterOptions: [
        {
            name: "Source",
            options: Object.fromEntries(Object.keys(itemSources).map(o=>[o,o]))
        },
        {
            name: "Rarity",
            options: {
                "common":"Common",
                "uncommon":"Uncommon",
                "rare":"Rare",
                "very rare":"Very Rare",
                "legendary":"Legendary",
                "artifact":"Artifact",
                "varies": "Varies",
                "unknown": "Unknown",
                "unknown (magic)": "Unknown (Magic)",
            }
        },
        {
            name: "Type",
            options: {
                "A": "Ammunition",
                "HA": "Heavy Armor",
                "INS": "Instrument",
                "LA": "Light Armor",
                "MA": "Medium Armor",
                "M": "Melee Weapon",
                "OTH": "Other",
                "P": "Potion",
                "R": "Ranged Weapon",
                "RG": "Ring",
                "RD": "Rod",
                "SC": "Scroll",
                "S": "Shield",
                "SCF": "Spellcasting Focus",
                "staff": "Staff",
                "WD": "Wand",
                "wondrous": "Wondrous Item",
            }
        },
        {
            name: "Attunement",
            options: {
                "attunement": "Requires Attunement",
                "optional": "Attunement Optional",
                "class:artificer": "Class: Artificer",
                "class:bard": "Class: Bard",
                "class:cleric": "Class: Cleric",
                "class:druid": "Class: Druid",
                "class:monk": "Class: Monk",
                "class:paladin": "Class: Paladin",
                "class:ranger": "Class: Ranger",
                "class:sorcerer": "Class: Sorcerer",
                "class:warlock": "Class: Warlock",
                "class:wizard": "Class: Wizard",
                "background": "Background",
                "alignment": "Alignment",
                "species": "Race/Species",
                "spellcaster": "Spellcaster",
            }
        },
        {
            name: "Bonus",
            options: {
                "bonusAc": "Armor Class",
                "bonusProficiencyBonus": "Proficiency Bonus",
                "bonusSpellAttack": "Spell Attack",
                "bonusSpellSaveDc": "Spell Save DC",
                "bonusSavingThrow":"Saving Throws",
                "bonusWeaponAttack":"Weapon Attack",
                "bonusWeaponDamage":"Weapon Damage",
            }
        },
        {
            name: "Effects",
            options: {
                "ability": "Ability Score Adjustment",
                "charges": "Charges",
                "conditionImmune": "Condition Immunity",
                "consumable": "Consumable",
                "critThreshold": "Crit Threshold",
                "curse": "Cursed",
                "damageImmune": "Damage Immunity",
                "damageResist": "Damage Resistance",
                "languageProf": "Grants Language",
                "otherProf": "Grants Proficiency",
                "spellcasting": "Includes Spells",
                "light": "Emits Light",
                "sentient": "Sentient",
                "modifySpeed": "Speed Adjustment",
            }
        },
        {
            name: "Damage Resistance",
            options: {
                "acid":"Acid",
                "bludgeoning":"Bludgeoning",
                "cold":"Cold",
                "fire":"Fire",
                "force":"Force",
                "lightning":"Lightning",
                "necrotic":"Necrotic",
                "piercing":"Piercing",
                "poison":"Poison",
                "psychic":"Psychic",
                "radiant":"Radiant",
                "slashing":"Slashing",
                "thunder":"Thunder",
            },
        },
        {
            name: "Damage Immunity",
            options: {
                "acid":"Acid",
                "bludgeoning":"Bludgeoning",
                "cold":"Cold",
                "fire":"Fire",
                "force":"Force",
                "lightning":"Lightning",
                "necrotic":"Necrotic",
                "piercing":"Piercing",
                "poison":"Poison",
                "psychic":"Psychic",
                "radiant":"Radiant",
                "slashing":"Slashing",
                "thunder":"Thunder",
            },
        },
    ],
    ANDFilters: new Set([]),
    firstAdvancedFilter: "Bonus",
    sourceDict: itemSources,
    secondColumnName: "Attunement",
    thirdColumnName: "Rarity",
}