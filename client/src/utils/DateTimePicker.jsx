import React from "react";
import { PrimaryTextField } from "../components/ui/Input";

export const parseExpiryDate = (rawDateStr) => {
  if (!rawDateStr) return "";

  if (/^\d{4}-\d{2}-\d{2}$/.test(rawDateStr)) {
    return rawDateStr;
  }

  const match = rawDateStr.match(/^(\d{2})([A-Za-z]{3})(\d{4})$/);
  if (match) {
    const [, day, monthStr, year] = match;
    const months = {
      JAN: "01", FEB: "02", MAR: "03", APR: "04", MAY: "05", JUN: "06",
      JUL: "07", AUG: "08", SEP: "09", OCT: "10", NOV: "11", DEC: "12",
    };
    const month = months[monthStr.toUpperCase()];
    if (month) {
      return `${year}-${month}-${day}`;
    }
  }

  const parsed = new Date(rawDateStr);
  if (!isNaN(parsed.getTime())) {
    return parsed.toISOString().split("T")[0];
  }

  return "";
};


export const CustomDatePicker = ({
  label = "Select Date",
  value,
  onChange,
  maxExpiryDate = "24JUN2025",
  disableFuture = true,        
  ...props
}) => {
  const parsedExpiry = parseExpiryDate(maxExpiryDate);
  const todayStr = new Date().toISOString().split("T")[0];


  let effectiveMaxDate = parsedExpiry;
  if (disableFuture) {
    if (!effectiveMaxDate || todayStr < effectiveMaxDate) {
      effectiveMaxDate = todayStr;
    }
  }

  const handleChange = (e) => {
    const selectedVal = e.target.value;
    if (effectiveMaxDate && selectedVal > effectiveMaxDate) {
      onChange(effectiveMaxDate);
    } else {
      onChange(selectedVal);
    }
  };

  const hasValue = Boolean(value);

  return (
    <PrimaryTextField
      fullWidth
      label={label}
      type="date"
      value={value}
      onChange={handleChange}
      InputLabelProps={{ shrink: true }}
      inputProps={{
        max: effectiveMaxDate || undefined, 
      }}
      sx={{
        "& input[type='date']::-webkit-datetime-edit-fields-wrapper": {
          color: hasValue ? "#F1F5F9" : "transparent",
        },
        "& input[type='date']:focus::-webkit-datetime-edit-fields-wrapper": {
          color: "#F1F5F9",
        },
      }}
      {...props}
    />
  );
};


const roundToNearestStep = (time, stepMinutes = 5) => {
  if (!time) return time;
  const [h, m] = time.split(":").map(Number);
  const totalMinutes = h * 60 + m;
  const rounded = Math.round(totalMinutes / stepMinutes) * stepMinutes;
  const roundedH = String(Math.floor(rounded / 60)).padStart(2, "0");
  const roundedM = String(rounded % 60).padStart(2, "0");
  return `${roundedH}:${roundedM}`;
};

export const CustomTimePicker = ({
  label = "Select Time",
  value,
  onChange,
  minTime = "09:20",
  maxTime = "15:30",
  ...props
}) => {
  const handleChange = (e) => {
    const val = e.target.value;
    if (!val) {
      onChange(val);
      return;
    }
    onChange(roundToNearestStep(val, 5));
  };

  const handleBlur = (e) => {
    const val = e.target.value;
    if (!val) return;

    let snapped = roundToNearestStep(val, 5);

    if (snapped < minTime) snapped = minTime;
    else if (snapped > maxTime) snapped = maxTime;

    onChange(snapped);
  };

  return (
    <PrimaryTextField
      fullWidth
      label={label}
      type="time"
      value={value}
      onChange={handleChange}
      onBlur={handleBlur}
      InputLabelProps={{ shrink: true }}
      inputProps={{
        min: minTime,
        max: maxTime,
        step: 300,
      }}
      {...props}
    />
  );
};