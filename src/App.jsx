import { useState } from 'react'
import { sampleBoard } from './data'
import './App.css'

function App() {
  const [board, setBoard] = useState(sampleBoard)

  return (
    <div className="app">
      <header className="topbar">
        <span className="logo">TaskBoard</span>
        <span className="board-title">{board.title}</span>
      </header>

      <main className="board">
        {board.lists.map((list) => (
          <section className="list" key={list.id}>
            <h2 className="list-title">
              {list.title} <span className="count">{list.cards.length}</span>
            </h2>
            {list.cards.map((card) => (
              <div className="card" key={card.id}>{card.title}</div>
            ))}
          </section>
        ))}
      </main>
    </div>
  )
}

export default App