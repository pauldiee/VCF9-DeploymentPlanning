// The post-deploy settings checklist as an .xlsx: one sheet, a live count block on
// top (formulas, so it recalculates as Status is filled in Excel), then one row per
// in-scope check with what to do, the command and the pass condition.

import { buildXlsx, DXF, STYLE, type Row, type SheetSpec } from './xlsx';
import {
  docUrl,
  plain,
  scopeLabel,
  selectedChecks,
  type CheckResults,
  type Findings,
  type ScopeSelection,
} from './post-deploy-checks';

const HEADERS = ['ID', 'Group', 'Scope', 'Check', 'What to do', 'Command', 'Pass', 'Status', 'Date', 'Note', 'Script', 'Details'];
const COLS = [6, 18, 16, 40, 70, 60, 50, 10, 12, 36, 50, 40];
/** Header row of the table; data starts one below. */
const HEAD_ROW = 9;

export async function buildChecklistWorkbook(
  scopes: ScopeSelection,
  results: CheckResults,
  preparedOn: string,
  findings: Findings = {},
): Promise<Blob> {
  const list = selectedChecks(scopes);
  const first = HEAD_ROW + 1;
  const last = HEAD_ROW + Math.max(list.length, 1);
  const statusRange = `H${first}:H${last}`;

  const rows: Row[] = [];
  rows[0] = [{ v: 'VCF 9.1 post-deploy settings check', s: STYLE.TITLE }];
  rows[2] = [{ v: 'Scope', s: STYLE.LABEL }, { v: scopes.map(scopeLabel).join(', '), s: STYLE.VALUE }];
  rows[3] = [{ v: 'Prepared', s: STYLE.LABEL }, { v: preparedOn, s: STYLE.VALUE }];
  rows[4] = [
    { v: 'Done', s: STYLE.LABEL },
    { f: `COUNTIF(${statusRange},"Done")`, s: STYLE.COUNT },
    { v: 'N/A', s: STYLE.LABEL },
    { f: `COUNTIF(${statusRange},"N/A")`, s: STYLE.COUNT },
    { v: 'Open', s: STYLE.LABEL },
    { f: `ROWS(${statusRange})-B5-D5`, s: STYLE.COUNT },
  ];
  rows[5] = [
    { v: 'Complete', s: STYLE.LABEL },
    { f: `IF(ROWS(${statusRange})=0,0,(B5+D5)/ROWS(${statusRange}))`, s: STYLE.PERCENT },
  ];
  rows[6] = [
    {
      v: 'Set Status from the dropdown. N/A needs a reason in Note. Full explanation and sources per check: the Details link (docs/43).',
      s: STYLE.SUBTITLE,
    },
  ];
  rows[HEAD_ROW - 1] = HEADERS.map((h) => ({ v: h, s: STYLE.HEADER }));

  list.forEach((c, i) => {
    const r = results[c.id];
    rows[HEAD_ROW + i] = [
      { v: c.id, s: STYLE.MONO },
      { v: c.group, s: STYLE.BODY },
      { v: scopeLabel(c.scope), s: STYLE.BODY },
      { v: plain(c.title), s: STYLE.BODY },
      { v: c.steps.map((s, n) => `${n + 1}. ${plain(s)}`).join('\n'), s: STYLE.BODY },
      { v: c.cmd?.code ?? '', s: STYLE.BODY },
      { v: plain(c.pass), s: STYLE.BODY },
      { v: r ? (r.status === 'done' ? 'Done' : 'N/A') : 'Open', s: STYLE.BODY_CENTER },
      { v: r?.date ?? '', s: STYLE.BODY_CENTER },
      { v: r?.note ?? '', s: STYLE.BODY },
      {
        v: findings[c.id] ? `${findings[c.id].status} (${findings[c.id].date}): ${findings[c.id].summary}` : '',
        s: STYLE.BODY,
      },
      { v: docUrl(c), s: STYLE.BODY },
    ];
  });

  const sheet: SheetSpec = {
    name: 'Checklist',
    rows,
    cols: COLS,
    freezeAtRow: HEAD_ROW + 1,
    autoFilter: `A${HEAD_ROW}:L${last}`,
    merges: ['A1:F1', 'A7:L7'],
    validations: [{ sqref: statusRange, values: ['Open', 'Done', 'N/A'] }],
    conditionalFormats: [
      { sqref: statusRange, equals: 'Done', dxf: DXF.PASS },
      { sqref: statusRange, equals: 'N/A', dxf: DXF.NA },
      { sqref: statusRange, equals: 'Open', dxf: DXF.FAIL_MINOR },
    ],
    rowHeights: { 1: 30 },
  };

  return buildXlsx([sheet]);
}
