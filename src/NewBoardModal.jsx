import { useState } from 'react'
import { defaultMembers } from './data'

const SPRINT_LISTS = ['Backlog', 'To do', 'In progress', 'Review', 'Done']

function NewBoardModal({ onCreate, onClose }) {
  const [title, setTitle] = useState('')
  const [type, setType] = useState('sprint') // 'sprint' or 'blank'
  const [endDate, setEndDate] = useState('')

  function create() {
    if (!title.trim()) return
    const lists =
      type === 'sprint'
        ? SPRINT_LISTS.map((name, i) => ({ id: 'l' + Date.now() + i, title: name, cards: [] }))
        : []
    onCreate({ title, endDate: type === 'sprint' ? endDate : '', members: defaultMembers, lists })
  }

  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h3 className="modal-title">Create a board</h3>
          <button className="close" onClick={onClose}>×</button>
        </div>

        <h4>Board name</h4>
        <input
          className="field"
          placeholder="Group project: Sprint 4"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <h4>Type</h4>
        <div className="type-options">
          <button className={'type' + (type === 'sprint' ? ' on' : '')} onClick={() => setType('sprint')}>
            <b>Sprint board</b>
            <small>Backlog, To do, In progress, Review, Done</small>
          </button>
          <button className={'type' + (type === 'blank' ? ' on' : '')} onClick={() => setType('blank')}>
            <b>Blank board</b>
            <small>Start with no lists</small>
          </button>
        </div>

        {type === 'sprint' && (
          <>
            <h4>Sprint end date</h4>
            <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
          </>
        )}

        <p className="warning">This replaces the current board.</p>
        <div className="modal-foot">
          <button className="primary" onClick={create}>Create board</button>
        </div>
      </div>
    </div>
  )
}

export default NewBoardModal
