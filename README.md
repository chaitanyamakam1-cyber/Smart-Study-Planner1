# StudyMate – Smart Student Timetable & Study Planner

StudyMate is a modern, responsive student productivity web application built with pure **HTML5**, **CSS3**, and **vanilla JavaScript**. It runs directly in any web browser with no backend, no API keys, and automatic **LocalStorage** persistence.

## Features

1. **Dashboard**
   - Personalized welcome message and today's date
   - Live summary cards: total subjects, today's scheduled classes, pending assignments, completed tasks, and overall study progress
   - Quick preview of today's timetable and upcoming exams
2. **My Timetable**
   - Add, edit, and delete classes with subject name, day, start/end time, and classroom/teacher
   - Daily view (with day selector) and Weekly view
   - Highlights the current day's schedule
   - Automatically validates times and prevents overlapping entries
3. **Study Planner**
   - Add subjects with weekly study hour goals
   - Schedule study sessions with topics, dates, and durations
   - Mark sessions complete and track total study hours
4. **My Tasks**
   - Add assignments and homework with due dates and priority levels (High, Medium, Low)
   - Filter by All, Pending, or Completed
   - Automatically highlights overdue tasks
5. **Exam Countdown**
   - Add upcoming exams with dates and subjects
   - Displays remaining days and syncs with the Dashboard
6. **Focus Timer**
   - Pomodoro-style timer with 25-minute Focus, 5-minute Short Break, and 15-minute Long Break modes
   - Start, Pause, and Reset controls with a visual progress ring
7. **Progress Tracker**
   - Task completion rate, weekly study hours, and completed assignments
   - Visual weekly study hours bar chart and subject-wise progress bars
8. **Settings**
   - Customize your name and weekly study hour goal
   - Load sample data or clear all stored data with confirmation

## Project Structure

```text
StudyMate/
├── index.html   # Application layout and semantic markup
├── style.css    # Responsive soft-blue, purple & white styling
├── script.js    # Interactive logic and LocalStorage persistence
└── README.md    # Documentation
```

## How to Run

1. Open the `StudyMate` folder.
2. Double-click `index.html` to open it directly in Chrome, Edge, Firefox, or Safari.
   - *(Optional)* You can also serve it locally using VS Code Live Server or `npx serve StudyMate`.
3. First-time users will automatically see sample data so you can explore every feature right away.
4. All changes are saved automatically in your browser's `localStorage` and persist across page refreshes.
