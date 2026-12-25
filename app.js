const $ = id => document.getElementById(id)
const key = 'problem-shelf-v1'
const states = ['待练','复习中','已掌握']
let rows = []
function valid(data) {
  return Array.isArray(data) && data.every(r => r && typeof r.name==='string' &&
    r.name.trim() && typeof r.tag==='string' && states.includes(r.status))
}
function save(data) {
  try { localStorage.setItem(key, JSON.stringify(data)) }
  catch { return alert('保存失败，请检查浏览器存储权限和空间') }
  rows = data
  render()
  return true
}
function render() {
  $('stats').textContent = states.map(s=>s+' '+rows.filter(r=>r.status===s).length).join('　 /　 ')
  const list = $('list')
  list.replaceChildren()
  rows.forEach((r,i)=>{
    if ($('filter').selectedIndex && $('filter').value!==r.status) return
    if (!(r.name+' '+r.tag).toLowerCase().includes($('query').value.trim().toLowerCase())) return
    const item = document.createElement('article')
    const label = document.createElement('b')
    label.textContent = r.name + (r.tag ? ' · '+r.tag : '')
    const select = $('filter').cloneNode(true)
    select.removeAttribute('id')
    select.remove(0)
    select.value = r.status
    select.onchange = ()=>{
      if (!save(rows.map((v,j)=>i===j ? {...v,status:select.value} : v))) render()
    }
    const remove = document.createElement('button')
    remove.textContent = '删除'
    remove.onclick = ()=>{
      if(confirm('删除 '+r.name+'？')) save(rows.filter((_,j)=>j!==i))
    }
    item.append(label,select,remove)
    list.append(item)
  })
  if (!list.children.length) list.textContent = rows.length ? '没有匹配的题目' : '添加第一道题，开始记录练习进度。'
}
$('entry').onsubmit = e=>{
  e.preventDefault()
  const name = $('title').value.trim()
  if (!name) return
  if (rows.some(r=>r.name===name)) return alert('题目已存在')
  if (save([{name,tag:$('tag').value.trim(),status:states[0]},...rows])) {
    e.target.reset()
    $('filter').selectedIndex=0
    $('query').value=''
    render()
  }
}
$('filter').onchange = $('query').oninput = render
$('backup').onclick = ()=>{
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([JSON.stringify(rows,null,2)],{type:'application/json'}))
  a.download = 'practice.json'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
$('restore').onclick = ()=>$('file').click()
$('file').onchange = async e=>{
  const file = e.target.files[0]
  if (!file) return
  e.target.value=''
  try {
    const data = JSON.parse(await file.text())
    if (!valid(data)) throw Error()
    if (confirm('用备份中的 '+data.length+' 条记录替换现有记录？')) save(data)
  } catch { alert('备份格式无效') }
}
try {
  const data = JSON.parse(localStorage.getItem(key)||'[]')
  if (!valid(data)) throw Error()
  rows = data
} catch { alert('读取失败，请检查浏览器存储或恢复备份') }
render()
