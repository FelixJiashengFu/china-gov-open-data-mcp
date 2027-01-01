"""Rebuild the derived, unformatted statistical grids from saved official pages.
See docs/data.md. No network access, no browser cookies or login information.
"""
import argparse
import gzip
import json
import re
from pathlib import Path
from bs4 import BeautifulSoup as Soup

data_dir = Path(__file__).resolve().parent.parent / "data"
def norm(s):
    return re.sub(r"[\s\u200b\ufeff]+", " ", s).strip()

def cell(td):
    value = norm(td.get_text(" ", strip=True))
    value = re.sub(r"(?<=[\u4e00-\u9fff]) (?=[\u4e00-\u9fff])", "", value)
    if re.fullmatch(r"[\d .,%()（）\-—+﹣−]+",value): value = value.replace(" ","")
    return value

def grid(t):
    rows = []
    for i,tr in enumerate(t.find_all("tr")):
        if i>=len(rows): rows.append([])
        row = rows[i]
        j=0
        for td in tr.find_all(["td","th"],recursive=False):
            while j<len(row) and row[j] is not None: j+=1
            w=max(1,int(td.get("colspan","1") or "1"))
            h=max(1,int(td.get("rowspan","1") or "1"))
            if w>500 or h>500 or i>2500: raise ValueError("table limits")
            for di in range(h):
                if i+di>=len(rows): rows.append([])
                cur=rows[i+di]
                cur.extend([None]*max(0,j+w-len(cur)))
                for dj in range(w): cur[j+dj]=""
            row[j]=cell(td)
            j+=w
    while rows and not any(rows[-1]):rows.pop()
    return [[v or "" for v in row] for row in rows]

def extract(page,info):
    doc=Soup(page.decode("utf-8-sig"),"lxml")
    root=doc.select_one(".TRS_UEDITOR,.TRS_Editor,.trs_editor_view,.TRS_Editor_VIEW")
    if not root:raise ValueError("article not found")
    entries=[]
    body=re.sub(r"\s+|\[\d+\]","",root.get_text())
    record=dict(info)
    if info["topic"]=="annual":
        indicators={}
        for id_,pattern in [
            ("gdp",r"国内生产总值([\d.]+)亿元"),
            ("growth",r"国内生产总值[\d.]+亿元，比上年增长([\d.]+)%"),
            ("perCapitaGDP",r"人均国内生产总值([\d.]+)元"),
            ("primary",r"第一产业增加值([\d.]+)亿元"),
            ("secondary",r"第二产业增加值([\d.]+)亿元"),
            ("tertiary",r"第三产业增加值([\d.]+)亿元"),
            ("income",r"全国居民人均可支配收入([\d.]+)元"),
            ("spending",r"全国居民人均消费支出([\d.]+)元"),
            ("rd",r"研究与试验发展（R&D）经费支出([\d.]+)亿元"),
            ("graduates",r"毕业研究生([\d.]+)万人")]:
            found=re.search(pattern,body)
            if found:indicators[id_]=float(found[1])
        record["figures"]=indicators
    for t in root.find_all("table"):
        if t.find("table"):continue
        rows=grid(t)
        if len(rows)<2:continue
        title=""
        for prev in t.find_all_previous("p",limit=7):
            s=norm(prev.get_text(strip=True))
            if prev.find_parent("table") or len(s)>96 or not s or s.startswith(("单位","2026/")):continue
            if re.match(r"^(附?表|[12][09]\d\d年|一、|二、|三、|四、|五、|六、|七、|八、)",s):
                title=s
            break
        if info["topic"]=="education": title=info["title"]
        if not title:title=info["title"]+" · 表"+str(len(entries)+1)
        # Exclude paragraphs and notes. No logos, source HTML, scripts or embedded objects.
        rows=[row for row in rows if not (len([v for v in row if v])==1 and
            (norm("".join(row)).startswith(("注：","注:","说明：","Note:","Notes:","资料来源")) or len("".join(row))>130))]
        if len(rows)<2:continue
        entries.append({"title":title,"rows":rows})
    record["tables"]=entries
    return record

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument("pages",type=Path)
    parser.add_argument("--output",type=Path,required=True)
    parser.add_argument("--manifest",type=Path,default=data_dir/"manifest.json")
    args=parser.parse_args()
    sources=json.loads(args.manifest.read_text(encoding="utf8"))
    batches={"education":[],"nbs":[]}
    for info in sources:
        try:
            row=extract((args.pages/info["id"]).read_bytes(),info)
            if not row["tables"] and "figures" not in row:
                print("no grids",info["id"],info["topic"])
                continue
            batches["education" if info["topic"]=="education" else "nbs"].append(row)
        except Exception as e:
            print("failed",info["id"],str(e))
            raise
    args.output.mkdir(parents=True,exist_ok=True)
    for name,items in batches.items():
        raw=json.dumps(items,ensure_ascii=False,separators=(",",":"),allow_nan=False).encode("utf8")
        target=args.output/(name+".json.gz")
        target.write_bytes(gzip.compress(raw,compresslevel=9,mtime=0))
        print(name,len(items),sum(len(x["tables"])for x in items),sum(len(t["rows"])for x in items for t in x["tables"]),target.stat().st_size)
if __name__=="__main__":main()
