import React from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator } from 'react-native';

export const Continuebuttons = ({background, text, color, onPress, loading}) => {
  if(loading){
    return(
      <ActivityIndicator />
    )
  }
  else{

    return (
      <TouchableOpacity onPress={onPress} style={{display:"flex", alignItems: "center", justifyContent: "center", backgroundColor: background, borderRadius: 10, padding: 10}}>
        <Text style={{color: color, fontSize:20}}>{text}</Text>
      </TouchableOpacity>
    );
  }
}

