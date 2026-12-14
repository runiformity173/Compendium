import json
final = ""
affiliates = {"WoW","TLotRR","ExE'24","ICC","ToB1'23","NWB","NS","FoEQ","CoE"}

with open("data/books.json","r") as fl:
    books = json.load(fl)["book"]
with open("data/adventures.json","r") as fl:
    books.extend(json.load(fl)["adventure"])

with open("data/spells/index.json","r") as fl:
    index = json.load(fl)
spells = []
for key in index:
    with open("data/spells/"+index[key],"r") as fl:
        spells.extend(json.load(fl)["spell"])

foundSources = {}
spells = [i for i in spells if i["source"] not in affiliates]
with open("data/spells/sources.json","r") as fl:
    spellClasses = json.load(fl)
for spell in spells:
    srcs = set()
    try:
        for cls in spellClasses[spell["source"]][spell["name"]]["classVariant"]:
            srcs.add(cls["name"])
    except:
        pass
    try:
        for cls in spellClasses[spell["source"]][spell["name"]]["class"]:
            srcs.add(cls["name"])
    except:
        pass
    spell["classes"] = list(sorted(srcs))
    src = spell["source"]
    if src in foundSources: foundSources[src] += 1
    else: foundSources[src] = 1
    

final += "const spells = " + json.dumps(spells) + ";\n"

with open("data/feats.json","r") as fl:
    feats = json.load(fl)["feat"]
feats = [i for i in feats if i["source"] not in affiliates]
foundFeatSources = {}
for feat in feats:
    src = feat["source"]
    if src in foundFeatSources: foundFeatSources[src] += 1
    else: foundFeatSources[src] = 1
featSourceDict = {}
for book in books:
    if book["source"] not in foundFeatSources: continue
    featSourceDict[book["source"]] = book["name"]

featSourceDict = dict(sorted(featSourceDict.items(),key=lambda x:(-foundFeatSources[x[0]],x[0])))
with open("data/feats.js","w") as fl:
    fl.write("const feats = " + json.dumps(feats) + ";\n" + 
             "const featSources = " + json.dumps(featSourceDict) + ";\n")

with open("data/items.json","r") as fl:
    items = json.load(fl)["item"]
items = [i for i in items if i["source"] not in affiliates and ("rarity" not in i or i["rarity"] != "none")]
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

sourceDict = {}

for book in books:
    if book["source"] not in foundSources: continue
    sourceDict[book["source"]] = book["name"]

sourceDict = dict(sorted(sourceDict.items(),key=lambda x:(-foundSources[x[0]],x[0])))

final += "const sourceSpellDict = " + json.dumps(sourceDict) + ";\n"

with open("data/spells.js","w") as fl:
    fl.write(final)