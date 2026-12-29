const sizeMap = {
    "T":"Tiny",
    "S":"Small",
    "SM":"Small or Medium",
    "M":"Medium",
    "L":"Large",
    "H":"Huge",
    "HG":"Huge or Gargantuan",
    "G":"Gargantuan",
}
const specialTypePlurals = {
    "undead": "undead",
}
const alignmentMap = {
    "LG":"lawful good",
    "NG":"neutral good",
    "CG":"chaotic good",
    "LN":"lawful neutral",
    "N":"neutral",
    "CN":"chaotic neutral",
    "LE":"lawful evil",
    "NE":"neutral evil",
    "CE":"chaotic evil",
    "U":"unaligned",
    "A":"any alignment",
    "LNXCNYE":"any non-good alignment",
    "NXCGNYE":"any non-lawful alignment",
    "CGNYE":"any chaotic alignment",
    "LGNYE":"any lawful alignment",
    "LNXCE":"any evil alignment",
    "NXNYN":"any neutral alignment",
}
function parseAlignment(alignment) {
    if (typeof alignment[0] == "string") {
        return alignmentMap[alignment.join("")];
    } else {
        if (alignment[0].special) {return alignment[0].special;}
        let final = [];
        for (let i = 0;i < alignment.length;i++) {
            let temp = `${alignmentMap[alignment[i].alignment.join("")]}`;
            if (alignment[i].chance) temp += ` (${alignment[i].chance}%)`
            if (alignment[i].note) temp += ` (${alignment[i].note})`;
            final.push(temp);
        }
        return listFormat(final,"or");
    }
}
function evaluateMonsterCopies(monster) {
    if (monster?._copy) {
        const mod = monster._copy._mod;
        let otherMonster = evaluateMonsterCopies(structuredClone(getMonsterByName(monster._copy.name.replaceAll(" ","-")+"--"+monster._copy.source)));
        monster = {
            ...otherMonster,
            ...monster,
        };
        if (monster.entries && mod?.entries) {
            // removeArray, insertArr, replaceArr (regex...)
			console.error("Unimplemented copy modifier:",mod);
        }
    }
    return monster;
}
function getAbilityScoreModifier(as) {
    const final = Math.floor(as/2)-5;
    return (final<0?"":"+")+final;
}
const crToProfBonusMap = {"0":2,"1":2,"2":2,"3":2,"4":2,"5":3,"6":3,"7":3,"8":3,"9":4,"10":4,"11":4,"12":4,"13":5,"14":5,"15":5,"16":5,"17":6,"18":6,"19":6,"20":6,"21":7,"22":7,"23":7,"24":7,"25":8,"26":8,"27":8,"28":8,"29":9,"30":9,"1/8":2,"1/4":2,"1/2":2};
const crToXPMap = {"0":10,"1/8":25,"1/4":50,"1/2":100,"1":200,"2":450,"3":700,"4":1100,"5":1800,"6":2300,"7":2900,"8":3900,"9":5000,"10":5900,"11":7200,"12":8400,"13":10000,"14":11500,"15":13000,"16":15000,"17":18000,"18":20000,"19":22000,"20":25000,"21":33000,"22":41000,"23":50000,"24":62000,"25":75000,"26":90000,"27":105000,"28":120000,"29":135000,"30":155000};
function parseHeader(monster) {
    let header = listFormat(monster.size.map(o=>sizeMap[o]),"or");
    if (monster.sizeNote) header += " " + monster.sizeNote;
    if (monster.type) {
        if (monster.type?.swarmSize) {
            header += " swarm of "+capitalize(sizeMap[monster.type.swarmSize]);
            header += " " + capitalize(monster.type.type in specialTypePlurals ? specialTypePlurals[monster.type.type] : monster.type.type + "s");
        } else if (monster.type?.type?.choose) {
            header += " " + capitalize(listFormat(monster.type.type.choose,"or")) + " (Your Choice)";
        } else if (monster.type) {
            header += " " + capitalize(monster.type.type || monster.type);
        }
        if (monster.type?.tags) {
            header += capitalize(` (${monster.type.tags.map(o=>o.prefix && !o.prefixHidden?o.prefix + " " + o.tag:(o.tag || o)).join(", ")})`);
        }
    } else {
        console.error("Monster without type:",getNameForMonster(monster));
    }
    if (monster.alignment) {
        header += ", ";
        if (monster.alignmentPrefix) header += monster.alignmentPrefix + " ";
        header += capitalize(parseAlignment(monster.alignment));
    }
    return header;
}
function parseAC(monster) {
    let final = "";
    for (const i of monster.ac || "") {
        if (i.ac) {
            if (i.condition) {
                let str = `${i.ac} ${i.condition}`;
                if (i.from) str = `${i.ac} (${i.from.join(", ")}) ${i.condition}`;
                else if (i.braces) str = " ("+str+")";
                if (final && !i.braces) str = ", " + str;
                final += str;
            } else if (i.from) {
                final += `${i.ac} (${i.from.join(", ")})`
            } else {
                console.error("Unable to parse AC object:",i);
            }
        } else if (i.special) {
            final += i.special;
        } else {
            final += i;
        }
    }
    return "<b>AC</b> " + (final || "\u2014") + "<br>";
}
function parseHP(monster) {
    let final = "";
    if (monster.hp?.special) {
        final = monster.hp.special;
    } else if (monster.hp?.average) {
        final = monster.hp.average;
        if (monster.hp.formula && monster.hp.formula.slice(-2) != "d1") {
            final += " (" + monster.hp.formula + ")"; 
        }
    } else if (!monster.hp) {
        final += "\u2014";
    } else {
        console.error("Unable to parse HP:",getNameForMonster(monster));
    }
    return "<b>HP</b> " + (final || "\u2014") + "<br>";
}
function parseSpeed(monster) {
    let final = [];
    for (const [speed, val] of Object.entries(monster.speed || {})) {
        let str = "";
        if (speed == "alternate") {
            for (const [speed,vals] of Object.entries(val)) {
                for (const c of vals) {
                    if (c.condition) {
                        final.push((speed == "walk" ? "" : capitalize(speed)+" ") + c.number + " ft. " + c.condition);
                    } else (console.error("Unable to parse alternate speeds for ",getNameForMonster(monster)));
                }
            }
            continue;
        } else if (speed == "choose") {
            final.push(capitalize(listFormat(val.from,"or")) + " " + val.amount + " ft. (DM's choice)");
            continue;
        } else if (speed == "canHover") {
            continue;
        } else if (speed != "walk") {
            str += capitalize(speed) + " ";
        }
        if (val.number) {
            str += val.number + " ft. " + val.condition;
        } else {
            str += val + " ft.";
        }
        final.push(str);
    }
    return "<b>Speed</b> " + (final.join(", ") || "\u2014") + "<br>";
}
function parseInitiative(monster) {
    if (!monster.dex) return "\u2014";
    let bonus = getAbilityScoreModifier(monster.dex + (monster.initiative?.proficiency || 0) * 2 * monster.pb);
    return `<b>Initiative</b> ${bonus} (${eval(10+bonus)})`;
}
function parseAbilityScores(monster) {
    if (!monster.dex) return "";
    const saves = monster.save || {};
    for (const i of ["str","dex","con","int","wis","cha"]) {
        saves[i] = saves[i] || getAbilityScoreModifier(monster[i]);
    }
    return `<table class="ability-score-table">
        <thead>
            <tr>
                <th></th>
                <th>MOD</th>
                <th>SAVE</th>
                <th class="as-table-padding"></th>
                <th></th>
                <th>MOD</th>
                <th>SAVE</th>
                <th class="as-table-padding"></th>
                <th></th>
                <th>MOD</th>
                <th>SAVE</th>
            </tr>
        </thead>
        <tbody class="tableBody">
            <tr>
                <td><b class="as-name">Str</b> ${monster.str}</td>
                <td>${getAbilityScoreModifier(monster.str)}</td>
                <td>${saves.str}</td>
                <td class="as-table-padding"></td>
                <td><b class="as-name">Dex</b> ${monster.dex}</td>
                <td>${getAbilityScoreModifier(monster.dex)}</td>
                <td>${saves.dex}</td>
                <td class="as-table-padding"></td>
                <td><b class="as-name">Con</b> ${monster.con}</td>
                <td>${getAbilityScoreModifier(monster.con)}</td>
                <td>${saves.con}</td>
            </tr>
            <tr>
                <td><b class="as-name">Int</b> ${monster.int}</td>
                <td>${getAbilityScoreModifier(monster.int)}</td>
                <td>${saves.int}</td>
                <td class="as-table-padding"></td>
                <td><b class="as-name">Wis</b> ${monster.wis}</td>
                <td>${getAbilityScoreModifier(monster.wis)}</td>
                <td>${saves.wis}</td>
                <td class="as-table-padding"></td>
                <td><b class="as-name">Cha</b> ${monster.cha}</td>
                <td>${getAbilityScoreModifier(monster.cha)}</td>
                <td>${saves.cha}</td>
            </tr>
        </tbody>
    </table>`;
}
function parseSkills(monster) {
    if (!monster.skill) return "";
    const final = [];
    for (const [skill, bonus] of Object.entries(monster.skill)) {
        if (skill == "other") continue;
        final.push(capitalize(skill) + " " + bonus);
    }
    for (const i of monster.skill.other || "") {
        if (i.oneOf) {
            const others = [];
            for (const [skill, bonus] of Object.entries(i.oneOf)) {
                others.push(capitalize(skill) + " " + bonus);
            }
            final.push((final?"plus o":"O")+"ne of the following: "+listFormat(others,"or"));
        } else {
            console.error("Unable to parse skills for monster:",getNameForMonster(monster));
        }
    }
    return `<b>Skills</b> ${final.join(", ")}<br>`
}
function parseResistsAndImmunes(monster,key) {
    const final = [];
    const normal = [];
    for (const resist of monster[key]) {
        if (typeof resist === "string") {
            normal.push(capitalize(resist));
        } else if (resist.special) {
            final.push(resist.special);
        } else {
            let str = capitalize(listFormat(resist[key]));
            if (str.includes("bject]")) str = parseResistsAndImmunes(resist,key);
            if (resist.preNote) str = resist.preNote + " " + str;
            if (resist.note) str = str + " " + resist.note;
            final.push(str);
        }
    }
    if (normal.length) final.unshift(normal.join(", "));
    return final.join("; ");
}
function parseVulnerables(monster) {
    if (!monster.vulnerable) return "";
    return "<b>Vulnerabilities</b> " + parseResistsAndImmunes(monster,"vulnerable") + "<br>";
}
function parseResists(monster) {
    if (!monster.resist) return "";
    return "<b>Resistances</b> " + parseResistsAndImmunes(monster,"resist") + "<br>";
}
function parseImmunes(monster) {
    if (!monster.immune && !monster.conditionImmune) return "";
    const final = [];
    if (monster.immune) final.push(parseResistsAndImmunes(monster,"immune"));
    if (monster.conditionImmune) final.push(parseResistsAndImmunes(monster,"conditionImmune"));
    return "<b>Immunities</b> " + final.join("; ") + "<br>";
}
function parseGear(monster) {
    if (!monster.gear) return "";
    let final = [];
    for (const gear of monster.gear) {
        if (typeof gear == "string") final.push(`{@item ${capitalize(gear)}}`);
        else {
            let str = `{@item ${capitalize(gear.item)}${gear.displayName ? "|" + gear.displayName : ""}}`;
            if (gear.quantity) str += ` (${gear.quantity})`;
            final.push(str);
        }
    }
    return "<b>Gear</b> " + final.join(", ") + "<br>";
}
function parseSenses(monster) {
    if (!monster.senses && !monster.skill?.perception && !monster.wis) return "";
    const senses = Array.from(monster.senses || []);
    if (monster.wis || monster.skill?.perception) {
        const skillBonus = monster.skill?.perception?.split?.(" ")?.[0];
        const extraBonus = monster.skill?.perception?.split?.(" ")?.slice?.(1);
        const bonus = eval(10+(skillBonus || getAbilityScoreModifier(monster.wis)));
        senses.push("Passive Perception " 
            + (monster.passive || bonus + (extraBonus ? " " + extraBonus.join(" ") : "")));
    }
    return "<b>Senses</b> " + capitalize(senses.join(", ")) + "<br>";
}
function parseLanguages(monster) {
    return `<b>Languages</b> ${(monster.languages || ["None"]).join(", ")}<br>`;
}
function parseCR(monster) {
    let cr = "";
    let xp = [0];
    if (!monster.cr) {cr = "None";}
    else if (monster.cr === monster.cr+"") {
        cr = monster.cr;
        xp = [numberFormat(crToXPMap[cr])];
    } else {
        if (monster.cr.cr) cr = monster.cr.cr;
        if ("xp" in monster.cr) xp = [numberFormat(monster.cr.xp)];
        else xp = [numberFormat(crToXPMap[cr])];
        if (monster.cr.xpLair) xp.push("or " + numberFormat(monster.cr.xpLair) + " in lair");
        if (monster.cr.coven) xp.push("or " + numberFormat(crToXPMap[monster.cr.coven]) + " when part of a coven");
        if (monster.cr.lair) {
            xp.push("or " + numberFormat(crToXPMap[monster.cr.lair]) + " in lair");
            cr += ", or " + monster.cr.lair + " in lair";
        }

    }
    return `<b>CR</b> ${cr} (XP ${xp.join(", ")}; PB ${monster.pb >= 0 ? "+" + monster.pb : monster.pb})<br>`;
}
const spellcastingFrequencyMap = {
    "1":"1/{freq}:",
    "1e":"1/{freq} Each:",
    "2":"2/{freq}:",
    "2e":"2/{freq} Each:",
    "3":"3/{freq}:",
    "3e":"3/{freq} Each:",
    "daily":"Day",
    "rest":"Rest",
    "restLong":"Long Rest",
};
function evaluateSpellcasting(monster) {
    for (const spells of monster.spellcasting || []) {
        for (const hidden of spells.hidden || []) delete spells[hidden];
        if (!spells.displayAs) spells.displayAs = "trait";
        monster[spells.displayAs] = monster[spells.displayAs] || [];
        monster[spells.displayAs].push({
            name: spells.name,
            entries: [],
        });
        if (spells.headerEntries) monster[spells.displayAs].at(-1).entries.push(...spells.headerEntries);
        const entries = [];
        if (spells.will) {
            const e = spells.will.filter(o=>!o.hidden).join(", ");
            if (e) {
                entries.push({
                    type: "item",
                    name: "At Will:",
                    entry: e,
                });
            }
        }
        for (const freq of ["daily","rest","restLong"]) {
            for (const [key, val] of Object.entries(spells[freq] || {})) {
                entries.push({
                    type: "item",
                    name: spellcastingFrequencyMap[key].replaceAll("{freq}",spellcastingFrequencyMap[freq]),
                    entry: val.filter(o=>!o.hidden).join(", "),
                });
            }
        }
        if (spells.spells) {
            for (let i = 0; i < 10; i++) {
                const val = spells.spells[i];
                if (val) {
                    entries.push({
                        type: "item",
                        name: i?`Level ${i}${val.slots ? " (" + val.slots + " slots)" : ""}:`:"Cantrips (at will):",
                        entry: val.spells.filter(o=>!o.hidden).join(", "),
                    });
                }
            }
        }
        monster[spells.displayAs].at(-1).entries.push({
            type: "list",
            style: "list-hang-notitle",
            items: entries,
        });
        if (spells.footerEntries) monster[spells.displayAs].at(-1).entries.push(...spells.footerEntries);
    }
}
const attackMatches = {
    "{@atk mw}":"<em>Melee Weapon Attack:</em> ",
    "{@atk rw}":"<em>Ranged Weapon Attack:</em> ",
    "{@atk mw,rw}":"<em>Melee or Ranged Weapon Attack:</em> ",
    "{@atk ms}":"<em>Melee Spell Attack:</em> ",
    "{@atk rs}":"<em>Ranged Spell Attack:</em> ",
    "{@atk ms,rs}":"<em>Melee or Ranged Spell Attack:</em> ",
    "{@atk m}":"<em>Melee Attack:</em> ",
    "{@atk m,r}":"<em>Melee or Ranged Attack:</em> ",
    "{@atk r}":"<em>Ranged Attack:</em> ",
    "{@atkr m}":"<em>Melee Attack Roll:</em> ",
    "{@atkr m,r}":"<em>Melee or Ranged Attack Roll:</em> ",
    "{@atkr r}":"<em>Ranged Attack Roll:</em> ",
    "{@actSave str}":"<em>Strength Saving Throw:</em> ",
    "{@actSave dex}":"<em>Dexterity Saving Throw:</em> ",
    "{@actSave con}":"<em>Constitution Saving Throw:</em> ",
    "{@actSave int}":"<em>Intelligence Saving Throw:</em> ",
    "{@actSave wis}":"<em>Wisdom Saving Throw:</em> ",
    "{@actSave cha}":"<em>Charisma Saving Throw:</em> ",
    "{@h}":"<em>Hit:</em> ",
    "{@m}":"<em>Miss:</em> ",
    "{@hom}":"<em>Hit or Miss:</em> ",
    "{@recharge 4}":"(Recharge 4–6)",
    "{@recharge 5}":"(Recharge 5–6)",
    "{@recharge}":"(Recharge 6)",
    "{@actSaveFail}":"<em>Failure:</em>",
    "{@actSaveSuccess}":"<em>Success:</em>",
    "{@actSaveSuccessOrFail}":"<em>Failure or Success:</em>",
    "{@actTrigger}":"<em>Trigger:</em>",
    "{@actResponse}":"<em>Response:</em>",
    "{@actSaveFail 1}":"<em>First Failure:</em>",
    "{@actSaveFail 2}":"<em>Second Failure:</em>",
    "{@actSaveFail 3}":"<em>Third Failure:</em>",
    "summonSpellLevel":"the spell's level",
	"{@hitYourSpellAttack}":"your spell attack modifier",
	"{@dcYourSpellSave}":"your spell save DC",
}
function parseMonsterStrings(string) {
	for (const [k,v] of Object.entries(attackMatches)) {
		if (string.includes(k)) string = string.replaceAll(k,v);
	}
	return parseStrings(string);
}
function parseSection(section,header) {
	if (!section) return "";
	let body = header || "";
	for (const entry of section) {
		entry.type = "entries";
        const parsedEntry = parseEntry(entry);
        body += entry?.type == "table" ? parsedEntry : `<div><p>${parsedEntry}</p></div>`;
		delete entry["type"];
    }
	return body
}
function getMonsterHTML(tempMonster) {
	const monster = evaluateMonsterCopies(structuredClone(tempMonster));
    evaluateSpellcasting(monster);
    monster.pb = crToProfBonusMap[monster.cr?.cr || monster.cr] || 0;
	let headerString = parseHeader(monster);
	let body = "";
    body += `<div class="d-flex justify-content-start gap-2 align-items-top text-start">
        <p class="mt-0 flex-fill">${parseAC(monster)}</p>
        <p class="mt-0 flex-fill">${parseInitiative(monster)}</p></div>`;
    body += "<p class='mt-0'>";
    body += parseHP(monster);
    body += parseSpeed(monster);
    body += "</p>";
	body += parseAbilityScores(monster);
    body += "<p>";
    body += parseSkills(monster);
    body += parseVulnerables(monster);
    body += parseResists(monster);
    body += parseImmunes(monster);
    body += parseGear(monster);
    body += parseSenses(monster);
    body += parseLanguages(monster);
    body += parseCR(monster);
    body += "</p>";
	body += parseSection(monster.trait,"<h4>Traits</h4>");
	body += parseSection(monster.action,`<h4>Actions${monster.actionNote ? " (" + monster.actionNote + ")":""}</h4>`);
	body += parseSection(monster.bonus,"<h4>Bonus Actions</h4>");
    let reactionHeader = `<h4>Reactions${monster.reactionNote ? " (" + monster.reactionNote + ")":""}</h4>`;
    if (monster.reactionHeader) reactionHeader += `<p>${monster.reactionHeader}</p>`;
	body += parseSection(monster.reaction,reactionHeader);
	if (monster.legendary) {
		let legendaryActionHeader = "<h4>Legendary Actions</h4><p><em>";
		if (monster.legendaryHeader) {
			legendaryActionHeader += parseSection(monster.legendaryHeader,null);
		} else {
			legendaryActionHeader += "Legendary Action Uses: ";
			legendaryActionHeader += monster.legendaryActions || 3;
			if (monster.legendaryActionsLair)
				legendaryActionHeader += " (" + monster.legendaryActionsLair + " "+(monster.legendaryActionsLairCondition || "in lair")+")";
		}
		body += parseSection(monster.legendary,legendaryActionHeader+"</em></p>");
	}
    if (monster.mythic) {
		let mythicActionHeader = "<h4>Mythic Actions</h4><p>";
		if (monster.mythicHeader) {
			mythicActionHeader += parseSection(monster.mythicHeader,null);
		} else {
			console.error("Mythic monster without mythic header:",getNameForMonster(monster));
		}
		body += parseSection(monster.mythic,mythicActionHeader+"</p>");
	}
    if (monster.variant) {
        for (const variant of monster.variant) {
            body += parseEntry(variant);
        }
    }
	return parseMonsterStrings(`
    <div class="d-flex"> 
        <div class="flex-grow-1"><h3>${monster.name}</h3></div>
        <div class="item-source" title="${DATATYPE.sourceDict[monster.source]}"><h3>${monster.source}</h3></div>
    </div>
    ${headerString ? "<p class='mt-1'><em>"+headerString+"</em></p>":""}
    ${body}
    `);
}