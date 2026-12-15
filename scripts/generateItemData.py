def generate(books, affiliates, json):
    with open("data/items.json","r") as fl:
        items = json.load(fl)["item"]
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
    with open("data/items.js","w") as fl:
        fl.write("const items = " + json.dumps(items) + ";\n" + 
                "const itemSources = " + json.dumps(itemSourceDict) + ";\n")