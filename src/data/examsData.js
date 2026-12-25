export const initialExams = [
  {
    id: "exam-1",
    name: "Advanced Java Programming",
    type: "Semester Examination",
    date: "2027-01-15",
    subjects: [
      {
        id: "sub-1",
        name: "Core Java & Collections",
        chapters: [
          {
            id: "ch-1",
            title: "Collections Framework",
            topics: [
              { id: "t-1", title: "List, Set, and Map Interfaces", completed: true },
              { id: "t-2", title: "ArrayList vs LinkedList", completed: true },
              { id: "t-3", title: "HashMap Internal Working", completed: false },
              { id: "t-4", title: "Comparable vs Comparator", completed: false }
            ]
          },
          {
            id: "ch-2",
            title: "Multithreading",
            topics: [
              { id: "t-5", title: "Thread Lifecycle", completed: true },
              { id: "t-6", title: "Synchronization & Locks", completed: false }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "exam-2",
    name: "Database Management Systems",
    type: "Mid-Semester Exam",
    date: "2027-02-05",
    subjects: [
      {
        id: "sub-2",
        name: "Relational Database Design",
        chapters: [
          {
            id: "ch-3",
            title: "Normalization",
            topics: [
              { id: "t-7", title: "1NF, 2NF, 3NF", completed: true },
              { id: "t-8", title: "BCNF & Functional Dependencies", completed: false }
            ]
          }
        ]
      }
    ]
  }
];