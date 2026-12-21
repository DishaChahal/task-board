import { useState } from 'react'

// The 6 fixed label colours (warm and muted)
export const LABELS = {
  clay: '#c98370',
  sage: '#8fa587',
  blue: '#8a9fae',
  mustard: '#d6b066',
  mauve: '#a88b9c',
  sand: '#c9a07e',
}

function CardModal({ card, listTitle, members, onSave, onClose, onDelete }) {
  // Work on a copy (draft) until the user clicks Save
  const [draft, setDraft] = useState({
    description: '',
    due: '',
    labels: [],
    checklist: [],
    comments: [],
    assignees: [],
    activity: [],
    ...card,
  })
  const [newItem, setNewItem] = useState('')
  const [newComment, setNewComment] = useState('')

  function toggleLabel(key) {
    const labels = draft.labels.includes(key)
      ? draft.labels.filter((l) => l !== key)
      : [...draft.labels, key]
    setDraft({ ...draft, labels })
  }

  function toggleAssignee(id) {
    const assignees = draft.assignees.includes(id)
      ? draft.assignees.filter((a) => a !== id)
      : [...draft.assignees, id]
    setDraft({ ...draft, assignees })
  }

  function addItem() {
    if (!newItem.trim()) return
    const item = { id: Date.now().toString(), text: newItem, done: false }
    setDraft({ ...draft, checklist: [...draft.checklist, item] })
    setNewItem('')
  }

  function toggleItem(id) {
    setDraft({
      ...draft,
      checklist: draft.checklist.map((i) => (i.id === id ? { ...i, done: !i.done } : i)),
    })
  }

  function addComment() {
    if (!newComment.trim()) return
    const comment = { id: Date.now().toString(), text: newComment, date: new Date().toLocaleString('en-AU') }
    setDraft({ ...draft, comments: [...draft.comments, comment] })
    setNewComment('')
  }

  const doneCount = draft.checklist.filter((i) => i.done).length

  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <input
            className="title-input"
            value={draft.title}
            onChange={(e) => setDraft({ ...draft, title: e.target.value })}
          />
          <button className="close" onClick={onClose}>×</button>
        </div>
        <p className="in-list">in list <b>{listTitle}</b></p>

        <h4>Assigned to</h4>
        <div className="label-picker">
          {members.map((m) => (
            <button
              key={m.id}
              className={'member-btn' + (draft.assignees.includes(m.id) ? ' on' : '')}
              onClick={() => toggleAssignee(m.id)}
            >
              {m.name}
            </button>
          ))}
        </div>

        <h4>Labels</h4>
        <div className="label-picker">
          {Object.entries(LABELS).map(([key, color]) => (
            <button
              key={key}
              className={'label-btn' + (draft.labels.includes(key) ? ' on' : '')}
              style={{ background: color }}
              onClick={() => toggleLabel(key)}
            >
              {key}
            </button>
          ))}
        </div>

        <h4>Due date</h4>
        <input
          type="date"
          value={draft.due}
          onChange={(e) => setDraft({ ...draft, due: e.target.value })}
        />

        <h4>Description</h4>
        <textarea
          rows="3"
          placeholder="Add more detail..."
          value={draft.description}
          onChange={(e) => setDraft({ ...draft, description: e.target.value })}
        />

        <h4>Checklist {draft.checklist.length > 0 && `${doneCount}/${draft.checklist.length}`}</h4>
        {draft.checklist.map((item) => (
          <label className="check" key={item.id}>
            <input type="checkbox" checked={item.done} onChange={() => toggleItem(item.id)} />
            <span className={item.done ? 'done' : ''}>{item.text}</span>
          </label>
        ))}
        <div className="row">
          <input
            placeholder="Add an item"
            value={newItem}
            onChange={(e) => setNewItem(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addItem()}
          />
          <button onClick={addItem}>Add</button>
        </div>

        <h4>Comments</h4>
        {draft.comments.map((c) => (
          <div className="comment" key={c.id}>
            <small>{c.date}</small>
            <p>{c.text}</p>
          </div>
        ))}
        <div className="row">
          <input
            placeholder="Write a comment"
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addComment()}
          />
          <button onClick={addComment}>Post</button>
        </div>

        {draft.activity.length > 0 && (
          <>
            <h4>Activity</h4>
            <ul className="activity">
              {draft.activity.slice(0, 8).map((a) => (
                <li key={a.id}>
                  {a.text} <small>{a.date}</small>
                </li>
              ))}
            </ul>
          </>
        )}

        <div className="modal-foot">
          <button className="primary" onClick={() => onSave(draft)}>Save</button>
          <button className="danger" onClick={onDelete}>Delete card</button>
        </div>
      </div>
    </div>
  )
}

export default CardModal
