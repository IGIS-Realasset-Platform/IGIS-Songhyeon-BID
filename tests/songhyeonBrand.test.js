import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SONGHYEON_FEED_PROJECTS } from '../src/data/songhyeonTaskFeedOptions.js';

const read = (path) => readFileSync(path, 'utf8');

test('플랫폼과 홈은 송현·인사 TMO 이름을 사용한다', () => {
  assert.match(read('index.html'), /<title>송현·인사 TMO<\/title>/);
  assert.match(read('src/components/Layout.jsx'), />송현·인사 TMO<\/span>/);
  assert.match(read('src/pages/Login.jsx'), />송현·인사 TMO<\/h1>/);
  const home = read('src/pages/Dashboard.jsx');
  assert.match(home, />송현·인사 TMO 프로젝트<\/div>/);
  assert.match(home, /송현·인사를 함께 운영하는/);
  assert.match(home, /송현·인사 권역의 자산·상권·문화기관/);
});

test('프로젝트 키와 지리적 비교는 유지하고 홈은 최신 보고자료를 안내한다', () => {
  assert.deepEqual(SONGHYEON_FEED_PROJECTS, [{ value: 'SONGHYEON_BID', label: '송현·인사 TMO' }]);
  const home = read('src/pages/Dashboard.jsx');
  assert.match(home, /IGIS TMO 사업화 전략.pdf/);
  assert.match(home, /\(대외비 \/ 사내 및 외부 공유 금지\)/);
  const population = read('src/pages/PopulationInsights.jsx');
  assert.match(population, /송현 209.0명\/격자, 인사동 142.3명\/격자/);
  assert.match(population, /송현·인사 TMO 적용 과제/);
});
