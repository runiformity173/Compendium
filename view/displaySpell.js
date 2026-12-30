// turn spells to dict to search quicker?

// TODO: list-hang-notitle styling? For example, Wish
const schoolDict = {
    "A": "Abjuration",
    "C": "Conjuration",
    "D": "Divination",
    "V": "Evocation",
    "E": "Enchantment",
    "I": "Illusion",
    "N": "Necromancy",
    "T": "Transmutation",
}
var stringDistance=function(a,b){var c,d,e,f,g,h,k,l,m,n=a.length,o=b.length,p={insert:function(){return 0.1},delete:function(){return 1},replace:function(){return 1}};if(0==n||0==o){for(e=0;n;)e+=p.delete(a[--n]);for(;o;)e+=p.insert(b[--o]);return e}for(m=[],m[0]=0,d=1;d<=o;++d)m[d]=m[d-1]+p.insert(b[d-1]);for(c=1;c<=n;++c)for(k=m[0],m[0]+=p.delete(a[c-1]),d=1;d<=o;++d)l=m[d],a[c-1]==b[d-1]?m[d]=k:(f=m[d-1]+p.insert(b[d-1]),g=m[d]+p.delete(a[c-1]),h=k+p.replace(a[c-1],b[d-1]),m[d]=f<g?f:g<h?g:h),k=l;return e=m[o],e};
function getSpellByName(name,list=spells) {
    const spellName = name.split("--")[0].toLowerCase().replaceAll("-"," ");
    if (name.includes("--") && list==spells) {
        const spellSource = name.split("--")[1].toLowerCase();
        for (const spell of list) {
            if (spell.name.toLowerCase() == spellName && spellSource == spell.source.toLowerCase()) {
                return spell;
            }
        }
        console.log("no spell found with name",name)
        console.log("parsed name \"" + spellName + "\" and source \"" + spellSource + "\"")
    } else {
        let best;
        let bestDist = Infinity;
        for (const spell of list) {
            if (spell.reprintedAs) continue;
            let dist = stringDistance(spellName, spell.name.toLowerCase())
            if (dist < bestDist) {
                bestDist = dist;
                best = spell;
            }
        }
        return best;
    }
}
function spellToHash(spell) {
    return spell.name.toLowerCase().replaceAll(" ","-") + "--" + spell.source;
}
const foundTags = new Set();
let currentSpell = "";
function parseStrings(str) {
    if (!str) return "";
    if (typeof str === 'string' || str instanceof String) {
        if (str === "{@note Additional {@filter animal form choices|bestiary|Miscellaneous=Familiar} may be available at the DM's discretion.}") return "<em>Additional animal form choices may be available at the DM's discretion.</em>";
        const regex = /\{@[^\s]+\s+([^|{}]+)\s*\|?[^}{]*\}/g;
        let out = str.replace(regex, function(match, item){
            let final = item.trim();
            foundTags.add(match.split(" ")[0].slice(2));
            const searchableName = (final.replaceAll(" ", "-") + (match.includes("|")?"--"+match.split("|")[1].replaceAll("}",""):"")).toLowerCase();
            const encodedName = encodeURIComponent(searchableName).replaceAll("'","%27");
            if (match.includes("@creature")) {
                final = `<a href='https://runiformity173.github.io/Compendium/view/?monster#${encodedName}' target='_blank'>${final}</a>`
            } else if (match.includes("@spell")) {
                final = `<a href='https://runiformity173.github.io/Compendium/view/?spell#${encodedName}' target='_blank'>${final}</a>`
            } else if (match.includes("@item") && getItemByName(searchableName)) {
                final = `<a href='https://runiformity173.github.io/Compendium/view/?item#${encodedName}' target='_blank'>${final}</a>`
            } else if (match.includes("@feat") && getFeatByName(searchableName)) {
                final = `<a href='https://runiformity173.github.io/Compendium/view/?feat#${encodedName}' target='_blank'>${final}</a>`
            } else if (match.includes("@i ")) {
                final = `<i>${final}</i>`;
            } else if (match in attackMatches) {
                final = attackMatches[match];
            } else if (match.includes("@b ")) {
                final = `<b>${final}</b>`;
            } else if (match.includes("@dc ")) {
                final = `DC ${final}`;
            } else if (match.includes("@d20 ")) {
                final = (Number(final) >= 0 ? "+" : "") + final;
            } else if (match.includes("@chance ")) {
                final = final + "%";
            } else if (match.includes("@filter ")) {
                final = final.split("|")[0];
            } else if (match.includes("@hit ")) {
                final = "+"+final.split("|")[0]+" to hit";
            } else {
                const splat = match.split(/\|+/g);
                if (splat.length == 3) {
                    final = splat[splat.length-1].replace(/[{}]/g,"").trim();
                }
            }
            return final;
        });
        if (regex.test(out)) {
            return parseStrings(out);
        } else {
            return out;
        }
    } else if (typeof str === 'object' && !Array.isArray(str) && str !== null) {
        return str?.roll?.exact || parseStrings(str?.entry) || "";
    }
    return str;
}
function isDice(str) {
    return /^\d*d\d+(\s?\+\s?\d*d\d+)*$/.test(str);
}
function loadTable(table) {
    const el = document.createElement("div");
    el.innerHTML = `
        <h5 class="tableName"></h5>
        <table>
            <thead>
                <tr class="tableLabels"></tr>
            </thead>
            <tbody class="tableBody">
            </tbody>
        </table>
    `;
    el.classList.add("table-container");
    if (table.caption) {
        el.querySelector(`.tableName`).innerHTML = table.caption;
    } else {
        el.querySelector(".tableName").remove();
    }
    let finalHeaders = "";
    let rollable = false;
    for (let i = 0;i<(table.colLabels||[]).length;i++) {
        if (i == 0 && isDice(table.colLabels[i])) rollable = true; 
        finalHeaders += `<th class="${table.colStyles[i]}">${table.colLabels[i]}</th>`;
    }
    el.querySelector(`.tableLabels`).innerHTML = finalHeaders;
    let finalBody = "";
    for (let j = 0;j < table.rows.length;j++) {
        let style = "";
        if (table.rows[j].style) {
            if (table.rows[j].type != "row") {
                alert(`not a row, wdym: ${name}[${j}]`);
                return;
            } if (table.rows[j].style != "row-indent-first") {
                alert(`not a row-indent-first: ${name}[${j}]`);
                return;
            }
            style = table.rows[j].style;
        }
        finalBody += "<tr>";
        let colCounter = 0;
        for (let i = 0;i<table.colStyles.length;i++) {
            switch (style) {
                case "":
                const text = parseEntry(table.rows[j][i]);
                if (!text) break;
                if (text?.width) {
                    finalBody += `<td colspan="${table.colStyles.length}">${text}</td>`;
                    break;
                } else if (text?.roll) {
                    if (text.roll.exact) {
                        finalBody += `<td class="${table.colStyles[i]}">${text.roll.exact}</td>`;
                        break;
                    }
                    finalBody += `<td class="${table.colStyles[i]}">${text.roll.min}–${text.roll.max}</td>`;
                    break;
                }
                finalBody += `<td class="${table.colStyles[i]}">${text}</td>`;
                break;
                case "row-indent-first":
                finalBody += `<td class="${table.colStyles[i]}">${i==0?INDENT:""}${table.rows[j].row[i]}</td>`;
                break;
                default:
                alert("defaulting on row style, very bad");
                break;
            }
        }
        finalBody += "</tr>";
    }
    el.querySelector(`.tableBody`).innerHTML = finalBody;
    return el.outerHTML;
}
function listFormat(elements, connector="and") {
    if (elements.length == 0 || typeof elements === "string") return;
    if (elements.length == 1) return elements[0];
    if (elements.length == 2) return elements[0] + " " + connector + " " + elements[1];
    return elements.slice(0,-1).join(", ") + ", " + connector + " " + elements[elements.length-1];
}
function capitalize(string) {
    if (!string) return string;
    return string.split(/((?<=[\(\s\.])|(?=[\(\)\s\.]))/).map(o=>(
        ["a","an","the","or","by","and","at","for","in","of","on","to","up","with","so","nor","yet","ft"].includes(o.toLowerCase()) ? o :
        (o[0] || "").toUpperCase() + o.slice(1)
    )).join("").replaceAll("(S)","(s)");
}
function numberFormat(num) {
    let final = [];
    num = String(num || 0);
    while (num.length > 3) {
        final.unshift(num.slice(-3));
        num = num.slice(0,-3);
    }
    if (num) final.unshift(num);
    return final.join(",");
}
function parseTime(times, ritual=false) {
    const results = [];
    for (const time of times) {
        let result = "";
        if (["action","reaction","bonus"].includes(time.unit) && !time.condition) {
            result = capitalize(time.unit == "bonus" ? "bonus action" : time.unit);
        } else if (time.condition) {
            return {reaction:"Reaction",bonus:"Bonus Action"}[time.unit] + ", " + time.condition;
        } else {
            result = time.number + " " + time.unit + (time.number > 1 ? "s" : "");
        }
        if (time.note) {
            result += ` (${time.note})`;
        }
        results.push(result);
    }
    if (ritual) results.push("Ritual");
    return listFormat(results, "or");
}
function parseComponents(components) {
    const results = [];
    if (components.v) results.push("V");
    if (components.s) results.push("S");
    if (components.m) results.push(`M (${components.m.text || components.m})`);
    return results.join(", ")
}
function parseRange(range) {
    if (range.type == "point") {
        if (range.distance.type == "self") return "Self";
        if (range.distance.type == "touch") return "Touch";
        if (range.distance.type == "sight") return "Sight";
        if (range.distance.type == "unlimited") return "Unlimited";
        if (range.distance.amount == 1) return "1 " + {miles: "mile", feet: "foot"}[range.distance.type];
        return range.distance.amount + " " + range.distance.type;
    } else {
        return "Self";
    }
}
function parseDuration(durations) {
    const results = [];
    for (const duration of durations) {
        if (duration.type == "instant") results.push("Instantaneous");
        else if (duration.type == "special") results.push("Special");
        else if (duration.type == "timed") {
            let result = duration.concentration ? "Concentration, up to " : "";
            const amt = duration.duration.amount
            result += amt + " " + duration.duration.type;
            result += amt > 1 ? "s" : "";
            results.push(result);
        }
        else if (duration.type == "permanent") {
            results.push("Until dispelled" + (duration.ends.includes("trigger") ? " or triggered" : ""));
        }
    }
    return listFormat(results, "or");
}
const itemEntryRegex = /^\{#itemEntry\s([^}]+)\}$/;
function parseEntry(entry,avoidTitle=false) {
    if (typeof entry === "string") {
        const match = itemEntryRegex.exec(entry);
        if (match && match[1] in itemEntriesDict) {
            let body = "";
            for (const entry of itemEntriesDict[match[1]]) {
                const parsedEntry = parseEntry(entry);
                body += entry?.type == "table" ? parsedEntry : `<p>${parsedEntry}</p>`;
            }
            return body;
        }
        return entry;
    }
    let final = "";
    if (entry?.name && entry?.type != "inset" && entry?.type != "variant" && entry?.type != "entries" && !avoidTitle && entry.type != "spellcasting") {
        final += `<strong><em>${entry.name}.</em></strong> `;
    }
    if (entry?.type == "entries" || entry?.type == "item" || entry?.type == "itemSub") {
        let firstEntry = true;
        for (const subEntry of (entry.entries || [entry.entry])) {
            if (firstEntry) {
                if (entry.type == "entries" && entry.name) final += `<strong><em>${entry.name}.</em></strong> `;
                final += parseEntry(subEntry);
                firstEntry = false;
            }
            else {
                if (entry.type != "itemSub") final += "<p>";
                else final += "<br>";
                final += parseEntry(subEntry);
                if (entry.type != "itemSub") final += "</p>";
            }
        }
    }
    else if (entry?.type == "list") {
        if (entry?.style == "list-hang-notitle") {
            for (const item of entry.items) {
                if (item.type == "itemSub")
                    final += `<p class="hanging-indent">${item.name ? "<em>"+item.name+"</em>" + ". " : ""}${parseEntry(item,true)}</p>`;
                else
                    final += `<p class="hanging-indent">${item.name ? item.name + ". " : ""}${parseEntry(item,true)}</p>`;
            }
        } else {
            final += "<ul>";
            for (const item of entry.items) {
                final += `<li>${parseEntry(item)}</li>`;
            }
            final += "</ul>";
        }
    }
    else if (entry?.type == "table") {
        return loadTable(entry);
    }
    else if (entry?.type == "inset" || entry?.type == "variant") {
        final += "<br><div class='inset-block'>"
        if (entry.name) final += `<strong class='inset-block-title'>${entry.name}</strong><br>`;
        for (const subEntry of entry.entries) {
            final += "<p>"+parseEntry(subEntry)+"</p>";
        }
        final += "</div>";
    }
    else if (entry?.type == "spellcasting") {
        final += parseEntry(parseSpellcasting(entry));
    }
    final = final.replaceAll(/(:\.)|(:<\/em>.)/g,":");
    return final;
}
function getSpellHTML(spell) {
    let body = "";
    for (const entry of spell.entries.concat(spell.entriesHigherLevel || [])) {
        const parsedEntry = parseEntry(entry);
        body += entry?.type == "table" ? parsedEntry : `<p>${parsedEntry}</p>`;
    }
    const school = schoolDict[spell.school];
    const levelAndSchool = spell.level == 0 ? school + " Cantrip" : `Level ${spell.level} ${school}`;
    spell.classes.sort();
    return parseStrings(`
    <div class="d-flex"> 
        <div class="flex-grow-1"><h3>${spell.name}</h3></div>
        <div class="item-source" title="${DATATYPE.sourceDict[spell.source]}"><h3>${spell.source}</h3></div>
    </div>
    <p><em>${levelAndSchool} (${spell.classes.map(capitalize).join(", ")})</em></p>
    <dl>
        <dt><strong>Casting Time:</strong></dt>
        <dd>${parseTime(spell.time,spell.meta?.ritual)}<br></dd>
        <dt><strong>Range:</strong></dt>
        <dd>${parseRange(spell.range)}<br></dd>
        <dt><strong>Components:</strong></dt>
        <dd>${parseComponents(spell.components)}<br></dd>
        <dt><strong>Duration:</strong></dt>
        <dd>${parseDuration(spell.duration)}<br></dd>
    </dl>
    ${body}
    `);
}
function getPageTitleByNameField(item) {
    return item.name;
}