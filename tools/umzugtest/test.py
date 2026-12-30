#!/usr/bin/env python3
"""Prüft im Emulator den Umstieg 1.8 (GitHub) -> Play-Fassung mit Erhalt von Anmeldung, Einstellungen und Offline-Bestand.
Läuft ohne Netz und mit erfundener Anmeldung, damit nichts die echte Datenbank erreicht. apks/: alt.apk, play.apk"""
import json, re, subprocess, sys, time, urllib.request
import websocket
A = 'de.hitzler.verleihwerk'; fehler = []
def adb(*a, t=90): return subprocess.run(['adb', *a], capture_output=True, text=True, timeout=t).stdout
def sh(c): return adb('shell', c)
def ok(name, wert):
    print(('OK     ' if wert else 'FEHLER ') + name, flush=True)
    if not wert: fehler.append(name)
class Seite:
    """Spricht mit der WebView (auf google_apis-Emulatoren ist ihr Debug-Anschluss offen)."""
    def __init__(s):
        for _ in range(40):
            pid = sh(f'pidof {A}').strip()
            if pid and f'webview_devtools_remote_{pid}' in sh('cat /proc/net/unix'):
                adb('forward', 'tcp:9222', f'localabstract:webview_devtools_remote_{pid}')
                try:
                    t = [x for x in json.load(urllib.request.urlopen('http://localhost:9222/json', timeout=5)) if x['type'] == 'page']
                    s.ws = websocket.create_connection(t[0]['webSocketDebuggerUrl'], suppress_origin=True, timeout=30); s.n = 0; return
                except Exception as e: print('warte', e)
            time.sleep(1)
        raise SystemExit('WebView nicht erreichbar')
    def js(s, c):
        s.n += 1; s.ws.send(json.dumps({'id': s.n, 'method': 'Runtime.evaluate', 'params': {'expression': c, 'returnByValue': True, 'awaitPromise': True}}))
        while True:
            r = json.loads(s.ws.recv())
            if r.get('id') == s.n: return r['result'].get('result', {}).get('value', r['result'].get('exceptionDetails'))
def start():
    sh(f'am force-stop {A}'); time.sleep(1); sh(f'am start -W -n {A}/.MainActivity'); p = Seite(); time.sleep(5); return p
def install(f):
    sh('input keyevent HOME'); time.sleep(1)
    r = subprocess.run(['adb', 'install', '-r', f'apks/{f}.apk'], capture_output=True, text=True); ok(f'{f}.apk installiert {r.stderr.strip()[-200:]}', 'Success' in r.stdout)
def version(): return re.findall(r'version(?:Name|Code)=(\S+)', sh(f'dumpsys package {A}'))
def zu(p):
    """Schließt die Neuigkeiten und wartet, bis Anmeldung oder Bestand da sind. Ohne Netz dauert das je nach Android unterschiedlich lange."""
    p.js("closeNews();1")
    for i in range(60):
        if p.js("!$('#auth').hidden||(!!me&&loaded)") is True: break
        time.sleep(1)
    print('  bereit nach', i, 's'); time.sleep(1)
STAND = "JSON.stringify({cfg:LS.get('cfg'),me:LS.get('me'),cache:LS.get('cache'),low:cfg.lowAt,items:[...items.keys()].sort(),auth:!!localStorage.getItem('sb-eubtpysapaeyiqvhmgqt-auth-token')})"

