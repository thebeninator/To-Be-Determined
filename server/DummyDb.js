const Event = require('./obj/Event.js');
const Schedule = require('./obj/Schedule.js');

const dayColorLookup = ["#FF0000", "#0000FF", "#00FF00", "#7B00BD", "#D46E08", "#08D4D1", "#000000"];

var DummyUser = {
  name: "Aaron Bob",
  id: "user1",
  // hash table
  events: {
    // hash id
    ["20261027"]: [
      new Event(
        "Important Meeting", // event name 
        "very imporat metting\nlocation: office building north-south 1", // event desc
        [10000, 18000], // start time, end time; integer seconds, 0 - 86340
        [], // invitees user ids
        new Date(2026, 10, 27), 
        "user1" // created by id 
      )
    ],
    ["20261030"]: [    
      new Event(
        "Water Tasting", 
        "mmmmmmmmmmmm water", 
        [0, 11000], 
        [], 
        new Date(2026, 10, 30), 
        "user1"
      )
    ],
    ["20261101"]: [
      new Event(
        "Project Kickoff",
        "Kick off the December project work",
        [32400, 36000],
        [],
        new Date(2026, 11, 1),
        "user1"
      )
    ],
    ["20261103"]: [
      new Event(
        "Doctor Appointment",
        "Routine appointment",
        [46800, 50400],
        [],
        new Date(2026, 11, 3),
        "user1"
      )
    ],
    ["20261105"]: [
      new Event(
        "Grocery Shopping",
        "Weekly grocery trip",
        [36000, 41400],
        [],
        new Date(2026, 11, 5),
        "user1"
      )
    ],
    ["20261108"]: [
      new Event(
        "Team Standup",
        "Weekly project status meeting",
        [34200, 36000],
        [],
        new Date(2026, 11, 8),
        "user1"
      )
    ],
    ["20261111"]: [
      new Event(
        "Study Session",
        "Review course material",
        [64800, 72000],
        [],
        new Date(2026, 11, 11),
        "user1"
      )
    ],
    ["20261115"]: [
      new Event(
        "Project Review",
        "Review the current project draft",
        [50400, 55800],
        [],
        new Date(2026, 11, 15),
        "user1"
      )
    ],
    ["20261118"]: [
      new Event(
        "Dinner with Friends",
        "Dinner reservation",
        [68400, 75600],
        [],
        new Date(2026, 11, 18),
        "user1"
      )
    ],
    ["20261122"]: [
      new Event(
        "Presentation Preparation",
        "Prepare slides and notes",
        [36000, 43200],
        [],
        new Date(2026, 11, 22),
        "user1"
      )
    ],
    ["20261124"]: [
      new Event(
        "Family Dinner",
        "Holiday dinner with family",
        [64800, 72000],
        [],
        new Date(2026, 11, 24),
        "user1"
      )
    ],
    ["20261131"]: [
      new Event(
        "New Year's Eve Celebration",
        "Celebrate the new year",
        [72000, 82800],
        [],
        new Date(2026, 11, 31),
        "user1"
      )
    ]
  },

  pendingEvents: {
    
  },

  weeklySchedule: [
    new Schedule([], dayColorLookup[0]), // sunday
    new Schedule([new Event("Work", "Regular work hours", [32400, 61200], [], null, "", true)], dayColorLookup[1]), // monday
    new Schedule([
      new Event("Class", "Weekly class", [36000, 43200], [], null, "", true),
      new Event("Gym", "Workout", [64800, 68400], [], null, "", true)
    ], dayColorLookup[2]), // tuesday
    new Schedule([new Event("Work", "Regular work hours", [32400, 61200], [], null, "", true)], dayColorLookup[3]), // wednesday
    new Schedule([new Event("Study Group", "Weekly study group", [64800, 72000], [], null, "", true)], dayColorLookup[4]), // thursday
    new Schedule([
      new Event("Work", "Regular work hours", [32400, 57600], [], null, "", true),
      new Event("Errands", "Weekly errands", [61200, 64800], [], null, "", true)
    ], dayColorLookup[5]), // friday
    new Schedule([], dayColorLookup[6]), // saturday
  ],

  contacts: ["user2", "user3"]
};

var DummyContact1 = {
  name: "Charlie Darlene",
  id: "user2",
  events: {},

  weeklySchedule: [
    new Schedule([new Event("Community Activity", "Weekly community activity", [36000, 43200], [], null, "", true)]), // sunday
    new Schedule([new Event("Work", "Regular work block", [54000, 61200], [], null, "", true)]), // monday
    new Schedule([new Event("Work", "Regular work block", [54000, 61200], [], null, "", true)]), // tuesday
    new Schedule([new Event("Work", "Regular work block", [54000, 61200], [], null, "", true)]), // wednesday
    new Schedule([new Event("Work", "Regular work block", [54000, 61200], [], null, "", true)]), // thursday
    new Schedule([new Event("Work", "Regular work block", [54000, 61200], [], null, "", true)]), // friday
    new Schedule([new Event("Hobbies", "Personal time", [39600, 43200], [], null, "", true)]), // saturday
  ],

  contacts: []
};

var DummyContact2 = {
  name: "Ergot Fromage",
  id: "user3",
  events: {},

  weeklySchedule: [
    new Schedule([new Event("Volunteer Work", "Weekly volunteer shift", [36000, 43200], [], null, "", true)]), // sunday
    new Schedule([new Event("Work", "Full workday", [0, 86340], [], null, "", true)]), // monday
    new Schedule([new Event("Work", "Regular work block", [46800, 61200], [], null, "", true)]), // tuesday
    new Schedule([new Event("Work", "Regular work block", [46800, 61200], [], null, "", true)]), // wednesday
    new Schedule([new Event("Work", "Regular work block", [46800, 61200], [], null, "", true)]), // thursday
    new Schedule([new Event("Work", "Regular work block", [46800, 61200], [], null, "", true)]), // friday
    new Schedule([new Event("Recreation", "Weekend recreation", [39600, 50400], [], null, "", true)]), // saturday
  ],

  contacts: []
};

var DummyDb = {
  ["user1"]: {...DummyUser},
  ["user2"]: {...DummyContact1},
  ["user3"]: {...DummyContact2}
}

module.exports = DummyDb;
