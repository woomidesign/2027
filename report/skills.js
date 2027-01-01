// Content from woo-mi/agent-home-versions/report-skills, kept separate from the portfolio controls.
const instructions = [
  `---
name: report-typography
description: Apply or audit the Lora and Inter typography of a Wisdom agent report. Use for report headings, findings, metadata, numeric tables and chart labels while preserving the underlying analysis.
---

# Report typography

## Establish the hierarchy
Start with the 1440 px desktop design. Keep narrative text in a centered column around 640 px wide. Allow wider tables to scroll locally on small screens. Preserve the report's wording, precision and comparison period during a typography pass.

## Set the type scale
Use these desktop sizes in CSS pixels. Use relative units for implementation so text can scale.

- Report title — Lora 600, 40/46. Use one H1 for the report name.
- Section headline — Lora 600, 28/33. Use H2 for a conclusion readers can scan.
- Finding or chart title — Inter 600, 16/23. Keep the subject and key number together.
- Explanation — Inter 400, 15/21.5. Keep supporting context directly below its finding.
- Metadata — Inter 400, 14/20. Place the period or comparison 8 px below its heading.
- Table — Inter 500 for headers and 400 for cells, 14/20.
- Caption, chart label or source — Inter 400, 13/19. Use 500 for links and emphasized values.

## Keep the page readable
Use #202124 for primary type and #6B6B6B for secondary text on white. Fall back to Georgia and system sans-serif. Balance short headings, wrap explanations naturally and avoid fixed heights. At phone widths start with 32/38 and 24/29 for the two serif levels. Keep body sizes stable.

## Make comparisons easy
Use tabular lining figures for numeric columns and consistent decimal places within each metric. Preserve signs, units and denominators. Keep a number with its unit using a nonbreaking space. Align wrapped text to the finding title, leaving a separate gutter for its marker.

## Check the result
Inspect at 1440 px, 375 px and 200% zoom. Check long names, negative percentages, empty cells and wrapped dates. Verify that no content clips, reading order follows heading levels and normal text has at least 4.5 to 1 contrast. When auditing, list the affected role, measured mismatch and correction.
`,
  `---
name: report-system
description: Structure a Wisdom agent report and its companion structure board from supplied evidence. Use for sales, project progress, renewal and satisfaction reviews, including incomplete comparisons and empty results.
---

# Report system

## Define the decision
Identify the reader, decision, source, reporting period, time zone and comparison period. Preserve verified findings across design variants. When creating a new variant, duplicate the existing 1440 px frame and its structure board first.

## Build the reading order
Lead with the report name and run metadata. Follow with a decision headline, comparison context and a short list of findings. Give each finding one marker, a concise claim and the supporting measurement or limitation. Separate rows with fine rules. Link to the supplied source when available.

## Assign one marker per claim
Compare the same measure, population, units and period coverage. Use the sign of the measured change. Explain separately whether the movement helps the business.

- • Gray #80868B — fact, current value, ranking, action or unavailable comparison.
- ↑ Green #07782D — positive change.
- ↓ Red #BB001E — negative change.
- → Gray #6B6B6B — verified zero change at source precision.

Write the direction in words for accessibility. Missing values, rounded ties and incomplete periods cannot establish a flat trend.

## Choose evidence by report
- Sales — compare complete weeks. Flag partial coverage before presenting growth. Use ranked bars for category mix.
- Projects — separate current completion from progress since a previous snapshot. Check update age and scope discrepancies.
- Renewals — distinguish no visible rows from zero renewals. Hold outreach until coverage is verified. Show date windows and actions once in a table.
- Satisfaction — include response counts, scale and sampling period. Compare equivalent cohorts and distinguish percentage points from relative change.

## Design the evidence
Add a chart only when it reveals a pattern. Label units, dates, denominator and source. Use a table for exact lookups with a white header, thin horizontal rules, 16 px horizontal padding and roughly 36 px single-line rows. Mark missing values explicitly. Avoid repeating a chart as a table unless the table adds detail.

## Deliver both views
Close with a concrete action and verification step. Mirror the report's section order on the structure board. For each section record its purpose, evidence, component and fallback for missing data. Include the four-marker key. Check totals, date boundaries, marker direction and agreement between the board and report.
`
];
const roles = [
  ['Aa','Report title','Lora · 40 / 46'],
  ['Aa','Section headline','Lora · 28 / 33'],
  ['Aa','Finding','Inter · 16 / 23'],
  ['Aa','Explanation','Inter · 15 / 21.5'],
  ['Aa','Metadata','Inter · 14 / 20'],
  ['12','Table','Inter · 14 / 20'],
  ['Aa','Caption','Inter · 13 / 19']];
const marks = [
  ['•','Fact','Snapshot or context'],
  ['↑','Increase','Positive change'],
  ['↓','Decrease','Negative change'],
  ['→','No change','Verified flat result']];
