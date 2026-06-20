import { diagnoseLevels } from './api';
import type { DiagnoseResult, LevelDiagnoseResult, LevelCheckResult, LevelDiagnoseChecks, DiagnoseIssue } from './types';

const summaryEl = document.getElementById('summary')!;
const levelsEl = document.getElementById('levels')!;
const statusEl = document.getElementById('status')!;
const btnRescan = document.getElementById('btn-rescan') as HTMLButtonElement;

interface CheckMeta {
  label: string;
  desc: string;
}

const CHECK_META: Record<keyof LevelDiagnoseChecks, CheckMeta> = {
  missingPoints: { label: '缺失星点', desc: '星脉引用了不存在的星点 ID' },
  duplicateEdges: { label: '重复星脉', desc: '同一对星点被重复定义' },
  frequencyMismatch: { label: '频率比例不匹配', desc: '声明的频率比与星点实际频率不符' },
  isolatedMainStars: { label: '孤立主星', desc: '可交互主星未被任何星脉引用' },
  emptyLevel: { label: '空关卡', desc: '关卡缺少星点或星脉' }
};

const CHECK_ORDER: Array<keyof LevelDiagnoseChecks> = [
  'emptyLevel',
  'missingPoints',
  'duplicateEdges',
  'frequencyMismatch',
  'isolatedMainStars'
];

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  opts: { class?: string; text?: string } = {}
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (opts.class) node.className = opts.class;
  if (opts.text !== undefined) node.textContent = opts.text;
  return node;
}

function clear(node: HTMLElement): void {
  while (node.firstChild) node.removeChild(node.firstChild);
}

function setStatus(text: string, isError: boolean = false): void {
  clear(statusEl);
  statusEl.textContent = text;
  statusEl.classList.toggle('error', isError);
}

function renderSummary(result: DiagnoseResult): void {
  clear(summaryEl);
  const { totalLevels, healthyLevels, totalIssues } = result.summary;
  const unhealthy = totalLevels - healthyLevels;

  const stats: Array<{ num: string; label: string; cls: string }> = [
    { num: String(totalLevels), label: '关卡总数', cls: '' },
    { num: String(healthyLevels), label: '通过体检', cls: 'ok' },
    { num: String(unhealthy), label: '存在问题', cls: unhealthy > 0 ? 'err' : 'warn' },
    { num: String(totalIssues), label: '问题条目', cls: totalIssues > 0 ? 'warn' : 'ok' }
  ];

  for (const s of stats) {
    const card = el('div', { class: `stat ${s.cls}` });
    card.appendChild(el('div', { class: 'num', text: s.num }));
    card.appendChild(el('div', { class: 'label', text: s.label }));
    summaryEl.appendChild(card);
  }
}

function renderIssue(issue: DiagnoseIssue): HTMLElement {
  const node = el('div', { class: `issue ${issue.severity}` });
  const prefix = issue.severity === 'error' ? '⛔ ' : '⚠ ';
  node.textContent = prefix + issue.message;
  return node;
}

function renderCheckRow(key: keyof LevelDiagnoseChecks, check: LevelCheckResult): HTMLElement {
  const meta = CHECK_META[key];
  const row = el('div', { class: `check-row ${check.ok ? 'pass' : 'fail'}` });

  const icon = el('div', { class: 'icon', text: check.ok ? '✓' : '✗' });
  if (!check.ok) icon.style.color = '#f87171';
  else icon.style.color = '#5eead4';

  const body = el('div', { class: 'body' });
  body.appendChild(el('div', { class: 'name', text: meta.label }));
  body.appendChild(el('div', { class: 'desc', text: check.ok ? '正常' : `${check.issues.length} 项问题 · ${meta.desc}` }));

  if (!check.ok && check.issues.length > 0) {
    const list = el('div', { class: 'issue-list' });
    check.issues.forEach(issue => list.appendChild(renderIssue(issue)));
    body.appendChild(list);
  }

  row.appendChild(icon);
  row.appendChild(body);
  return row;
}

function renderLevel(level: LevelDiagnoseResult): HTMLElement {
  const card = el('div', { class: `level-card ${level.healthy ? 'healthy' : 'unhealthy'}` });

  const head = el('div', { class: 'level-head' });
  const titleWrap = el('div');
  const title = el('div', { class: 'title', text: `第 ${level.id} 关 · ${level.name}` });
  title.appendChild(el('small', { text: level.creatureName }));
  titleWrap.appendChild(title);
  head.appendChild(titleWrap);

  const right = el('div');
  right.appendChild(el('span', { class: 'meta', text: `${level.anchorCount} 星点 · ${level.edgeCount} 星脉` }));
  right.appendChild(document.createTextNode('  '));
  right.appendChild(el('span', { class: `badge ${level.healthy ? 'healthy' : 'unhealthy'}`, text: level.healthy ? '通过' : `${level.issueCount} 项问题` }));
  head.appendChild(right);
  card.appendChild(head);

  const checks = el('div', { class: 'checks' });
  CHECK_ORDER.forEach(key => checks.appendChild(renderCheckRow(key, level.checks[key])));
  card.appendChild(checks);

  return card;
}

function renderResult(result: DiagnoseResult): void {
  setStatus('');
  statusEl.style.display = result.levels.length === 0 ? 'block' : 'none';
  if (result.levels.length === 0) {
    setStatus('未发现任何关卡数据。');
    return;
  }

  renderSummary(result);

  clear(levelsEl);
  result.levels.forEach(level => levelsEl.appendChild(renderLevel(level)));
}

async function runDiagnose(): Promise<void> {
  setStatus('正在扫描全部关卡数据...');
  clear(summaryEl);
  clear(levelsEl);

  try {
    const result = await diagnoseLevels();
    renderResult(result);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    setStatus(`无法连接体检服务，请确认后端已启动（端口 3003）。${msg}`, true);
  }
}

btnRescan.addEventListener('click', runDiagnose);

runDiagnose();
