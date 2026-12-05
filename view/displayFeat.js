function getFeatHTML(feat) {
    let body = "";
    for (const entry of feat.entries) {
        const parsedEntry = parseEntry(entry);
        body += entry?.type == "table" ? parsedEntry : `<p>${parsedEntry}</p>`;
    }
    return parseStrings(`
    <div class="item-source" title="${DATATYPE.sourceDict[feat.source]}"><h3>${feat.source}</h3></div>
    <h3>${feat.name}</h3>
    <p><em>${"unfinished"} (${"unfinished"})</em></p>
    <span></span>
    ${body}
    `);
}