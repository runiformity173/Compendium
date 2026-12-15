affiliates = {"WoW","TLotRR","ExE'24","ICC","ToB1'23","NWB","NS","FoEQ","CoE"}
import json
with open("data/books.json","r") as fl:
    books = json.load(fl)["book"]
with open("data/adventures.json","r") as fl:
    books.extend(json.load(fl)["adventure"])
from scripts import generateSpellData
from scripts import generateFeatData
from scripts import generateItemData
generateSpellData.generate(books, affiliates, json)
generateFeatData.generate(books, affiliates, json)
generateItemData.generate(books, affiliates, json)