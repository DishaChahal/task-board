// The team who can be assigned to cards
export const defaultMembers = [
  { id: 'u1', name: 'Disha' },
  { id: 'u2', name: 'Sam' },
  { id: 'u3', name: 'Priya' },
  { id: 'u4', name: 'Jordan' },
]

export const sampleBoard = {
  title: 'Group project: Sprint 3',
  members: defaultMembers,
  lists: [
    { id: 'l1', title: 'Backlog', cards: [
      { id: 'c1', title: 'Research competitor apps' },
      { id: 'c2', title: 'Write user survey questions' },
    ]},
    { id: 'l2', title: 'To do', cards: [
      { id: 'c3', title: 'Design login screen', assignees: ['u2'], labels: ['blue'] },
    ]},
    { id: 'l3', title: 'In progress', cards: [
      { id: 'c4', title: 'Build board page', assignees: ['u1', 'u3'], labels: ['sage'] },
    ]},
    { id: 'l4', title: 'Review', cards: [] },
    { id: 'l5', title: 'Done', cards: [
      { id: 'c5', title: 'Create GitHub repo' },
    ]},
  ],
}