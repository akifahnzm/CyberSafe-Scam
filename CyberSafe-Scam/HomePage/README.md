# CyberSafe Scam Awareness Lab

ITT588 Front End Technologies | Group 3 | Universiti Teknologi MARA

A browser-based learning lab. The learner reads a fictional message, chooses Suspicious or Routine, ticks cues, picks a next step, and gets explained feedback and a practice score.

> Training exercise only. All messages are fictional. This is a rule-based educational exercise, not a real scam detector or an official reporting service.

## 1. Versions

| Item | Version |
|---|---|
| HTML5, CSS3 | n/a |
| JavaScript (vanilla) | ES6+ |
| Bootstrap (CSS, from the jsDelivr CDN) | 5.3.3 |
| Browser storage | `localStorage` |

There is no build tool, no npm and no dependency manifest or lockfile. Scenario data and all code are inside the HTML files in this package.

## 2. Runtime requirements

- A modern browser (Chrome, Edge, Firefox or Safari).
- Internet access, because Bootstrap 5.3.3 loads from the CDN.
- One of these to serve the files: **VS Code with the Live Server extension**, or **Python 3**.

## 3. Install and build

None. There is nothing to install and no build step.

## 4. Start and preview

Serve the files from a local server. Do not double-click the HTML files, because the pages share saved progress through `localStorage`.

The pages link to each other with paths that start with `/CyberSafe-Scam/`. The server root must be the folder that **contains** `CyberSafe-Scam`, and the project folder must keep that name.

**Option A: Live Server (VS Code)**
1. Open the folder that contains `CyberSafe-Scam` in VS Code.
2. Right-click `CyberSafe-Scam/HomePage/Home.html` and choose **Open with Live Server**.

**Option B: Python**
```bash
cd <folder-that-contains-CyberSafe-Scam>
python -m http.server 5500
```
Open <http://localhost:5500/CyberSafe-Scam/HomePage/Home.html>

Use the same address all the time (always `localhost`, not a mix with `127.0.0.1`), because saved progress belongs to one address.

## 4 (a). Hosted demo

Not provided (optional in the brief).

## 5. Reset

- **In the app:** open **My Progress** and press **Reset Demo**. Confirm in the dialog. Cancel keeps everything.
- **Manually:** press F12, open **Application**, then **Local Storage**, select the site address and choose **Clear All**. This also clears the saved theme.

## 6. Package contents

```
CyberSafe-Scam/
    README.md
    HomePage/Home.html
    ScenarioLibrary/index.html
    ScenarioCase/scenario_1.html, scenario_3.html, scenario_4.html,
                  scenario_5.html, scenario_7.html, scenario_8.html
    ProgressPage/progress.html
    AboutPage/about.html
```

The package has no images or other local assets. The scenario data and answer keys are inside the scenario pages (and the keys for scoring totals are in `progress.html`).

## 7. Clean-copy check

Before submitting, extract the ZIP into a new empty folder and test:
- [/] The commands in section 4 start the app.
- [/] Home, Library, a scenario, My Progress and About all open from the navigation.
- [/] A draft and a submitted answer are saved after a reload.
- [/] Reset Demo clears them.

Checked by: Muhammad Naufal Bin Mohamad Sahidan  Date: 18 December 2026