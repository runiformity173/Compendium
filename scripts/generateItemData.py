def getName(item):
    return item["name"] + "--" + item["source"]
def generate(books, affiliates, json):
    with open("data/items-base.json","r") as fl:
        itemEntries = json.load(fl)["itemEntry"]
    itemEntriesDict = {}
    while len(itemEntries)>0:
        item = itemEntries.pop()
        itemName = item["name"]
        if item["source"] != "DMG": itemName += "|" + item["source"]
        itemEntriesDict[itemName] = item["entriesTemplate"]
    with open("data/items.json","r") as fl:
        rawItems = json.load(fl)
        items = rawItems["item"] + rawItems["itemGroup"]
    with open("data/magicvariants.json","r") as fl:
        variants = json.load(fl)["magicvariant"]
    for i in variants:
        item = {}
        if ("inherits" in i):
            item = i["inherits"]
            del i["inherits"]
        item |= i
        items.append(item)
    items = [i for i in items if i["source"] not in affiliates and ("rarity" not in i or i["rarity"] != "none") and ("type" not in i or i["type"] != "G")]
    foundItemSources = {}
    for item in items:
        src = item["source"]
        if src in foundItemSources: foundItemSources[src] += 1
        else: foundItemSources[src] = 1
    itemSourceDict = {}
    for book in books:
        if book["source"] not in foundItemSources: continue
        itemSourceDict[book["source"]] = book["name"]
    itemSourceDict = dict(sorted(itemSourceDict.items(),key=lambda x:(-foundItemSources[x[0]],x[0])))
    itemByNames = {}
    evaluateCopyList = []
    for i in items:
        if "_copy" in i:
            evaluateCopyList.append(i)
        else:
            itemByNames[getName(i)] = i
    for _ in range(20):
        if len(evaluateCopyList) == 0: break
        newList = []
        for i in evaluateCopyList:
            if getName(i["_copy"]) in itemByNames:
                toCopy = itemByNames[getName(i["_copy"])]
                for j in toCopy:
                    if j not in i and j != "entries":
                        i[j] = toCopy[j]
                itemByNames[getName(i)] = i
            else:
                newList.append(i)
        evaluateCopyList = newList
    with open("data/items.js","w") as fl:
        fl.write("const items = " + json.dumps(items) + ";\n" + 
                "const itemSources = " + json.dumps(itemSourceDict) + ";\n" +
                "const itemEntriesDict = "+json.dumps(itemEntriesDict)+";\n")