import fs from 'fs';
import http from 'http';
import path from 'path';
import { spawn } from 'child_process';

const DIST_DIR = path.resolve('dist');
const OUT_DIR = path.resolve('/tmp/mamacare_captures');
fs.mkdirSync(OUT_DIR, { recursive: true });

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.json': 'application/json',
  '.webmanifest': 'application/manifest+json',
  '.mp4': 'video/mp4',
  '.zip': 'application/zip',
};

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const cleanUrl = (req.url || '/').split('?')[0];
      let filePath = path.join(DIST_DIR, cleanUrl === '/' ? 'index.html' : cleanUrl);
      if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        filePath = path.join(DIST_DIR, 'index.html');
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(4173, '127.0.0.1', () => resolve(server));
  });
}

class CDP {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.id = 0;
    this.pending = new Map();
    this.events = [];
    this.ready = new Promise((resolve, reject) => {
      this.ws.addEventListener('open', resolve);
      this.ws.addEventListener('error', reject);
    });
    this.ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message));
        else resolve(msg.result);
      } else if (msg.method) {
        this.events.push(msg);
      }
    });
  }
  async send(method, params = {}) {
    await this.ready;
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  async eval(expression) {
    const res = await this.send('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise: true,
    });
    if (res.exceptionDetails) {
      throw new Error(JSON.stringify(res.exceptionDetails));
    }
    return res.result?.value;
  }
  async screenshot(filePath) {
    const { data } = await this.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(filePath, Buffer.from(data, 'base64'));
  }
  close() {
    this.ws.close();
  }
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function main() {
  const server = await startServer();
  const userDataDir = `/tmp/chrome-mamacare-${Date.now()}`;
  const chrome = spawn(
    '/ms-playwright/chrome-headless-shell-linux64/chrome-headless-shell',
    [
      `--user-data-dir=${userDataDir}`,
      '--remote-debugging-port=9229',
      '--no-sandbox',
      '--disable-gpu',
      '--window-size=1440,900',
      'about:blank',
    ],
    { stdio: 'ignore' },
  );

  let cdp;
  try {
    let targets = null;
    for (let i = 0; i < 30; i++) {
      try {
        const res = await fetch('http://127.0.0.1:9229/json/list');
        targets = await res.json();
        if (targets.length > 0) break;
      } catch {
        // retry
      }
      await wait(250);
    }
    if (!targets || targets.length === 0) throw new Error('Chrome CDP failed to start');

    cdp = new CDP(targets[0].webSocketDebuggerUrl);
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 1440,
      height: 900,
      deviceScaleFactor: 1.5,
      mobile: false,
    });

    await cdp.send('Page.navigate', { url: 'http://127.0.0.1:4173/' });
    await wait(1200);

    // Collect console/page errors
    const errors = [];
    cdp.ws.addEventListener('message', (ev) => {
      const m = JSON.parse(ev.data);
      if (m.method === 'Runtime.exceptionThrown') errors.push(JSON.stringify(m.params));
      if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') {
        errors.push(JSON.stringify(m.params.args));
      }
    });

    // 1. Check initial render + zero forbidden branding
    const bodyText = await cdp.eval(`document.body.innerText`);
    if (/maternaguard|maternalguard/i.test(bodyText)) throw new Error('Found old brand name in DOM');
    if (/\bAI\b/.test(bodyText)) throw new Error('Found standalone AI text in DOM');

    const desktopOverflow = await cdp.eval(`document.documentElement.scrollWidth > window.innerWidth`);
    if (desktopOverflow) throw new Error('Desktop horizontal overflow detected');

    // 2. Test Age outlier validation & LMP auto-calc -> capture intake screenshot
    await cdp.eval(`
      (() => {
        const setVal = (id, v) => {
          const el = document.getElementById(id);
          const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
          setter.call(el, v);
          el.dispatchEvent(new Event('input', { bubbles: true }));
          el.dispatchEvent(new Event('change', { bubbles: true }));
        };
        setVal('ageYears', '11');
      })()
    `);
    await wait(200);
    const ageFlagText = await cdp.eval(`document.getElementById('flagAge')?.innerText || ''`);
    if (!/outlier age/i.test(ageFlagText)) throw new Error('Age outlier validation failed: ' + ageFlagText);

    // 3. Test overwrite confirmation guard when clicking Load example case after typing
    await cdp.eval(`document.getElementById('loadExampleCaseBtn').click()`);
    await wait(250);
    const confirmVisible = await cdp.eval(`!!document.getElementById('confirmSampleOverwriteBtn')`);
    if (!confirmVisible) throw new Error('Overwrite confirmation modal did not open');
    await cdp.eval(`document.getElementById('confirmSampleOverwriteBtn').click()`);
    await wait(400);

    // Verify exact example case values and drivers
    const exCheck = await cdp.eval(`
      (() => ({
        name: document.getElementById('patientName').value,
        mrn: document.getElementById('mrn').value,
        delta: document.getElementById('bpTrendSummary').value,
        tier: document.getElementById('riskTierHeadline').innerText,
        drivers: document.getElementById('shapDriversList').innerText,
        banner: document.body.innerText.includes('Sample case. Not a real patient. For demonstration only.'),
      }))()
    `);
    if (exCheck.name !== 'Aisha B. (example)' || exCheck.mrn !== 'ANC-EX-0142') {
      throw new Error('Example case name/MRN mismatch: ' + JSON.stringify(exCheck));
    }
    if (!exCheck.delta.includes('+34') || !exCheck.delta.includes('+24')) {
      throw new Error('BP delta mismatch: ' + exCheck.delta);
    }
    if (!/High Risk/i.test(exCheck.tier)) throw new Error('Expected High Risk tier: ' + exCheck.tier);
    if (/Fetal Heart Rate/i.test(exCheck.drivers)) throw new Error('Normal FHR 148 fired in drivers');
    if (!exCheck.banner) throw new Error('Missing sample banner');

    await cdp.screenshot(path.join(OUT_DIR, 'desktop_example_case_top.png'));
    await cdp.eval(`window.scrollTo(0, 560)`);
    await wait(250);
    await cdp.screenshot(path.join(OUT_DIR, 'desktop_example_case_vitals.png'));

    // Log the sample case with Nurse info
    await cdp.eval(`
      (() => {
        const setVal = (id, v) => {
          const el = document.getElementById(id);
          const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
          setter.call(el, v);
          el.dispatchEvent(new Event('input', { bubbles: true }));
          el.dispatchEvent(new Event('change', { bubbles: true }));
        };
        setVal('nurseName', 'Nurse Zainab Bello');
        setVal('nurseId', 'CHEW-NG-402');
        const cb = document.getElementById('nurseAttestation');
        if (!cb.checked) cb.click();
      })()
    `);
    await wait(200);
    await cdp.eval(`document.getElementById('verifySaveBtn').click()`);
    await wait(450);

    // Should now be on Queue view with SAMPLE badge!
    const queueCheck1 = await cdp.eval(`document.body.innerText`);
    if (!queueCheck1.includes('Aisha B. (example)') || !queueCheck1.includes('SAMPLE')) {
      throw new Error('Sample record missing from queue');
    }

    // Back to Tracker & verify all 4 PHC presets + Clear Form work
    await cdp.eval(`document.querySelector('[role="tab"]')?.click()`);
    await wait(300);

    const presetNames = [
      'Silent Preeclampsia Spike',
      'Severe Anemia',
      'Stockout / Poor Data Edge Case',
      'Routine ANC Visit',
    ];
    for (const label of presetNames) {
      await cdp.eval(`
        Array.from(document.querySelectorAll('button')).find(b => b.textContent.trim() === ${JSON.stringify(label)}).click()
      `);
      await wait(250);
      const val = await cdp.eval(`document.getElementById('patientName').value`);
      if (!val) throw new Error('Preset failed to load: ' + label);
      if (label === 'Stockout / Poor Data Edge Case') {
        await cdp.eval(`window.scrollTo(0, 620)`);
        await wait(200);
        await cdp.screenshot(path.join(OUT_DIR, 'desktop_stockout_mode.png'));
        await cdp.eval(`window.scrollTo(0, 0)`);
      }
      if (label === 'Silent Preeclampsia Spike') {
        // Log one REAL today patient!
        await cdp.eval(`
          (() => {
            const cb = document.getElementById('nurseAttestation');
            if (!cb.checked) cb.click();
          })()
        `);
        await wait(150);
        await cdp.eval(`document.getElementById('verifySaveBtn').click()`);
        await wait(350);
        await cdp.eval(`document.querySelector('[role="tab"]')?.click()`);
        await wait(250);
      }
    }

    // Check Clear Form
    await cdp.eval(`document.getElementById('resetFormBtn').click()`);
    await wait(200);
    const clearedName = await cdp.eval(`document.getElementById('patientName').value`);
    if (clearedName !== '') throw new Error('Clear Form failed');

    // Inject a yesterday real clinical record into localStorage to verify Daily vs Total!
    await cdp.eval(`
      (() => {
        const list = JSON.parse(localStorage.getItem('mamacare_pro_queue_v1') || '[]');
        const yday = new Date(Date.now() - 86400000);
        list.push({
          id: 'MC-YDAY-001',
          patientName: 'Sadiya Lawal',
          mrn: 'PHC-KN-1904',
          ageYears: 27,
          lmpDate: '',
          edd: '',
          gestationalAge: 30,
          gravidaParity: 'G2P1',
          phcCenter: 'Dala PHC, Kano',
          regionZone: 'North-West · Rural PHC',
          chiefComplaint: 'Routine 30w ANC check',
          vitals: { bpSystolic: '116', bpDiastolic: '74', v1Bp: '112/72', v2Bp: '114/72', bpDeltaText: '+4 / +2 mmHg vs baseline', weightKg: '61.5', hbLevel: '11.8', urineProtein: 'Negative', fundalHeight: '30', fetalHeartRate: '142', maternalPulse: '80' },
          dataQualityStatus: 'ok',
          dataCompletenessPct: 100,
          intakeLanguage: 'Hausa',
          voiceTranscript: '',
          symptoms: [],
          calculatedRisk: 'low',
          finalRisk: 'low',
          overridden: false,
          overrideReason: '',
          drivers: [],
          referralPathway: 'Routine Antenatal Follow-Up (Scheduled Next ANC Visit)',
          receivingFacility: 'Dala PHC',
          referralTimeframe: 'Routine ANC (4 weeks)',
          referralActions: [],
          referralNotes: '',
          referralStatus: 'Completed / Reviewed',
          verifiedBy: 'Nurse Zainab Bello',
          verifiedStaffId: 'CHEW-NG-402',
          verifiedAt: 'Yesterday',
          verifiedAtIso: yday.toISOString(),
          isSample: false,
          sampleTag: 'CLINICAL'
        });
        localStorage.setItem('mamacare_pro_queue_v1', JSON.stringify(list));
      })()
    `);
    await cdp.send('Page.reload');
    await wait(800);

    // Verify Daily vs Total KPIs on Tracker
    const dailyVal = await cdp.eval(`document.body.innerText`);
    if (!dailyVal.includes('Daily Verified Visits')) throw new Error('Missing Daily Verified Visits');
    await cdp.eval(`
      Array.from(document.querySelectorAll('button')).find(b => b.textContent.trim() === 'Total').click()
    `);
    await wait(250);
    const totalVal = await cdp.eval(`document.body.innerText`);
    if (!totalVal.includes('Total Verified Visits')) throw new Error('Daily -> Total toggle failed');

    // Switch back to Daily and capture Tracker hero screenshot
    await cdp.eval(`
      Array.from(document.querySelectorAll('button')).find(b => b.textContent.trim() === 'Daily').click()
    `);
    await wait(200);
    await cdp.eval(`document.getElementById('loadExampleCaseBtn').click()`);
    await wait(250);
    await cdp.screenshot(path.join(OUT_DIR, 'desktop_tracker_overview.png'));

    // Visit Queue tab -> capture Daily & Referral Slip
    await cdp.eval(`
      Array.from(document.querySelectorAll('[role="tab"]')).find(b => b.textContent.includes('Clinic Queue')).click()
    `);
    await wait(350);
    await cdp.screenshot(path.join(OUT_DIR, 'desktop_clinic_queue.png'));

    await cdp.eval(`
      Array.from(document.querySelectorAll('button')).find(b => b.textContent.trim() === 'Slip').click()
    `);
    await wait(300);
    await cdp.screenshot(path.join(OUT_DIR, 'desktop_referral_slip.png'));
    await cdp.eval(`
      Array.from(document.querySelectorAll('button')).find(b => b.textContent.trim() === 'Close').click()
    `);
    await wait(200);

    // Visit Fairness & Quality tab
    await cdp.eval(`
      Array.from(document.querySelectorAll('[role="tab"]')).find(b => b.textContent.includes('Fairness')).click()
    `);
    await wait(350);
    await cdp.screenshot(path.join(OUT_DIR, 'desktop_fairness_audit.png'));

    // Visit Help Guide tab
    await cdp.eval(`
      Array.from(document.querySelectorAll('[role="tab"]')).find(b => b.textContent.includes('Help Guide')).click()
    `);
    await wait(450);
    await cdp.screenshot(path.join(OUT_DIR, 'desktop_help_guide.png'));

    // Switch to Mobile 390x844 and check overflow + capture mobile screens
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 390,
      height: 844,
      deviceScaleFactor: 2,
      mobile: true,
    });
    await cdp.eval(`
      Array.from(document.querySelectorAll('nav[aria-label="Mobile Navigation"] button')).find(b => b.textContent.includes('Tracker')).click()
    `);
    await wait(350);
    const mobileOverflow1 = await cdp.eval(`document.documentElement.scrollWidth > window.innerWidth`);
    if (mobileOverflow1) throw new Error('Mobile horizontal overflow on Tracker');
    await cdp.screenshot(path.join(OUT_DIR, 'mobile_tracker.png'));

    await cdp.eval(`
      Array.from(document.querySelectorAll('nav[aria-label="Mobile Navigation"] button')).find(b => b.textContent.includes('Queue')).click()
    `);
    await wait(350);
    const mobileOverflow2 = await cdp.eval(`document.documentElement.scrollWidth > window.innerWidth`);
    if (mobileOverflow2) throw new Error('Mobile horizontal overflow on Queue');
    await cdp.screenshot(path.join(OUT_DIR, 'mobile_queue.png'));

    if (errors.length > 0) throw new Error('Runtime console errors: ' + errors.join(' | '));
    console.log('ALL E2E VERIFICATIONS PASSED CLEANLY');
  } finally {
    if (cdp) cdp.close();
    chrome.kill('SIGKILL');
    server.close();
    fs.rmSync(userDataDir, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error('VERIFY FAILED:', err);
  process.exit(1);
});
