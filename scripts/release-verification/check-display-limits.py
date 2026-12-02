"""Verify the display limits of one PV after an IOC restart through the existing IOC, appliance and management API, then restore the deployment.

Environment (all required except JAVA_HOME):
  RUN_DIR     run folder of the local appliance (as made by scripts/run-local-appliance.bash, port base 27665)
  IOC_CONF    procServ configuration file of the consolechart IOC
  EPICS_HOME  EPICS installation folder (holds base/bin/linux-x86_64/caget and base/include/epicsVersion.h)
  TOMCAT_HOME Tomcat 9 folder
  OUTPUT_DIR  folder that receives the record folder of this run
  JAVA_HOME   JDK 21 folder (default /usr/lib/jvm/java-21-openjdk-amd64)
"""
import datetime
import hashlib
import json
import os
from pathlib import Path
import shutil
import socket
import subprocess
import time
import urllib.parse
import urllib.request
import zipfile

REPO = Path(__file__).resolve().parents[2]
RUN = Path(os.environ['RUN_DIR'])
CONF = Path(os.environ['IOC_CONF'])
EPICS = Path(os.environ['EPICS_HOME'])
TOMCAT = Path(os.environ['TOMCAT_HOME'])
JAVA_HOME = os.environ.get('JAVA_HOME', '/usr/lib/jvm/java-21-openjdk-amd64')
PV ='SR:RF:CAV2:TEMP'
COMPONENTS = ('mgmt', 'engine', 'etl', 'retrieval')
CONNECTED = 'Is this PV currently connected?'
RECONNECTS = 'How many times have we lost and regained the connection to this PV?'
FIELDS = ('lowerDisplayLimit', 'upperDisplayLimit', 'lowerCtrlLimit', 'upperCtrlLimit')
OUT = Path(os.environ['OUTPUT_DIR']) / ('display-limits-' + datetime.datetime.now().strftime('%Y%m%d-%H%M%S'))
OUT.mkdir(parents=True)
BACKUP = OUT / 'original'
BACKUP.mkdir()
opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))
launcher = None
modified_ioc = False
modified_appliance = False
result = {'result': 'pending', 'run_folder': str(RUN), 'pv': PV}


def save(name, data):
    (OUT / (name + '.json')).write_text(json.dumps(data, indent=2) + '\n')


def digest(path):
    with path.open('rb') as handle:
        return hashlib.file_digest(handle, 'sha256').hexdigest()


def command(args, check=True, env=None):
    completed = subprocess.run(args, text=True, errors='replace', capture_output=True, timeout=120, env=env)
    with (OUT / 'commands.jsonl').open('a') as handle:
        handle.write(json.dumps({'args': args, 'exit': completed.returncode,
                                'stdout': completed.stdout, 'stderr': completed.stderr}) + '\n')
    if check and completed.returncode:
        raise RuntimeError(f'{args}: {completed.stdout}\n{completed.stderr}')
    return completed


def ioc(*args):
    return command(['ioc-runner', '--local', *args])


def api(action, **params):
    url = 'http://127.0.0.1:27665/mgmt/bpl/' + action + '?' + urllib.parse.urlencode(params)
    with opener.open(url, timeout=15) as response:
        raw = response.read().decode()
    with (OUT / 'http.jsonl').open('a') as handle:
        handle.write(json.dumps({'at': time.time(), 'url': url, 'body': raw}) + '\n')
    return json.loads(raw) if raw.strip() else None


def wait_for(label, predicate, timeout=180):
    deadline = time.monotonic() + timeout
    last_error = None
    while time.monotonic() < deadline:
        try:
            value = predicate()
            if value:
                print(label, flush=True)
                return value
        except (OSError, ValueError) as error:
            last_error = str(error)
        if launcher is not None and launcher.poll() is not None:
            raise RuntimeError('Appliance launcher exited before ' + label)
        time.sleep(2)
    raise TimeoutError(f'{label}: {last_error}')


def details():
    return {row['name']: row['value'] for row in api('getPVDetails', pv=PV)}


def check_limits(lower, upper):
    info = api('getPVTypeInfo', pv=PV)
    assert [float(info[key]) for key in FIELDS] == [lower, upper, lower, upper], info
    return info


def limits_match(lower, upper):
    info = api('getPVTypeInfo', pv=PV)
    return [float(info[key]) for key in FIELDS] == [lower, upper, lower, upper]


