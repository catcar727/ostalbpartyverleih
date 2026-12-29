"""Macht aus dem zerlegten Projekt der GitHub-Fassung 1.8 (apktool) die Play-Fassung 1.9 ohne eigenen Updater.
Aufruf: python3 -I umzug-1.9.py <projektordner>"""
import os, re, sys
R = sys.argv[1]; S = R + '/smali/de/hitzler/verleihwerk/'
def rd(p): return open(p, encoding='utf-8').read()
def wr(p, s): open(p, 'w', encoding='utf-8').write(s)
def sub1(s, a, b):
    assert s.count(a) == 1, (a[:90], s.count(a)); return s.replace(a, b)
def rm(s, a, e):  # entfernt von a bis vor e
    assert s.count(a) == 1, (a[:90], s.count(a)); i = s.index(a); return s[:i] + s[s.index(e, i):]
def line(s, a): return rm(s, a, '\n').replace('\n\n\n', '\n\n')
def rm_method(s, name):
    s, n = re.subn(r'\.method (?:[^\n]* )?' + re.escape(name) + r'\([^\n]*\n.*?\.end method\n\n?', '', s, flags=re.S); assert n == 1, (name, n); return s

# --- Java-Teil: Updater, Neustart nach dem Update und die nur dafür gebrauchten Berechtigungen
B = S + 'MainActivity$Bridge'; b = rd(B + '.smali')
for i in (1, 2):
    f = B + '$$ExternalSyntheticLambda%d.smali' % i
    b = rm_method(b, re.search(r'MainActivity\$Bridge;->(\$r8\$lambda\$[^(]+)\(', rd(f)).group(1)); os.remove(f)
for m in ('lambda$installUpdate$2', 'lambda$requestNotif$1', 'allowInstall', 'allowOverlay', 'canInstall', 'canOverlay', 'installUpdate', 'notifAllowed', 'requestNotif', 'updatedTo'): b = rm_method(b, m)
wr(B + '.smali', b)
os.remove(S + 'InstallReceiver.smali'); os.remove(S + 'BootReceiver.smali')
x = rd(R + '/AndroidManifest.xml')
for p in ('POST_NOTIFICATIONS', 'REQUEST_INSTALL_PACKAGES', 'SYSTEM_ALERT_WINDOW', 'USE_FULL_SCREEN_INTENT'): x = sub1(x, '    <uses-permission android:name="android.permission.%s"/>\n' % p, '')
x, n = re.subn(r'        <receiver android:exported="true" android:name="\.BootReceiver">.*?</receiver>\n', '', x, flags=re.S); assert n == 1
x = sub1(x, '        <receiver android:exported="false" android:name=".InstallReceiver"/>\n', '')
for t in (' android:compileSdkVersion="37" android:compileSdkVersionCodename="17"', ' platformBuildVersionCode="37" platformBuildVersionName="17"'): x = sub1(x, t, '')
wr(R + '/AndroidManifest.xml', x)

# --- Oberfläche
P = R + '/assets/app.js'; j = rd(P)
j = line(j, "const UPD_REPO = "); j = sub1(j, "const UPD_URL = 'https://raw.githubusercontent.com/' + UPD_REPO + '/main/latest.json';", "const STORE = 'https://play.google.com/store/apps/details?id=de.hitzler.verleihwerk';")
j = sub1(j, '{autoUpdate: true, bubble', '{bubble')
j = sub1(j, "  const ov = N ? N.canOverlay() : false, nf = N ? N.notifAllowed() : true, inst = N ? N.canInstall() : false;\n", '')
j = line(j, "const perm = ok =>")
a = j.index("  if (!WEB) {\n  h += '<div class=\"sec-t\">Berechtigungen</div>';"); e = j.index("  h += '<div class=\"sec-t\">Info &amp; Hilfe</div>';", a)
j = j[:a] + "  if (!WEB) {\n  h += '<div class=\"sec-t\">Updates</div>';\n  h += row('Über Google Play', 'Neue Versionen kommen automatisch', '<button class=\"btn\" data-act=\"store\">Ansehen</button>');\n  }\n" + j[e:]
j = sub1(j, "'<button class=\"btn\" data-act=\"apk\">Laden</button>'", "'<button class=\"btn\" data-act=\"store\">Ansehen</button>'")
a = j.index("    case 'apk': "); e = j.index('\n', a); j = j[:a] + "    case 'store': return N ? N.openUrl(STORE) : window.open(STORE);" + j[e:]
for c in ("    case 'notif': ", "    case 'inst': ", "    case 'updCheck': ", "    case 'relaunch': "): a = j.index(c); j = j[:a] + j[j.index('\n', a) + 1:]
j = sub1(j, "<li>Update-Prüfung: eine Abfrage bei GitHub (' + UPD_REPO + ').</li>", '<li>Updates kommen über Google Play, die App selbst sucht nicht danach.</li>')
j = sub1(j, '<li>Benachrichtigungen (optional): Hinweis nach Updates.</li><li>Unbekannte Apps installieren und Über anderen Apps einblenden (optional): Updates und Neustart danach.</li>', '')
j = sub1(j, 'Neue Versionen findet OstalbPartyverleih.de bei jedem Öffnen selbst.', 'Neue Versionen kommen automatisch über Google Play.')
j = sub1(j, 'const NEWS = [\n', "const NEWS = [\n  {v: '1.9', art: 'update', t: 'Jetzt über Google Play', p: 'OstalbPartyverleih.de wird ab jetzt automatisch über Google Play aktualisiert. Inventar, Anfragen und Galerie bleiben unverändert.'},\n")
j = rm(j, '/* ---------- Updates über den Repo-Kanal', '/* ---------- Zurück-Taste')
j = sub1(j, "['#upd', '#fb', '#sheet', '#news']", "['#fb', '#sheet', '#news']"); j = sub1(j, "if (id === '#upd') closeUpd(); else if (id === '#sheet')", "if (id === '#sheet')")
j = sub1(j, "  sessionSkip = '';\n", ''); j = sub1(j, "  setTimeout(() => { if (!resumePendingUpdate()) checkUpdate(false); }, 800);\n", '')
j = sub1(j, 'checkSession(); askPermsOnce(); }', 'checkSession(); }')
j = j[:j.index('function askPermsOnce()')].rstrip() + '\n'
for w in ('checkUpdate', 'installUpdate', 'canInstall', 'canOverlay', 'allowOverlay', 'notifAllowed', 'requestNotif', 'updatedTo', 'UPD_', 'updInfo', 'autoUpdate', 'closeUpd', '#upd', 'githubusercontent', 'perm(', 'sessionSkip', 'resumePending'): assert w not in j, w
wr(P, j)
h = rd(R + '/assets/index.html'); h = rm(h, '<div id="upd" class="sheet"', '<!-- Neuigkeiten / Einführung'); wr(R + '/assets/index.html', h)
c = rd(R + '/assets/app.css'); c = ''.join(l for l in c.splitlines(True) if not l.startswith('.upd-') and l.strip() != '/* Update */'); wr(R + '/assets/app.css', c)
for d, _, fs in os.walk(R + '/smali'):
    for f in fs:
        t = rd(d + '/' + f)
        for w in ('PackageInstaller', 'InstallReceiver', 'BootReceiver', 'canDrawOverlays', 'canRequestPackageInstalls', 'Bridge$$ExternalSyntheticLambda1;', 'Bridge$$ExternalSyntheticLambda2;'): assert w not in t, (f, w)
