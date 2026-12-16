"""Exercise the installed APK with Android's own accessibility and input tools."""
import re, subprocess, time
from pathlib import Path
from xml.etree import ElementTree

PKG='com.catos.cet.arcade.vocabulary'
def adb(*args):
    return subprocess.check_output(['adb', *args],timeout=40)
def launch():
    adb('shell','am','start','-W','-n',PKG+'/com.catos.cet.arcade.ArcadeActivity')
def screenshot(name):
    Path('shots/'+name+'.png').write_bytes(adb('exec-out','screencap','-p'))
def find(label, tap=False):
    end=time.monotonic()+24
    while time.monotonic()<end:
        try:
            adb('shell','uiautomator','dump','/sdcard/arcade.xml')
            tree=ElementTree.fromstring(adb('exec-out','cat','/sdcard/arcade.xml'))
        except (subprocess.CalledProcessError,ElementTree.ParseError):
            time.sleep(1)
            continue
        for node in tree.iter('node'):
            matches=[node.get('text',''),node.get('content-desc','')]
            if any(re.fullmatch(label,t.strip(),re.I) for t in matches):
                x1,y1,x2,y2=map(int,re.findall(r'-?\d+',node.get('bounds')))
                if x1>=x2 or y1>=y2: continue
                print('Visible',label,flush=True)
                if tap:
                    adb('shell','input','tap',str((x1+x2)//2),str((y1+y2)//2))
                    time.sleep(.65)
                return
        time.sleep(.7)
    raise AssertionError('Missing '+label)
def back():
    adb('shell','input','keyevent','4')
    time.sleep(.65)
Path('shots').mkdir(exist_ok=True)
try:
    adb('install','-r','arcade/build/outputs/apk/debug/arcade-debug.apk')
    adb('shell','svc','wifi','disable')
    adb('shell','svc','data','disable')
    adb('shell','settings','put','system','font_scale','1.0')
    adb('shell','wm','size','1080x2400')
    adb('shell','wm','density','440')
    launch()
    find('Start sprint')
    screenshot('home')
    find('Play roots',True)
    find('Play 5 questions')
    screenshot('roots')
    find('Play 5 questions',True)
    find('1 / 5')
    screenshot('root-round')
    back()
    back()
    find('Learn',True)
    find('Learn fractions and percentages')
    screenshot('learn')
    find('My vocabulary.*',True)
    find('Save words')
    screenshot('words')
    back()
    find('Learn fractions and percentages',True)
    find('Fractions and percentages')
    screenshot('fractions')
    back()
    back()
    find('Start sprint',True)
    find('1 / 10')
    screenshot('sprint')
    back()
    find('Resume sprint')
    adb('shell','am','force-stop',PKG)
    launch()
    find('Resume sprint')
    find('AIR 1',True)
    find('Mocks')
    screenshot('training')
    find('Mocks',True)
    find('150 questions Mock 1 Unseen here')
    screenshot('mocks')
    back()
    find('Start adaptive set')
    back()
    find('Resume sprint')
    find('Progress',True)
    adb('shell','input','swipe','545','1710','545','480','350')
    time.sleep(1)
    find('Export progress',True)
    find('Save(?: file)?')
    screenshot('files')
    print('Arcade offline launch, sprint, restart, tests, back and document picker passed.')
finally:
    screenshot('last')
    Path('shots/state.xml').write_bytes(adb('exec-out','cat','/sdcard/arcade.xml'))
    Path('shots/log.txt').write_bytes(adb('logcat','-d','-t','600','chromium:V','AndroidRuntime:E','*:S'))
