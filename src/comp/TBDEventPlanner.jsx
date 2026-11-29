// renders a view for creating, modifying, and deleting events

import { useContext, useEffect, useState } from "react";
import { addEvent, deleteEvent, findFreeRanges, findTimeConflicts, inFreeTimeRanges, updateEvent } from "../../api/User";
import Event from "../obj/Event";
import { getEventsOnDay, hashDate, secondsToHHMM, validTimeRange } from "../Utility";
import TimeRangeEntry from "./TimeRangeEntry";
import Select from "react-select";
import TBDCalendarContext from "../context/TBDCalendarContext";
import CreatedEventsList from "./CreatedEventsList";
import EventPlannerContext from "../context/EventPlannerContext";
import { UserCache } from "../UserCache";

const leftMargin = {
  marginLeft: "20px"
}

const textAreaStyle = {
  width: "600px",
  height: "200px",
  resize: "none"
}

function freeTimeRangeStringBuilder(events) {
  const freeTimeRanges = findFreeRanges(events);
  var string = "";

  if (freeTimeRanges.length <= 0) { return "Not available on this date" }

  for (var i = 0; i < freeTimeRanges.length; i++) {
    const [start, end] = freeTimeRanges[i];
  
    string += "[" + secondsToHHMM(start) + " - " + secondsToHHMM(end) + "]";

    if (i != freeTimeRanges.length - 1) {
      string += ", ";
    }
  }

  return string;
}