const examples = [
['Weekly Sales Review','Oct 20–26 · Compared with Oct 13–19','Sales rose despite smaller orders.',[1,'Sales grew 8% in one week.','Revenue reached $810,000, up from $750,000 the previous week. Both weeks cover seven days.'],[2,'Average order value fell 4%.','The average dropped from $250 to $240. Check order size before changing prices.'],[0,'Three categories accounted for half of sales.','Together they generated $405,000.'],'Sales ledger'],
['Weekly Project Progress','Dec 21 · Current snapshot','Check the dates behind project status.',[0,'Six projects need a fresh update.','Six of 24 active projects have gone two weeks without an update.'],[0,'Two deadlines need review.','Both projects are below 40% completion. Ask owners to confirm the remaining scope.'],'Project tracker'],
['Motor Insurance Renewal Review','Dec 21 · No comparable prior run','Verify coverage before contacting customers.',[0,'The query returned no visible contracts.','The source may be empty or account permissions may limit visibility.'],[0,'Renewal totals are unavailable.','Confirm access with the source owner and rerun the query before preparing the outreach list.'],'Contract query'],
['Customer Satisfaction','November · Compared with October','Satisfaction held steady as wait times fell.',[3,'Satisfaction stayed at 86%.','The same survey recorded 430 positive responses out of 500 in each month.'],[2,'Wait times fell by two minutes.','Median wait time improved from eight minutes to six.'],'Service survey']];
const structure = [
  ['Ranked sales by category', 'Review average order size'],
  ['Project status table', 'Confirm remaining scope'],
  ['Coverage check and rerun', 'Verify access before outreach'],
  ['Survey response breakdown', 'Review service priorities']
];

// Keep the specimen's typography, tables and controls isolated from the project list.
const host = document.getElementById('report-skills');
const root = host.attachShadow({mode:'open'});
root.innerHTML = `
  <link rel="stylesheet" href="./report/skills.css">
  <nav aria-label="Report skills">
    <button type="button">01 Typography</button>
    <button type="button">02 Report system</button>
  </nav>
  <div class="grid">
    <aside></aside>
    <section aria-label="Illustrative preview">
      <div class="bar">
        Illustrative preview
        <select aria-label="Report example">
          <option>Weekly sales</option>
          <option>Project progress</option>
          <option>Motor insurance</option>
          <option>Customer satisfaction</option>
        </select>
      </div>
      <article aria-live="polite"></article>
    </section>
  </div>
  <details><summary>SKILL.md</summary><pre></pre></details>
  <footer>
    <span>Save SKILL.md in a folder named after the skill inside ~/.codex/skills/</span>
    <button type="button"></button>
  </footer>`;

const nav = root.querySelector('nav');
const aside = root.querySelector('aside');
const example = root.querySelector('select');
const article = root.querySelector('article');
const next = root.querySelector('footer button');
let system = false;
let selected = 0;

function preview() {
  const index = example.selectedIndex;
  const [title, period, headline, ...items] = examples[index];
  const source = items.pop();
  const highlight = role => !system && selected === role ? 'focus' : '';
  const findings = items.map(([marker, claim, explanation]) => `
    <div class="${system && marker === selected ? 'focus' : ''}">
      <em>${marks[marker][0]}</em>
      <b class="${highlight(2)}">${claim}</b>
      <span class="${highlight(3)}">${explanation}</span>
    </div>`).join('');
  const table = !system && selected === 5 ? `
    <p>Type specimen · Example table</p>
    <table class="focus">
      <thead><tr><th>Period</th><th>Responses</th></tr></thead>
      <tbody><tr><td>October</td><td>1,250</td></tr></tbody>
    </table>` : '';
  const board = system ? `
    <div><b>Structure board</b><span>01 · Report and period<br>02 · Decision and findings<br>
      03 · ${structure[index][0]}<br>04 · ${structure[index][1]}</span></div>` : '';
  article.innerHTML = `
    <h2 class="${highlight(0)}">${title}</h2>
    <p class="${highlight(4)}">${period}</p>
    <h3 class="${highlight(1)}">${headline}</h3>
    ${findings}${table}
    <small class="${highlight(6)}">Source · ${source}</small>
    ${board}`;
  aside.querySelectorAll('button').forEach((button,i) => {
    button.setAttribute('aria-pressed',String(selected === i));
  });
}

function showSkill(isSystem) {
  system = isSystem;
  selected = system ? -1 : 0;
  example.selectedIndex = 0;
  nav.children[0].setAttribute('aria-pressed',String(!system));
  nav.children[1].setAttribute('aria-pressed',String(system));
  next.textContent = system ? '← Report typography' : 'Report system →';
  root.querySelector('pre').textContent = instructions[Number(system)];
  const items = system ? marks : roles;
  aside.innerHTML = `
    <b>${system ? 'Finding indicators' : 'Desktop type scale'}</b>
    <div class="choices">
      ${items.map(([sample,label,detail],i) => `
        <button type="button">
          <strong aria-hidden="true" class="${!system && i<2 ? 'serif' : ''}">${sample}</strong>
          <span>${label}<small>${detail}</small></span>
        </button>`).join('')}
    </div>
    <p>${system ? 'Choose an indicator to see a matching example. Missing data gets a gray dot.'
               : 'Select a role to highlight it in the preview. Sizes show font size and line height in pixels.'}</p>`;
  aside.querySelectorAll('button').forEach((button,i) => {
    button.onclick = () => {
      selected = i;
      if (system) example.selectedIndex = [2,0,0,3][i];
      preview();
      if (host.clientWidth <= 850) root.querySelector('section').scrollIntoView({block:'nearest'});
    };
  });
  preview();
}

nav.children[0].onclick = () => showSkill(false);
nav.children[1].onclick = () => showSkill(true);
next.onclick = () => {
  showSkill(!system);
  nav.children[Number(system)].focus({preventScroll:true});
  nav.scrollIntoView({block:'start'});
};
example.onchange = () => {
  if (system) selected = -1;
  preview();
};
showSkill(false);
