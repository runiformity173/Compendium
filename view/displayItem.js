function getItemHTML(item) {
    if (item["_copy"]) return "TODO: _copy entries";
    let body = "";
    const clonedEntries = structuredClone(item.entries || []);
    if (clonedEntries.length < 1) console.log(item);
    for (const entry of clonedEntries) {
        const parsedEntry = parseEntry(entry);
        body += entry?.type == "table" ? parsedEntry : `<p>${parsedEntry}</p>`;
    }
    let headerString = "";
    return parseStrings(`
    <div class="item-source" title="${DATATYPE.sourceDict[item.source]}"><h3>${item.source}</h3></div>
    <h3>${item.name}</h3>
    ${headerString ? "<p><em>"+headerString+"</em></p>":""}
    <span></span>
    ${body}
    `);
}