function EventPlanner() {
  const {
    selectedDate, user, updateUser, 
    setPlannedEventTimeRange, setPlannedInvitees,
    editingEvent, setEditingEvent, setActiveNotification
  } = useContext(TBDCalendarContext);
  const [eventName, setEventName] = useState("");
  const [eventDescription, setEventDescription] = useState("");
  const [eventInvites, setEventInvites] = useState([]);
  const [eventTimeRange, setEventTimeRange] = useState([-1, -1]);

  const createdEventsListContext = {
    setEventDescription, 
    setEventInvites, setEventName, 
    setEventTimeRange,
    clearEvent
  };

  useEffect(() => {
    setPlannedEventTimeRange(eventTimeRange);
  }, [eventTimeRange]);

  useEffect(() => {
    setPlannedInvitees(eventInvites);
  }, [eventInvites]);

  function clearEvent() {
    setEventName("");
    setEventTimeRange([-1, -1]);
    setEventDescription("");
    setEventInvites([]);
  }

  function renderInviteeAvailability(invitees) {
    const allEvents = [];
    const toRender = [];

    // not optimal but whatever at this point
    for (var i = 0; i < invitees.length; i++) {
      var [datedEvents, scheduleEvents] = getEventsOnDay(UserCache[invitees[i]], selectedDate);
      var datedEventsCopy = [...datedEvents];

      if (editingEvent && editingEvent.dateHash === hashDate(selectedDate)) {
        var idx = 0;

        while (idx < datedEventsCopy.length) {
          if (datedEventsCopy[idx].id === editingEvent.id) break;
          idx++;
        }

        datedEventsCopy.splice(idx, 1);        
      }

      const events = [...datedEventsCopy, ...scheduleEvents];

      for (var j = 0; j < events.length; j++) {
        allEvents.push(events[j]);
      }
    }

    if (invitees.length > 1) {
      toRender.push(<p key={0}>All: {freeTimeRangeStringBuilder(allEvents)}</p>)
    }

    invitees.map((userId, idx) => {
      const isUser = user.id === userId;
      const invitedUser = UserCache[userId];
      const [datedEvents, scheduleEvents] = getEventsOnDay(invitedUser, selectedDate);
      var events = [...datedEvents, ...scheduleEvents];
      
      if (editingEvent && editingEvent.dateHash === hashDate(selectedDate)) {
        var idx = 0;

        while (idx < events.length) {
          if (events[idx].id === editingEvent.id) break;
          idx++;
        }

        events.splice(idx, 1);
      }

      var style = {};
      var timeConflict = false;

      if (
        !inFreeTimeRanges(eventTimeRange, events) 
        && validTimeRange(eventTimeRange)
      ) {
        style={color: "red"};
        timeConflict = true;
      }

      toRender.push(<p style={style} key={userId}>
        {isUser ? "You" : invitedUser.name}: {freeTimeRangeStringBuilder(events)}
        {timeConflict ? " ⟵ Time Conflict" : ""}
      </p>);
    });

    return toRender;
  }

  function tryDeleteEvent() {
    const success = deleteEvent(user.id, editingEvent);
    if (success) {
      for (var i = 0; i < eventInvites.length; i++) {
        const invited = UserCache[eventInvites[i]];

        if (user.id === invited.id) continue;

        const [datedEvents] = getEventsOnDay(invited, selectedDate);
        const events = [...datedEvents];

        for (var j = 0; j < events.length; j++) {
          if (events[j].id === editingEvent?.id) {
            deleteEvent(invited.id, editingEvent);
          }
        } 

        updateUser({...user});
        setEditingEvent(null);
        clearEvent();
      }  
    }
  }
  
  function tryCreateOrUpdateEvent() {
    var invalid = false;
    var invalidReason = "";
    const [start, end] = eventTimeRange;

    if (start > end) {
      invalid = true;
      invalidReason += "Start time cannot be later than the end time\n";
    }

    if (start === -1 || end === -1) {
      invalid = true;
      invalidReason += "Start time or end time not specified\n";
    }

    if (selectedDate === null) {
      invalid = true;
      invalidReason += "No date selected\n";
    }

    if (invalid) {
      alert("Could not create/update event, reason(s):\n" + invalidReason);
      return;
    }

    const event = new Event(
      eventName,
      eventDescription,
      eventTimeRange,
      eventInvites,
      selectedDate,
      user.id,
      editingEvent?.id
    );
    
    const success = editingEvent !== null ? updateEvent(user.id, editingEvent, event) : addEvent(user.id, event);
    if (success) {
      for (var i = 0; i < eventInvites.length; i++) {
        const invited = UserCache[eventInvites[i]];

        if (user.id === invited.id) continue;

        const [datedEvents, scheduleEvents] = getEventsOnDay(invited, selectedDate);
        const events = [...datedEvents, ...scheduleEvents];

        if (inFreeTimeRanges(eventTimeRange, events)) {
          for (var j = 0; j < datedEvents.length; j++) {
            if (datedEvents[j].id === editingEvent?.id) {
              updateEvent(invited.id, editingEvent, event);
              return;
            }
          }

          addEvent(invited.id, event);
          setActiveNotification(`${invited.name} has ACCEPTED your invite`);
        } else {
          setActiveNotification(`${invited.name} has REJECTED your invite`);

          for (var i = 0; i < eventInvites.length; i++) {
            const invited = UserCache[eventInvites[i]];

            if (user.id === invited.id) continue;

            const [datedEvents] = getEventsOnDay(invited, selectedDate);
            const events = [...datedEvents];

            for (var j = 0; j < events.length; j++) {
              if (events[j].id === editingEvent?.id) {
                deleteEvent(invited.id, editingEvent);
              }
            }
          } 
        }
      }

      updateUser({...user});
      setEditingEvent(null);
      clearEvent();
    };
  }

  return (<div className={"transparent-backing"}>
    <h2>{editingEvent !== null ? "Editing event" : "Plan a new event"}</h2>

    <button onClick={tryCreateOrUpdateEvent}>{editingEvent !== null ? "Save" : "Create"}</button>

    {editingEvent !== null && <button onClick={tryDeleteEvent}>Delete</button>}

    {editingEvent !== null && 
      <button 
        onClick={() => {
          setEditingEvent(null); 
          clearEvent();}
        }
      >
        Cancel Edit
      </button>
    }

    <div style={{display: "flex", gap: "100px"}}>
      {/* use currently selected calendar day */}
      <div>
        <h3> Date <input 
          style={{...leftMargin, fieldSizing: "content"}} 
          disabled={true} 
          value={selectedDate === null ? "" : selectedDate.toDateString()} 
          placeholder="Select a date from the calendar"
          />
        </h3>

        {selectedDate !== null && <>
          {/* time setting */}
          <h3> Time
            <TimeRangeEntry timeRange={eventTimeRange} idx={0} setEventTimeRange={setEventTimeRange}/>
            {" to "}
            <TimeRangeEntry timeRange={eventTimeRange} idx={1} setEventTimeRange={setEventTimeRange}/>
          </h3>    
          {!validTimeRange(eventTimeRange) && <p style={{fontSize: "15px", color: "red"}}>Invalid start/end time</p>}

          {/* contact inviting */}
          <h3 style={{width: "clamp(200px, 30vw, 600px)"}}>
            Invitees <Select 
              isMulti={true} 
              options={
                user.contacts.map((userId, idx) => {
                  return {value: userId, label: UserCache[userId].name};
                })
              }

              onChange={(options) => {
                // options is [{value: ..., label: ...}, ...]
                const ids = [];
                for (var i = 0; i < options.length; i++) {
                  ids.push(options[i].value);
                }

                setEventInvites(ids);
              }}

              value={
                eventInvites.map((userId, idx) => {
                  return {value: userId, label: UserCache[userId].name}
                })
              }
            />
          </h3>

          {/* user availability */}
          <h3>Availability</h3>
          {renderInviteeAvailability([user.id, ...eventInvites])}
        </>}
      </div>
      
      {selectedDate !== null && <div>
        {/* event naming */}
        <h3>
          Name
          <input 
            style={leftMargin} 
            type="text" 
            value={eventName} 
            placeholder="Name of the event" 
            maxLength={100}
            onChange={(event) => {
              setEventName(event.target.value);
            }}
          />
        </h3>

        {/* set description */}
        <h3>Description</h3>
        <p style={{fontSize: "15px"}}>{eventDescription.length}/1500 characters used</p>
        <textarea 
          style={textAreaStyle} 
          type="text" 
          value={eventDescription} 
          placeholder="Description of the event"
          maxLength={1500}
          onChange={(event) => {
            setEventDescription(event.target.value);
          }}
        />
      </div>}

      <div>
        <h3>Created Events</h3>
        <EventPlannerContext.Provider value={createdEventsListContext}>
          <CreatedEventsList selectedDate={selectedDate} user={user} />
        </EventPlannerContext.Provider>
      </div>
    </div>
  </div>);
}

export default EventPlanner;
