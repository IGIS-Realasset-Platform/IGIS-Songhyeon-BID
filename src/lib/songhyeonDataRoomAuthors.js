const genericNames = new Set(['송현 BID TF', '송현·인사 TMO', '송현·인사 TMO TF', '작성자 미확인']);

export function dataRoomAuthorName(value) {
  const name = String(value || '').trim();
  return name && !genericNames.has(name) ? name : '작성자 미확인';
}

// Match the original creator, never the current viewer or last editor.
export async function resolveDataRoomAuthors(client, rows, authenticated) {
  const ids = [...new Set(rows.map(row => row.created_by).filter(Boolean))];
  let members = [];
  if (authenticated && ids.length) {
    const { data, error } = await client.from('songhyeon_members')
      .select('auth_id,staff_name,photo_path').in('auth_id', ids);
    if (!error) members = data || [];
  }
  const byId = new Map(members.map(member => [member.auth_id, member]));
  return rows.map(row => {
    const member = byId.get(row.created_by);
    return {
      ...row,
      created_by_name: dataRoomAuthorName(member?.staff_name || row.created_by_name),
      author_photo_path: member?.photo_path || '',
    };
  });
}

export async function verifiedDataRoomAuthor(client, actor) {
  const { data, error } = await client.auth.getUser();
  if (error || !data?.user || data.user.id !== actor.userId) {
    throw new Error('로그인 정보를 확인할 수 없습니다. 다시 로그인해 주세요.');
  }
  const { data: member, error: memberError } = await client.from('songhyeon_members')
    .select('auth_id,staff_name').eq('auth_id', data.user.id).eq('is_active', true).single();
  if (memberError || dataRoomAuthorName(member?.staff_name) === '작성자 미확인') {
    throw new Error('작성자 멤버 정보를 확인하지 못했습니다. 문서를 저장하지 않았습니다.');
  }
  return { created_by: data.user.id, created_by_name: member.staff_name.trim() };
}