def install_limits(lower, upper):
    global modified_ioc
    lines = [line for line in (BACKUP / 'consolechart.conf').read_text().splitlines()
             if not line.startswith(('CAV2_TEMP_LOPR=', 'CAV2_TEMP_HOPR=',
                                     'EPICS_CAS_INTF_ADDR_LIST=', 'EPICS_CAS_AUTO_BEACON_ADDR_LIST=',
                                     'EPICS_PVAS_INTF_ADDR_LIST='))]
    lines += [f'CAV2_TEMP_LOPR={lower}', f'CAV2_TEMP_HOPR={upper}',
              'EPICS_CAS_INTF_ADDR_LIST=127.0.0.1', 'EPICS_CAS_AUTO_BEACON_ADDR_LIST=NO',
              'EPICS_PVAS_INTF_ADDR_LIST=127.0.0.1']
    working = OUT / 'consolechart.conf'
    working.write_text('\n'.join(lines) + '\n')
    modified_ioc = True
    ioc('-f', 'install', str(working))
    ioc('start', 'consolechart')
    ca_env = dict(os.environ, EPICS_CA_SERVER_PORT='25064', EPICS_CA_AUTO_ADDR_LIST='NO',
                  EPICS_CA_ADDR_LIST='127.0.0.1')
    observed = command([str(EPICS / 'base/bin/linux-x86_64/caget'), '-w', '10', '-t',
                        PV + '.LOPR', PV + '.HOPR'], env=ca_env)
    assert [float(value) for value in observed.stdout.split()] == [lower, upper], observed.stdout


def live_children():
    alive = []
    boot = Path('/proc/sys/kernel/random/boot_id').read_text().strip()
    for line in (RUN / 'children.tsv').read_text().splitlines():
        saved_boot, component, pid, started = line.split('\t')
        proc = Path('/proc') / pid / 'stat'
        if saved_boot == boot and proc.exists():
            fields = proc.read_text().rsplit(') ', 1)[1].split()
            if fields[19] == started and fields[0] not in ('Z', 'X'):
                alive.append((component, pid))
    return alive


try:
    original_run = json.loads((RUN / 'run.json').read_text())
    assert original_run['port_base'] == 27665
    assert (RUN / 'status').read_text().strip() == 'stopped'
    assert not live_children(), 'Retained appliance has live processes'
    state = command(['systemctl', '--user', 'is-active', 'epics-@consolechart.service'], check=False)
    assert state.stdout.strip() == 'inactive', state.stdout
    for port in (27665, 27666, 27667, 27668, 27670, 25064):
        with socket.socket() as probe:
            probe.bind(('127.0.0.1', port))
    shutil.copy2(CONF, BACKUP / 'consolechart.conf')
    shutil.copy2(RUN / 'run.json', BACKUP / 'run.json')
    (BACKUP / 'config').mkdir()
    for path in (RUN / 'config').iterdir():
        if path.is_file() and not path.name.startswith('archappl.sqlite'):
            shutil.copy2(path, BACKUP / 'config' / path.name)
    for component in COMPONENTS:
        for folder in ('webapps', 'conf', 'bin'):
            shutil.copytree(RUN / 'instances' / component / folder, BACKUP / component / folder)
    save('original-state', {'appliance': 'stopped', 'ioc': 'inactive', 'run': original_run,
                            'ioc_sha256': digest(CONF)})
    versions = {'java': command([JAVA_HOME + '/bin/java', '-version']).stderr,
                'epics': (EPICS / 'base/include/epicsVersion.h').read_text()}
    with zipfile.ZipFile(TOMCAT / 'lib/catalina.jar') as archive:
        versions['tomcat'] = archive.read('org/apache/catalina/util/ServerInfo.properties').decode()
    save('versions', versions)
    wars = sorted((REPO / 'target').glob('*-mgmt.war'))
    assert len(wars) == 1, wars
    build = wars[0].name.removesuffix('-mgmt.war')
    # The saved configuration must equal the one of the saved WAR set; the tested WAR set carries the shipped
    # configuration of the combined branch, whose differences from the saved one are recorded, not overridden.
    config_differences = {}
    for name in ('policies.py', 'archappl.properties'):
        with zipfile.ZipFile(RUN / 'instances/mgmt/webapps/mgmt.war') as old:
            assert old.read('WEB-INF/classes/' + name) == (RUN / 'config' / name).read_bytes(), name
        with zipfile.ZipFile(wars[0]) as new:
            received = new.read('WEB-INF/classes/' + name).decode(errors='replace').splitlines()
        saved = (RUN / 'config' / name).read_bytes().decode(errors='replace').splitlines()
        config_differences[name] = {'removed': [line for line in saved if line not in received],
                                    'added': [line for line in received if line not in saved]}
    save('config-differences', config_differences)
    env = dict(os.environ, JAVA_HOME=JAVA_HOME,
               EPICS_CA_SERVER_PORT='25064', EPICS_CA_ADDR_LIST='127.0.0.1', EPICS_CA_AUTO_ADDR_LIST='NO')
    args = [str(REPO / 'scripts/run-local-appliance.bash'), '--port-base', '27665',
            '--war-dir', str(REPO / 'target'), '--tomcat-home', str(TOMCAT), str(RUN)]
    save('launch', {'args': args, 'environment': {key: env[key] for key in
                    ('JAVA_HOME', 'EPICS_CA_SERVER_PORT', 'EPICS_CA_ADDR_LIST', 'EPICS_CA_AUTO_ADDR_LIST')}})
    install_limits(-20, 80)
    modified_appliance = True
    with (OUT / 'launcher.log').open('w') as log:
        launcher = subprocess.Popen(args, cwd=REPO, env=env, stdout=log, stderr=subprocess.STDOUT)
    wait_for('appliance ready', lambda: (RUN / 'status').read_text().strip() == 'ready')
    with zipfile.ZipFile(wars[0]) as archive:
        for name in ('policies.py', 'archappl.properties'):
            assert (RUN / 'config' / name).read_bytes() == archive.read('WEB-INF/classes/' + name), name
    deployed = {}
    for component in COMPONENTS:
        war = REPO / 'target' / f'{build}-{component}.war'
        deployed[component] = digest(war)
        assert digest(RUN / 'instances' / component / 'webapps' / f'{component}.war') == deployed[component]
        with zipfile.ZipFile(war) as archive:
            expanded = RUN / 'instances' / component / 'webapps' / component
            for entry in archive.infolist():
                if not entry.is_dir():
                    assert (expanded / entry.filename).read_bytes() == archive.read(entry), entry.filename
    save('deployed-wars', deployed)
    state = api('getPVStatus', pv=PV)
    save('initial-pv-status', state)
    if state and state[0].get('status') == 'Not being archived':
        api('archivePV', pv=PV)
    wait_for('PV connected', lambda: details().get(CONNECTED) == 'yes')
    wait_for('baseline limits received', lambda: limits_match(-20, 80), timeout=30)
    baseline = check_limits(-20, 80)
    before = details()
    children = (RUN / 'children.tsv').read_bytes()
    save('baseline', {'typeinfo': baseline, 'details': before})
    ioc('stop', 'consolechart')
    wait_for('PV disconnected', lambda: details().get(CONNECTED) == 'no')
    for index in range(3):
        save(f'outage-{index}', {'typeinfo': check_limits(-20, 80), 'details': details()})
        time.sleep(2)
    install_limits(10, 50)
    wait_for('PV reconnected', lambda: details().get(CONNECTED) == 'yes')
    wait_for('changed limits received', lambda: limits_match(10, 50), timeout=30)
    after = details()
    save('reconnected', {'typeinfo': check_limits(10, 50), 'details': after})
    assert int(after[RECONNECTS]) == int(before[RECONNECTS]) + 1, (before, after)
    assert (RUN / 'children.tsv').read_bytes() == children, 'Appliance process identities changed'
    result.update(result='pass', build=build, reconnect_delta=1)
