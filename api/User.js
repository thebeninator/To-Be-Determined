import { UserCache } from "../src/UserCache";
import { getEventsOnDay, sortEventsByTimeRange } from "../src/Utility";

function notifyUserChanged(userId) {
  
}

function setScheduleColor(userId, day, color) {
  try {
    const user = UserCache[userId];
    user.weeklySchedule[day].colour = color;

    return true;
  } catch (exception) {
    console.error("failed to set schedule color: " + exception.message);
    return false;   
  }  
}

function setScheduleEvents(userId, day, events) {
  try {
    const user = UserCache[userId];
    user.weeklySchedule[day].events = events;

    return true;
  } catch (exception) {
    console.error("failed to set schedule: " + exception.message);
    return false;   
  }
}

function addToSchedule(userId, day, event) {
  try {
    const user = UserCache[userId];
    user.weeklySchedule[day].events.push(event);

    return true;
  } catch (exception) {
    console.error("failed to add event to schedule: " + exception.message);
    return false;   
  }
}

function removeFromSchedule(userId, day, event) {
  try {
    const user = UserCache[userId];
    var idx = -1;
    for (var i = 0; i < user.weeklySchedule[day].events.length; i++) {
      if (user.weeklySchedule[day].events[i].id === event.id) {
        idx = i;
        break;
      }
    }

    if (idx === -1) return false;

    user.weeklySchedule[day].events.splice(idx, 1);

    return true;
  } catch (exception) {
    console.error("failed to add event to schedule: " + exception.message);
    return false;   
  }
}

// user: User object
// event: Event to be added
// returns true if event was successfully added, false otherwise
function addEvent(userId, event) {
  try {
    // note: this should attempt to update the DB before
    // making these changes locally
    const user = UserCache[userId];
    const [eventStart, eventEnd] = event.timeRange;
    const hash = event.dateHash;

    if (event.date === null || event.date === "") return false;
    if (eventStart === -1 || eventEnd === -1) return false;
    if (eventStart >= eventEnd) return false;

    if (user.events[hash] === null || user.events[hash] === undefined) {
      user.events[hash] = [];
    }

    user.events[hash].push(event);



    return true;
  } catch (exception) {
    console.error("failed to add event: " + exception.message);
    return false;
  }
}

// user: User object
// event: Event to be updated
// returns true if event was successfully updated, false otherwise
function updateEvent(userId, oldEvent, newEvent) {
  try {
    // note: this should attempt to update the DB before
    // making these changes locally
    deleteEvent(userId, oldEvent);
    addEvent(userId, newEvent);

    return true;
  } catch (exception) {
    console.error("failed to update event: " + exception.message);
    return false;
  }
}

// user: User object
// event: Event to be deleted
// returns true if event was successfully deleted, false otherwise
function deleteEvent(userId, event) {
  try {
    // note: this should attempt to update the DB before
    // making these changes locally
    const hash = event.dateHash;
    const user = UserCache[userId];

    if (!(hash in user.events)) return false;

    var idx = -1;
    for (var i = 0; i < user.events[hash].length; i++) {
      if (user.events[hash][i].id === event.id) {
        idx = i;
        break;
      }
    }

    if (idx === -1) return false;

    user.events[hash].splice(idx, 1);

    return true;
  } catch (exception) {
    console.error("failed to delete event: " + exception.message);
    return false;
  }
}

// eventTimeRange: time range
// antagEvents: an array of event object
// returns an array containing the events from antagEvents 
// that conflict with eventTimeRange
function findTimeConflicts(eventTimeRange, antagEvents) {
  try {
    const [eventStart, eventEnd] = eventTimeRange;
    
    return antagEvents.filter((antagEvent) => {
      const [antagStart, antagEnd] = antagEvent.timeRange;
      return eventStart < antagEnd && antagStart < eventEnd;
    });
  } catch (exception) {
    console.error(exception.message);
    return [];
  }
}

// eventTimeRange: time range
// user: user object
// date: date object
// returns true if eventTimeRange is within the free time of the user
function inFreeTimeRanges(eventTimeRange, events) {
  const freeTimeRanges = findFreeRanges(events);
  
  const [eventStart, eventEnd] = eventTimeRange;

  const overlap = freeTimeRanges.filter((freeTimeRange) => {
    const [freeStart, freeEnd] = freeTimeRange;
    return (
      eventStart <= freeEnd && freeStart <= eventEnd &&
      eventStart >= freeStart && freeEnd >= eventEnd
    );
  });

  return overlap.length > 0;
}

// ...args:
// [0] events: an array of events
// OR
// [0] user: user object
// [1] date: date object
// returns an array of time ranges corresponding to the user's free time
function findFreeRanges(...args) {
  const dayStart = 0, dayEnd = 86340; // 00:00, 23:59

  try {
    var busyRanges = [];

    if (args.length == 2) {
      const user = args[0];
      const date = args[1];
      const [datedEvents, scheduleEvents] = getEventsOnDay(user, date);
      busyRanges = [...scheduleEvents, ...datedEvents];
    } else if (args.length == 1) {
      busyRanges = args[0];
    }

    if (busyRanges.length === 0) return [[dayStart, dayEnd]];
    
    const sorted = sortEventsByTimeRange(busyRanges);
    const merged = [];

    for (const event of sorted) {
      const [start, end] = event.timeRange;
      if (start >= end) continue;

      const last = merged[merged.length - 1];

      if (!last || start > last[1]) {
        merged.push([start, end]);
      } else {
        last[1] = Math.max(last[1], end);
      }
    }

    const freeRanges = [];
    let currentTime = dayStart;

    for (const [start, end] of merged) {
      if (start > currentTime) {
        freeRanges.push([currentTime, start]);
      }

      currentTime = Math.max(currentTime, end);
    }

    if (currentTime < dayEnd) {
      freeRanges.push([currentTime, dayEnd]);
    }

    return freeRanges;
  } catch (exception) {
    console.error(exception.message);
    return [];
  }
}

export {
  addEvent, deleteEvent, updateEvent, 
  findFreeRanges, findTimeConflicts, 
  inFreeTimeRanges, addToSchedule, 
  removeFromSchedule, setScheduleEvents,
  setScheduleColor
};