adb('root'); time.sleep(3); adb('wait-for-device'); print('API', sh('getprop ro.build.version.sdk').strip())
sh('svc wifi disable'); sh('svc data disable'); time.sleep(4); sh('logcat -c')
install('alt'); print(version()); sh(f'pm grant {A} android.permission.POST_NOTIFICATIONS')  # sonst liegt die Rückfrage der alten App über dem nächsten Start
p = start(); print('WebView', p.js('navigator.userAgent')); zu(p)
ok('alt: ohne Anmeldung kommt die Anmeldeseite', p.js("!$('#auth').hidden") is True)
p.js("""(()=>{const u={id:'00000000-0000-4000-8000-000000000001',aud:'authenticated',email:'test@example.invalid',app_metadata:{},user_metadata:{},created_at:'2026-01-01T00:00:00Z'};
const b=o=>btoa(JSON.stringify(o)).replace(/=/g,'').replace(/\\+/g,'-').replace(/\\//g,'_'),x=Math.floor(Date.now()/1000)+864000;
localStorage.setItem('sb-eubtpysapaeyiqvhmgqt-auth-token',JSON.stringify({access_token:b({alg:'HS256',typ:'JWT'})+'.'+b({sub:u.id,exp:x})+'.eA',refresh_token:'x',token_type:'bearer',expires_in:864000,expires_at:x,user:u}));
LS.set('me',{id:u.id,name:'Test',email:u.email,role:'editor',approved:true});cfg.lowAt=9;saveCfg();
LS.set('cache',[{id:'zelt',data:{name:'Zelt <b>ä',kategorie:'ausstattung',menge:3,preis:49.5}},{id:'glas',data:{name:'Weinglas',kategorie:'glaeser',menge:120}}])})();1""")
time.sleep(2); p.ws.close(); p = start(); zu(p)
vor = json.loads(p.js(STAND)); print('vorher', vor)
ok('alt: angemeldet mit Offline-Bestand', vor['items'] == ['glas', 'zelt'] and vor['low'] == 9 and vor['auth'] and p.js("$('#auth').hidden") is True)
p.js("show('set')"); time.sleep(1); ok('alt: hat eigenen Updater', 'Jetzt nach Updates suchen' in p.js("$('#settings').innerText")); p.ws.close(); time.sleep(1)

install('play'); print(version()); time.sleep(3); p = start()
ok('play: Neuigkeiten zu 1.9', p.js("!$('#news').hidden") is True and 'Google Play' in p.js("$('#newsTrack').innerText"))
zu(p); nach = json.loads(p.js(STAND)); ok('play: Anmeldung, Einstellungen und Bestand erhalten', nach == vor)
if nach != vor: print('nachher', nach)
ok('play: Bestand sichtbar', p.js("$$('#list .it').length") == 2)
p.js("show('set')"); time.sleep(1); t = p.js("$('#settings').innerText")
ok('play: Einstellungen ohne Updater und Berechtigungen', 'Über Google Play' in t and not re.search('GitHub|Unbekannte Apps|Über anderen Apps|Benachrichtigungen', t)); ok('play: Version 1.9', '1.9' in t)
ok('play: Updater-Brücke weg', p.js("['installUpdate','canInstall','allowInstall','allowOverlay','canOverlay','updatedTo','requestNotif'].every(k=>typeof N[k]==='undefined')") is True)
p.js("openSheet('Datenschutz', PRIVACY)"); t = p.js("$('#sheetBody').innerText"); ok('play: Datenschutztext passt', 'GitHub' not in t and 'Google Play' in t)
ok('play: Zurück schließt das Fenster', p.js('window.onBack()') is True and p.js("$('#sheet').hidden") is True)
for v in ('anf', 'gal', 'inv'): p.js(f"show('{v}')"); time.sleep(1); ok(f'play: Ansicht {v}', p.js(f"$('#v-{v}').classList.contains('active')") is True)
p.js("openEdit('zelt')"); time.sleep(1); ok('play: Artikel lässt sich öffnen', p.js("$('#e-name').value") == 'Zelt <b>ä'); p.js("closeSheet();show('set')")
p.js("exportCsv()"); time.sleep(4); ok('play: Bestandsliste teilen öffnet die Auswahl', bool(re.search('(?i)chooser|resolver', sh('dumpsys activity activities')))); sh('input keyevent BACK'); time.sleep(1); p.ws.close()
r = sh(f'dumpsys package {A}').split('requested permissions:')[1].split('User 0')[0]
ok('play: nur Internet als Berechtigung', set(re.findall(r'android\.permission\.(\w+)', r)) == {'INTERNET'})
abst = [l for l in sh('logcat -d').splitlines() if A in l and re.search('AndroidRuntime|ANR in|Fatal signal', l)]
ok('keine Abstürze', not abst); print('\n'.join(abst[:20]))
print('ERGEBNIS', 'alles in Ordnung' if not fehler else f'{len(fehler)} Fehler: ' + '; '.join(fehler)); sys.exit(bool(fehler))