except Exception as error:
    result.update(result='fail', error=repr(error))
    print('CHECK FAILED:', repr(error), flush=True)
finally:
    recovery_errors = []
    if modified_ioc:
        try:
            ioc('stop', 'consolechart')
            ioc('-f', 'install', str(BACKUP / 'consolechart.conf'))
            assert digest(CONF) == digest(BACKUP / 'consolechart.conf')
            state = command(['systemctl', '--user', 'is-active', 'epics-@consolechart.service'], check=False)
            assert state.stdout.strip() == 'inactive'
        except Exception as error:
            recovery_errors.append('IOC: ' + repr(error))
    if modified_appliance:
        try:
            if launcher.poll() is None:
                launcher.terminate()
            code = launcher.wait(timeout=330)
            assert code in (0, 143), code
            assert not live_children(), 'Appliance processes remain alive'
            for component in COMPONENTS:
                for folder in ('webapps', 'conf', 'bin'):
                    current = RUN / 'instances' / component / folder
                    retained = OUT / 'tested-deployment' / component / folder
                    retained.parent.mkdir(parents=True, exist_ok=True)
                    shutil.move(str(current), retained)
                    shutil.copytree(BACKUP / component / folder, current)
            for path in (BACKUP / 'config').iterdir():
                shutil.copy2(path, RUN / 'config' / path.name)
            shutil.copy2(BACKUP / 'run.json', RUN / 'run.json')
            for path in BACKUP.rglob('*'):
                if not path.is_file() or path.name == 'consolechart.conf':
                    continue
                relative = path.relative_to(BACKUP)
                restored = RUN / relative if relative.parts[0] in ('config', 'run.json') else RUN / 'instances' / relative
                assert digest(path) == digest(restored), str(relative)
            assert (RUN / 'status').read_text().strip() == 'stopped'
        except Exception as error:
            recovery_errors.append('Appliance: ' + repr(error))
    result['recovery_errors'] = recovery_errors
    save('result', result)
    print(json.dumps(result), flush=True)
    print('Evidence:', OUT, flush=True)
    if result['result'] != 'pass' or recovery_errors:
        raise SystemExit(1)
