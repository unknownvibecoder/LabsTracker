"""Tạo lib/data/catalog.json từ các danh sách nguồn. Cách dùng: python3 build.py <thư mục chứa dữ liệu tải về>"""
import csv, json, re, sys, collections
from html.parser import HTMLParser
from pathlib import Path
here = Path(__file__).parent; src = Path(sys.argv[1]); out = []
def add(id, name, platform, url, module, diff, tags): out.append(dict(id=id, name=name, platform=platform, url=url, moduleId=module, difficulty=diff, tags=tags))

group = tag = ""
for line in (here/"portswigger.txt").read_text().splitlines():
    if line[0] == "#": group, tag = line[1:].split(" ", 1); continue
    lv, slug, name = line.split("|")
    add(f"ps:{group}/{slug}", name, "PortSwigger", f"https://portswigger.net/web-security/{group}/lab-{slug}", "web", {"A": "easy", "P": "medium"}[lv], [tag])

for line in (here/"vulnhub.txt").read_text().splitlines():
    name, slug, diff = line.split("|")
    tags = {"FristiLeaks 1.3": ["File Upload", "Cron", "SUID"], "LazySysAdmin": ["SMB", "Password Reuse", "Sudo"]}.get(name, [])
    add(f"vh:{slug.split(',')[0]}", name, "VulnHub", f"https://www.vulnhub.com/entry/{slug}/", "pwn" if name.startswith("Brainpan") else "boot2root", diff or "unrated", tags)

module = ""
for line in (here/"offsec.txt").read_text().splitlines():
    if line[0] == "#": module = line[1:]; continue
    for name in line.split(): add(f"pg:{name.lower()}", name, "OffSec PG", "https://portal.offsec.com/labs/practice", module, "unrated", ["PG Practice"])

for name in "ret2win split callme write4 badchars fluff pivot ret2csu".split():
    add(f"rop:{name}", name, "ROP Emporium", f"https://ropemporium.com/challenge/{name}.html", "pwn", "unrated", ["ROP"])

# TryHackMe: chỉ lấy room có trong cả hai danh sách và khớp độ khó.
rows = {r["LINK"].rsplit("/", 1)[-1]: r for r in csv.DictReader(open(src/"tryhackme-all-rooms-/tryhackme-all-rooms-database.csv", encoding="utf-8-sig"))}
second = {m[1]: (m[0], m[2].lower(), m[3]) for m in re.findall(r"\[([^\]]+)\]\(https://tryhackme.com/room/([^)]+)\) \| <span[^>]*>(\w+)</span> \| [^|]*\| [^|]*\| (\w+)", (src/"tryhackme-awesome/README.md").read_text())}
for line in (here/"tryhackme.txt").read_text().splitlines():
    module, slugs = line.split(": ")
    for s in slugs.split():
        a, b = rows.get(s), second.get(s)
        if not a or not b or b[1] not in ("easy", "medium", "hard", "insane") or a["DIFFICULTY"].lower() != b[1] or b[2] != "Yes": print("bỏ THM", s, a and a["DIFFICULTY"], b); continue
        add(f"thm:{s}", b[0].strip(), "TryHackMe", f"https://tryhackme.com/room/{s}", module, b[1], [])

class T(HTMLParser):
    def __init__(s): super().__init__(); s.rows=[]; s.cell=None
    def handle_starttag(s,t,a):
        if t=="tr": s.rows.append([])
        if t in("td","th"): s.cell=""
        if t=="li" and s.cell is not None: s.cell+=";"
    def handle_data(s,d):
        if s.cell is not None: s.cell+=d
    def handle_endtag(s,t):
        if t in("td","th") and s.cell is not None: s.rows[-1].append(" ".join(s.cell.split())); s.cell=None
p = T(); p.feed((src/"kj/table-of-boxes.md").read_text())
# Độ khó trong bảng có dạng ":green_circle: Easy".
AD = {"Active","Forest","Sauna","Cascade","Resolute","Monteverde","Blackfield","Intelligence","Flight","Support","Return","Timelapse","Scrambled","StreamIO","Search","Reel","Mantis","Sizzle","Multimaster","Fuse","Object","Outdated","APT","Hathor","Absolute"}
htb = collections.defaultdict(list)
for r in p.rows:
    level = r[3].split()[-1].lower() if len(r) >= 5 and r[3] else ""
    if level in ("easy", "medium", "hard"): htb[level].append((r[0], [x.strip() for x in r[4].split(";") if x.strip(" -")]))
need = 500 - len(out)
quota = {"hard": 8, "medium": 32}; quota["easy"] = need - sum(quota.values())
for level in ("easy", "medium", "hard"):
    # Ưu tiên máy có ghi kỹ thuật và nhóm Active Directory.
    ranked = sorted(htb[level], key=lambda m: (m[0] not in AD, not m[1]))[:quota[level]]
    print("HTB", level, len(ranked), "/", len(htb[level]))
    for name, tags in ranked:
        add(f"htb:{name.lower()}", name, "HackTheBox", f"https://app.hackthebox.com/machines/{name}", "ad" if name in AD else "boot2root", level, [x for x in tags if len(x) <= 32][:3])

assert len({x["id"] for x in out}) == len(out), [k for k,v in collections.Counter(x["id"] for x in out).items() if v>1]
for k in ("platform","moduleId","difficulty"): print(collections.Counter(x[k] for x in out))
print(len(out)); print("trùng tên:", [k for k,v in collections.Counter((x["name"].lower(),x["platform"]) for x in out).items() if v>1])
(here.parent.parent/"lib/data/catalog.json").write_text("[\n"+",\n".join(json.dumps(x, ensure_ascii=False) for x in out)+"\n]\n")
