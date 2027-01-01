"""Two-page CV from the site's content files, in its Sage & Ivory colours.
Run from the project root: python3 framework-experiment/cv/build.py   (needs weasyprint)"""
import json, subprocess
from html import escape as e
from pathlib import Path

here = Path(__file__).parent
load = lambda name: json.loads(Path(f'src/content/{name}.json').read_text())
site = load('site')
nodes = {n['id']: n for f in ['root', 'about', 'contact', 'experience', 'projects', 'credentials', 'skills', 'writing'] for n in load(f)}
kids = lambda pid: [n for n in nodes.values() if n.get('parentId') == pid]
link = lambda url, text: f'<a href="{e(url)}">{e(text)}</a>'

# CV-only edits to the experience bullets; the website keeps its own wording.
# Each key is the start of a bullet: None drops it, a (old, new) pair rewords it.
EDITS = {


    'Leading enterprise-wide': ('while building an in-house GRC automation platform (coming soon)', 'and building an in-house GRC automation platform'),
}
used = set()

# Rewritten for the CV from the same facts; nothing added that the site does not say.
REWRITES = {
    'Safe Security': [
        'Red teamed and tested (VAPT, DAST, SAST) mobile and web apps, APIs, networks and servers.',
        'Strengthened the pentest checklist (Unified Control List) with MITRE ATT&CK controls.',
        'Automated repetitive tasks and attack simulations in Python and Shell.',
    ],
    'WebEngage': [
        'Probed platforms for weaknesses through VAPT, red teaming and code review.',
        'Ran the internal bug bounty and managed external security vendors.',
        'Led ISO 27001 compliance and drove CAPA points to resolution.',
    ],
    'Grab': [
        'Secured mobile apps, web apps and APIs with multiple tech families through VAPT, source code review, SAST and threat modelling, giving code-level fixes for the findings.',
        'Managed the bug bounty programme and its tickets, saving 1000+ man hours.',
        'Reported vulnerabilities and their closures to senior management in an annual report.',
    ],
    'Zeta': [
        'Streamlined VAPT by building workflows, Confluence documentation and sharper checklists.',
        'Worked across functions to address security requirements.',
        'Upheld ISO 27001 standards with the compliance team and ran third-party risk assessments.',
    ],
}

def bullet(text):
    for start, change in EDITS.items():
        if text.startswith(start):
            used.add(start)
            if change is None:
                return None
            assert change[0] in text, start
            return text.replace(*change)
    return text

def jobs(items):
    return ''.join(f'''<div class="job"><div class="top"><h3>{e(j['title'])} <span>{e(j['meta'][0])}</span></h3>
<small>{e(j['meta'][1])} · {e(j['meta'][2].replace(', India', ''))}</small></div>
<ul>{''.join(f'<li>{e(b)}</li>' for b in map(bullet, REWRITES.get(j['title'], j['body'])) if b)}</ul></div>''' for j in items)

def side(title, body):
    return f'<section><h4>{title}</h4>{body}</section>'

contacts = {c['label']: c['url'] for c in nodes['contact']['contacts']}
contact = side('Contact', '<p>' + '<br>'.join([
    'Email: ' + link(f"mailto:{site['email']}", site['email']),
    'Portfolio: ' + link('https://saurabhj4in.github.io/', 'saurabhj4in.github.io'),
    *(f'{k}:<br>' + link(contacts[k], contacts[k].split('://')[1].removeprefix('www.').rstrip('/')) for k in ['LinkedIn', 'GitHub', 'Medium'])]) + '</p>')

SKILLS = {
    'Offensive & AppSec': ['VAPT', 'Red Teaming', 'Source Code Review', 'Threat Modelling', 'SAST', 'DAST', 'Bug Bounty', 'LLM & AI testing'],
    'Cloud & DevSecOps': ['AWS', 'GCP', 'Kubernetes', 'Docker', 'CI/CD', 'GitHub Actions'],
    'GRC & Compliance': ['SOC 2', 'ISO 27001', 'Third-party risk'],
    'Languages & Systems': ['Python', 'Bash', 'Linux'],
}
known = {n['title']: n.get('level') for n in kids('skills')}
assert all(x in known for group in SKILLS.values() for x in group), 'skill renamed on the site'
skills_side = side('Skills', ''.join(
    f'<h5>{e(g)}</h5><p class="tags">' + ''.join(f'<span class="{"x" if known[x] == "expert" else ""}">{e(x)}</span> ' for x in items) + '</p>'
    for g, items in SKILLS.items()) + '<p class="key"><span class="x">Shaded</span> = self-rated expert</p>')

