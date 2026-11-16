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

test('표시 이름만 변경하며 프로젝트 키와 원본 문서·지리적 비교는 유지한다', () => {
  assert.deepEqual(SONGHYEON_FEED_PROJECTS, [{ value: 'SONGHYEON_BID', label: '송현·인사 TMO' }]);
  const home = read('src/pages/Dashboard.jsx');
  assert.match(home, /href="\/songhyeon-bid-direction-execution-plan-260813.pdf"/);
  assert.match(home, /송현 BID 프로젝트 방향 &amp; 실행계획_260813.pdf/);
  const population = read('src/pages/PopulationInsights.jsx');
  assert.match(population, /송현 209.0명\/격자, 인사동 142.3명\/격자/);
  assert.match(population, /송현·인사 TMO 적용 과제/);
});
