import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { resolveDataRoomAuthors, verifiedDataRoomAuthor } from '../src/lib/songhyeonDataRoomAuthors.js';

test('작성자는 수정자가 아닌 원래 등록자 계정으로 연결한다', async () => {
  const client = { from: () => ({ select: () => ({ in: async (key, ids) => {
    assert.equal(key, 'auth_id');
    assert.deepEqual(ids, ['a', 'b']);
    return { data: [
      { auth_id: 'a', staff_name: '등록자 A', photo_path: 'a.webp' },
      { auth_id: 'b', staff_name: '등록자 B', photo_path: 'b.webp' },
    ] };
  } }) }) };
  const rows = await resolveDataRoomAuthors(client, [
    { created_by: 'a', updated_by: 'b', created_by_name: '송현 BID TF' },
    { created_by: 'b', created_by_name: '송현 BID TF' },
    { created_by: null, created_by_name: '송현 BID TF' },
  ], true);
  assert.deepEqual(rows.map(row => row.created_by_name), ['등록자 A', '등록자 B', '작성자 미확인']);
  assert.equal(rows[0].author_photo_path, 'a.webp');
});

test('게스트는 멤버 정보를 조회하지 않고 저장된 이름만 사용한다', async () => {
  const client = { from: () => { throw new Error('멤버 조회 금지'); } };
  const rows = await resolveDataRoomAuthors(client, [
    { created_by: 'a', created_by_name: '등록자 A' },
    { created_by_name: '송현 BID TF' },
  ], false);
  assert.deepEqual(rows.map(row => row.created_by_name), ['등록자 A', '작성자 미확인']);
});

test('멤버 조회 실패 시 기존 실명은 유지한다', async () => {
  const client = { from: () => ({ select: () => ({ in: async () => ({ error: new Error('offline') }) }) }) };
  const [row] = await resolveDataRoomAuthors(client, [{ created_by: 'a', created_by_name: '등록자 A' }], true);
  assert.equal(row.created_by_name, '등록자 A');
});

function authorClient(member) {
  const query = {
    select: () => query,
    eq: () => query,
    single: async () => ({ data: member }),
  };
  return { auth: { getUser: async () => ({ data: { user: { id: 'a' } } }) }, from: () => query };
}

test('신규 문서는 인증 계정에 연결된 멤버 실명을 저장한다', async () => {
  assert.deepEqual(await verifiedDataRoomAuthor(authorClient({ staff_name: ' 등록자 A ' }), {
    userId: 'a', name: '임의 이름',
  }), { created_by: 'a', created_by_name: '등록자 A' });
});

test('계정 불일치 또는 실명 미확인 상태에서는 신규 등록을 막는다', async () => {
  await assert.rejects(verifiedDataRoomAuthor(authorClient({ staff_name: 'A' }), { userId: 'b' }), /로그인/);
  await assert.rejects(verifiedDataRoomAuthor(authorClient(null), { userId: 'a' }), /작성자 멤버/);
});

test('데이터룸 박스의 표 아래에 대외비 안내를 표시한다', async () => {
  const page = await readFile('src/pages/DataRoom.jsx', 'utf8');
  assert.match(page, /<\/table>\s*<p data-data-room-confidential[\s\S]*?모든 자료는 대외비이며, 외부 공유 및 배포를 금합니다\./);
  assert.match(page, /photoPath=\{document.authorPhoto\}/);
  assert.match(page, /<tbody className="\[&>tr:last-child\]:border-b-0">/);
  assert.match(page, /data-data-room-confidential className="[^"]*border-t [^"]*text-\[#FF8A82\]"/);
});
