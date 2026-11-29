import { useState } from 'react';
import TBDCalendar from './comp/TBDCalendar';
import SeasonalBackground from './comp/SeasonalBackground';

function App() {
  const [visibleMonth, setVisibleMonth] = useState(() => new Date().getMonth());

  return (
    <main className="app-shell">
      <SeasonalBackground month={visibleMonth} />
      <div className="background-overlay" aria-hidden="true" />
      <div className="calendar-layer">
        <TBDCalendar onVisibleMonthChange={setVisibleMonth} />
      </div>
    </main>
  );
}

export default App
