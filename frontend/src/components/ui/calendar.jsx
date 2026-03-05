import React from "react";

const Calendar = ({ selected, onSelect, className }) => {
  return (
    <input
      type="date"
      className={`border rounded-lg p-2 ${className}`}
      value={selected ? selected.toISOString().split("T")[0] : ""}
      onChange={(e) => onSelect(new Date(e.target.value))}
    />
  );
};

export default Calendar;