certs = [c for c in kids('credentials') if c.get('issuer')]
cert_strip = '<div class="certs">' + ''.join(
    f'<a href="{e(c["links"][0]["url"])}"><img src="{e(c["media"][0])}" alt=""><b>{e(c["title"])}</b><small>{e(c["meta"][0])}</small></a>'
    for c in certs) + '</div>'
honours = side('Recognition', ''.join(
    f'<p>{link(r["links"][0]["url"], r["description"]) if r.get("links") else e(r["description"])}</p>'
    for r in kids('credentials') if not r.get('issuer')))

experience = kids('experience')
tools = [p for p in kids('projects') if p['type'] == 'info']
prep = next(p for p in kids('projects') if p['type'] == 'external')
VALUE = {
    'DockProber': 'Catches hardcoded secrets, privilege escalation and supply chain risks in every Dockerfile across GitHub organisations: 54 checks in 10 categories, one command.',
    'Git-Recon': 'Gives a security picture of GitHub organisations in one run: members, repositories, stale branches and 9 security checks, with Excel and JSON reports.',
    'commit-analyser': 'Finds forgotten code before it becomes a risk: flags archived repositories and any untouched for 180+ days, exported to Excel.',
    'email-auth-auditor': 'Shows how exposed a domain is to email spoofing: grades SPF, DKIM and DMARC, with a risk score for CI and prioritised fixes.',
}
bare = lambda url: url.split('://')[1].removeprefix('www.').rstrip('/')
projects = '<div class="grid">' + ''.join(
    f'<div class="card"><h3>{e(p["title"])}</h3><small>{e(p["tags"][0])} · Python</small><p>{e(VALUE[p["title"]])}</p><p class="url">{link(p["links"][0]["url"], bare(p["links"][0]["url"]))}</p></div>'
    for p in tools) + '</div>' + f'<p class="prep"><b>{e(prep["title"])}</b> — {e(prep["description"])}<br>{link(prep["links"][0]["url"], bare(prep["links"][0]["url"]))}</p>'

education = side('Education', ''.join(
    f"""<p class="cert"><b>{e(x['title'])}</b><br>{e(x['meta'][0])}<br><small>{e(x['meta'][1])} · {e(x['meta'][3])}</small></p>"""
    for x in nodes['about']['entries']))
articles = [n for n in nodes.values() if n['id'].startswith('writing/') and n['type'] == 'external']
PICKS = ['Unauthenticated Access to AWS', '20+ Vulnerabilities', 'Recon to Responsible Disclosure']
recent = [next(a for a in articles if a['title'].startswith(t)) for t in PICKS]
writing = f'<p>{len(articles)} security articles. Selected:</p><ul class="two">' + ''.join(
    f'<li>{link(a["links"][0]["url"], a["title"])} <small>{a["meta"][0][:4]}</small></li>' for a in recent) + '</ul>'

stats = ''.join(f'<div><b>{e(s["value"])}</b><small>{e(s["label"])}</small></div>' for s in site['stats'] if s['label'] != 'Certifications')
lines = nodes['me']['description'].split('\n')
h2 = lambda t: f'<h2>{t}</h2>'

page1 = f'''<div class="page"><header><img class="photo" src="{e(site['avatar'])}" alt="{e(site['name'])}"><div class="name"><h1>{e(site['name'])}</h1><p>{e(site['headline'])}</p><p class="level">OSCP certified · 7+ years of experience</p></div><div class="stats">{stats}</div></header>
<div class="summary tagline"><p>{e(lines[0])}</p><strong>{e(lines[1])}</strong><p class="muted">{e(lines[2])}</p></div>{cert_strip}
<aside>{contact}{skills_side}</aside><main>{h2('Experience')}{jobs(experience[:3])}</main></div>'''
page2 = f'''<div class="page second"><aside>{education}{honours}</aside>
<main>{h2('Experience, continued')}{jobs(experience[3:])}{h2('Open-source projects')}{projects}{h2('Writing')}{writing}</main></div>'''

# break the long LinkedIn address after /in/ rather than mid-name
page1 = page1.replace('>linkedin.com/in/', '>linkedin.com/in/<br>')
(here / 'cv.html').write_text(f'<!doctype html><html lang="en"><meta charset="utf-8"><title>{e(site["name"])} — CV</title><link rel="stylesheet" href="cv.css">{page1}{page2}</html>')
assert used == set(EDITS), f'edits that no longer match: {set(EDITS) - used}'
subprocess.run(['weasyprint', str(here / 'cv.html'), str(here / 'Saurabh_Jain_CV.pdf')], check=True)
# The site's Résumé button serves this file.
(here / '../../public/Saurabh_Jain_Resume.pdf').resolve().write_bytes((here / 'Saurabh_Jain_CV.pdf').read_bytes())
