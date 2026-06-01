 import { Ionicons, MaterialIcons, FontAwesome5 } from "@expo/vector-icons";
 
 export const RenderIcon = (item, size = 28, color = "#e34622") => {
    
    switch (item.item.lib) {
      case "Ionicons":
        return <Ionicons name={item.item.icon} size={size} color={color} />;
      case "MaterialIcons":
        return <MaterialIcons name={item.item.icon} size={size} color={color} />;
      case "FontAwesome5":
        return <FontAwesome5 name={item.item.icon} size={size} color={color} />;
      default:
        return null;
    }
  };