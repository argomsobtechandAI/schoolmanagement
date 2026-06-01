import React, { useState } from "react";
import { View, Text, TouchableOpacity, Platform } from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";

const DatePickerComponent = ({ formData, setFormData, name, mode = "date" }) => {
  const [showPicker, setShowPicker] = useState(false);

  const onChange = (event, selectedValue) => {
    setShowPicker(false);

    if (selectedValue) {
      let formattedValue;

      if (mode === "date") {
        // YYYY-MM-DD
        formattedValue = selectedValue.toISOString().split("T")[0];
      } else if (mode === "time") {
        // HH:MM (24 hour format)
        formattedValue = selectedValue
          .toTimeString()
          .slice(0, 5);
      } else {
        formattedValue = selectedValue.toISOString();
      }

      setFormData((prev) => ({
        ...prev,
        [name]: formattedValue, // ✅ dynamic key
      }));
    }
  };

  return (
    <View>
      <TouchableOpacity
        onPress={() => setShowPicker(true)}
        className="border p-3 rounded-xl"
      >
        <Text>
          {formData?.[name] ? formData[name] : `Select ${mode}`}
        </Text>
      </TouchableOpacity>

      {showPicker && (
        <DateTimePicker
          value={
            formData?.[name]
              ? mode === "date"
                ? new Date(formData[name])
                : new Date(`1970-01-01T${formData[name]}:00`)
              : new Date()
          }
          mode={mode}
          display={Platform.OS === "ios" ? "spinner" : "default"}
          onChange={onChange}
        />
      )}
    </View>
  );
};

export default DatePickerComponent;