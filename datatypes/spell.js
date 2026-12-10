function getNameForSpell(spell,concise=true) {
    const withoutSource = spell.name.replaceAll(" ","-").toLowerCase();
    if (concise && spell === DATATYPE.getByName(withoutSource)) {
        return withoutSource;
    }
    return withoutSource + "--" + spell.source;
}
const spellDataType = {
    name: "spell",
    pluralName: "spells",
    siteTitle: "Spell List",
    getPageTitle: getPageTitleByNameField,
    allItems: spells,
    compare: (a,b) => {
        if (sortingMode == 1) {
            if (a.level != b.level) return a.level-b.level;
        } else if (sortingMode == 0) {
            if (a.name != b.name) return a.name.localeCompare(b.name);
        } else if (sortingMode == 2) {
            if (a.school != b.school) return schoolDict[a.school].localeCompare(schoolDict[b.school]);
        } else if (sortingMode == 3) {
            if (a.source != b.source) return a.source.localeCompare(b.source);
        }
        if (a.level != b.level) return a.level-b.level;
        if (a.name != b.name) return a.name.localeCompare(b.name);
        if (a.source != b.source) return a.source.localeCompare(b.source);
        return 0;
    },
    getHTML: getSpellHTML,
    getByName: getSpellByName,
    getName: getNameForSpell,
    filterMatch: (spell, filter) => {
        let matches;
        if (filter.field == "time") {
            matches = spell[filter.field].map(o=>o.unit).includes(filter.value);
        } else if (filter.field == "range") {
            matches = spell[filter.field].type == filter.value || spell[filter.field].distance?.type == filter.value;
            if (filter.value == "area") matches = !["special","point"].includes(spell[filter.field].type);
            else if (["self","touch"].includes(spell[filter.field].distance?.type)) matches = spell[filter.field].distance?.type == filter.value;
            else if (filter.value == "point") matches = spell[filter.field].type == "point";
        } else if (filter.field == "duration") {
            matches = spell[filter.field].map(o=>(o.type == "timed" ? o.duration.type : o.type)).includes(filter.value);
        } else if (filter.field == "special") {
            if (filter.value == "C") matches = spell.duration.map(o=>o.concentration).some(o=>o);
            if (filter.value == "R") matches = !!spell.meta?.ritual;
            if (filter.value == "V") matches = !!spell.components?.v;
            if (filter.value == "S") matches = !!spell.components?.s;
            if (filter.value == "M") matches = !!spell.components?.m;
            if (filter.value == "MC") matches = !!spell.components?.m?.cost;
            if (filter.value == "CM") matches = !!spell.components?.m?.consume;
        } else {
            matches = spell[filter.field] == filter.value || 
            Array.isArray(spell[filter.field]) && spell[filter.field].includes(filter.value);
        }
        return matches;
    },
    getFirstColumn: (spell) => spell.name,
    getSecondColumn: (spell) => ["Cantrip","1st","2nd","3rd","4th","5th","6th","7th","8th","9th"][spell.level],
    getThirdColumn: (spell) => schoolDict[spell.school],
    getFourthColumn: (spell) => spell.source,
    matchesSearch: (spell, search) => {
        const processedSearch = search.toLowerCase();
        if (spell.name.toLowerCase().includes(processedSearch)) return true;
        return false;
    },
    getHTMLId: (spell) => spell.name + " " + spell.source,
    fieldMap: {
        "Source":"source",
        "Level":"level",
        "School":"school",
        "Class":"classes",
        "Casting Time":"time",
        "Duration":"duration",
        "Misc":"special",
        "Effects":"miscTags",
        "Damage":"damageInflict",
        "Condition":"conditionInflict",
        "Save":"savingThrow",
        "Attack":"spellAttack",
        "Area":"areaTags",
        "Range":"range",
    },
    filterOptions: [
        {
            name: "Source",
            options: Object.fromEntries(Object.keys(sourceSpellDict).map(o=>[o,o]))
        },
        {
            name: "Level",
            options: {
                0:"Cantrip",
                1:"1st",
                2:"2nd",
                3:"3rd",
                4:"4th",
                5:"5th",
                6:"6th",
                7:"7th",
                8:"8th",
                9:"9th",
            }
        },
        {
            name: "Class",
            options: {
                "Artificer":"Artificer",
                "Bard":"Bard",
                "Cleric":"Cleric",
                "Druid":"Druid",
                "Paladin":"Paladin",
                "Ranger":"Ranger",
                "Sorcerer":"Sorcerer",
                "Warlock":"Warlock",
                "Wizard":"Wizard",
            }
        },
        {
            name: "School",
            options: {
                "A":"Abjuration",
                "C":"Conjuration",
                "D":"Divination",
                "E":"Enchantment",
                "V":"Evocation",
                "I":"Illusion",
                "N":"Necromancy",
                "T":"Transmutation",
            }
        },
        {
            name: "Misc",
            options: {
                "C": "Concentration",
                "R": "Ritual",
                "V": "Verbal",
                "S": "Somatic",
                "M": "Material",
                "MC": "Material with Cost",
                "CM": "Consumed Material",
            }
        },
        {
            name: "Casting Time",
            options: {
                "action":"Action",
                "bonus":"Bonus Action",
                "reaction":"Reaction",
                "minute":"Minutes",
                "hour":"Hours",
            }
        },
        {
            name: "Duration",
            options: {
                "instant":"Instantaneous",
                "round":"Round",
                "minute":"Minutes",
                "hour":"Hours",
                "day":"Days",
                "permanent":"Permanent",
                "special":"Special",
            }
        },
        {
            name: "Effects",
            options: {
                "AAD": "Additional Attack Damage",
                "OBJ": "Affects Objects",
                "LGT": "Creates Light",
                "LGTS": "Creates Sunlight",
                "DFT": "Difficult Terrain",
                "FMV": "Forced Movement",
                "ADV": "Grants Advantage",
                "THP": "Grants Temporary Hit Points",
                "HL": "Healing",
                "MAC": "Modifies AC",
                "OBS": "Obscures Vision",
                "PRM": "Permanent Effects",
                "PIR": "Permanent If Repeated",
                "PS": "Plane Shifting",
                "SGT": "Requires Sight",
                "RO": "Rollable Effects",
                "SCL": "Scaling Effects",
                "SCT": "Scaling Targets",
                "SMN": "Summons Creature",
                "TP": "Teleportation",
                "UBA": "Uses Bonus Action",
            }
        },
        {
            name: "Damage",
            options: {
                "acid": "Acid",
                "bludgeoning": "Bludgeoning",
                "cold": "Cold",
                "fire": "Fire",
                "force": "Force",
                "lightning": "Lightning",
                "necrotic": "Necrotic",
                "piercing": "Piercing",
                "poison": "Poison",
                "psychic": "Psychic",
                "radiant": "Radiant",
                "slashing": "Slashing",
                "thunder": "Thunder",
            }
        },
        {
            name: "Condition",
            options: {
                "blinded": "Blinded",
                "charmed": "Charmed",
                "deafened": "Deafened",
                "frightened": "Frightened",
                "grappled": "Grappled",
                "incapacitated": "Incapacitated",
                "invisible": "Invisible",
                "paralyzed": "Paralyzed",
                "petrified": "Petrified",
                "poisoned": "Poisoned",
                "prone": "Prone",
                "restrained": "Restrained",
                "stunned": "Stunned",
                "unconscious": "Unconscious",
            }
        },
        {
            name: "Save",
            options: {
                "strength": "Strength",
                "dexterity": "Dexterity",
                "constitution": "Constitution",
                "intelligence": "Intelligence",
                "wisdom": "Wisdom",
                "charisma": "Charisma",
            }
        },
        {
            name: "Attack",
            options: {
                "R": "Ranged",
                "M": "Melee",
            }
        },
        {
            name: "Area",
            options: {
                "ST":"Single Target",
                "MT":"Multiple Targets",
                "S":"Sphere",
                "L":"Line",
                "N":"Cone",
                "C":"Cube",
                "Y":"Cylinder",
                "W":"Wall",
                "R":"Circle",
                "Q":"Square",
                "H":"Hemisphere",
            }
        },
        {
            name: "Range",
            options: {
                "self":"Self",
                "touch":"Touch",
                "point":"Point",
                "area":"Self (Area)",
                "special":"Special",
            }
        }
    ],
    ANDFilters: new Set(["Misc"]),
    firstAdvancedFilter: "Casting Time",
    sourceDict: sourceSpellDict,
    secondColumnName: "Level",
    thirdColumnName: "School",
}