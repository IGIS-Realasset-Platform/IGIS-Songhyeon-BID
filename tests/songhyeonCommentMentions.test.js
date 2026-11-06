import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { findCommentMention, insertCommentMention, filterCommentMentions } from '../src/lib/songhyeonCommentMentions.js';

test('댓글 시작·줄바꿈·문장 중간의 현재 커서에서 멘션을 찾는다', () => {
  assert.deepEqual(findCommentMention('@'), { start: 0, end: 1, query: '' });
  assert.equal(findCommentMention('안녕하세요\n@관용').query, '관용');
  const value = '@이관용 확인 부탁드립니다.';
  assert.deepEqual(findCommentMention(value, 2), { start: 0, end: 4, query: '이' });
  assert.deepEqual(insertCommentMention(value, findCommentMention(value, 2), '이관용'), {
    value: '@이관용  확인 부탁드립니다.', cursor: 5,
  });
  assert.equal(findCommentMention('안녕하세요 @전').query, '전');
});

test('이메일과 종료된 멘션은 추천을 열지 않는다', () => {
  assert.equal(findCommentMention('person@example.com'), null);
  assert.equal(findCommentMention('@이관용 '), null);
  assert.equal(findCommentMention('일반 댓글'), null);
});

test('한글 이름 검색과 뒤 문장 보존', () => {
  const value = '확인 @이 부탁드립니다';
  const result = insertCommentMention(value, findCommentMention(value, 5), '이관용');
  assert.equal(result.value, '확인 @이관용  부탁드립니다');
  assert.equal(result.cursor, 8);
  assert.deepEqual(filterCommentMentions(['이관용', '전기영', '이관용'], '이관용'.normalize('NFD')), ['이관용']);
});

test('부서가 많아도 사람 후보가 8개 제한에 가려지지 않는다', () => {
  const options = [...Array.from({ length: 10 }, (_, i) => `부서${i}`), '이관용'];
  assert.ok(filterCommentMentions(options, '').includes('이관용'));
});

test('새 댓글과 수정 댓글 모두 멘션 입력기를 사용하고 키보드·한글 조합을 처리한다', async () => {
  const feed = await readFile('src/components/iota-songhyeon/task-feed/SonghyeonTaskFeed.jsx', 'utf8');
  const input = await readFile('src/components/iota-songhyeon/task-feed/CommentMentionInput.jsx', 'utf8');
  assert.match(feed, /CommentMentionInput aria-label="댓글 작성"/);
  assert.match(feed, /CommentMentionInput aria-label="댓글 수정"/);
  assert.match(input, /input.selectionStart/);
  assert.match(input, /event.nativeEvent.isComposing/);
  assert.match(input, /onMouseDown=\{\(event\) => event.preventDefault\(\)\}/);
  for (const key of ['ArrowDown', 'ArrowUp', 'Enter', 'Tab', 'Escape']) assert.ok(input.includes(key));
});
