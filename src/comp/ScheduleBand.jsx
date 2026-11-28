import { useContext, useEffect, useState } from "react";
import { setScheduleColor } from "../../api/User";
import TBDCalendarContext from "../context/TBDCalendarContext";
import { UserCache } from "../UserCache";

function ScheduleBand({schedule, day, hasPicker = false}) {
  const style = {
    backgroundColor: "red",
    width: "auto",
    height: "20px",
    transform: "translate(0%, 50%)"
  };

  const {user, updateUser} = useContext(TBDCalendarContext);
  const [color, setColor] = useState(schedule.colour);

  useEffect(() => {
    if (color.toLowerCase() !== schedule.colour.toLowerCase()) {
      setColor(schedule.colour);
    }
  }, [schedule.colour]);

  return <div style={{...style, backgroundColor: color ?? "red"}}>
    <input type="color" className="full-width-color" value={color} disabled={!hasPicker} 
      onChange={(event) => {
        setColor(event.target.value);
      }}
      
      onBlur={() => {
        const success = setScheduleColor(user.id, day, color);
        if (success) {
          updateUser({...UserCache[user.id]});
        }
      }}
    />
  </div> 
}

export default ScheduleBand;