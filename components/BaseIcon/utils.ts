export const MAX_ICON_NAME_LENGTH = 80; 
// cache
import { iconCache } from "../../cache/IconCache";
import { isLocalIconExist } from "./localIcons";
import { baseFallBackIcon } from "./constants";

// Pure methods

// validates the icon name format
export function isValidIconNameFormat(iconName: string): boolean {
  const iconNamePattern = /^[a-z0-9]+(-[a-z0-9]+)*:[a-z0-9]+(-[a-z0-9]+)*$/i;
  return iconNamePattern.test(iconName);
}

// validates the icon name
export async function validateIconName(iconName: string, fallBackIcon: string): Promise<string> {
  iconName = iconName.length > 80 ? iconName.substring(0, 80) : iconName;

  // name format error
  if (!isValidIconNameFormat(iconName)) {
    console.log(isValidIconNameFormat(iconName))
    return fallBackIcon;
  }
  
  // cache check
  if (iconCache.has(iconName)) {
    console.log("cache hit...");
    return iconCache.get(iconName) || fallBackIcon;
  } 

  // check local
  const localIcon = isLocalIconExist(iconName);
  if (localIcon) {
    iconCache.set(iconName, localIcon);
    return localIcon;
  }

  // or else fetch and check
  try {
    const res = await $fetch(`/api/checkIcon?iconName=${iconName}`);
    if (!res) {
      iconCache.set(iconName, fallBackIcon);
      return fallBackIcon;
    }
    iconCache.set(iconName, iconName);
  } catch (error) {
    console.warn("Error fetching icon:", error);
    iconCache.set(iconName, fallBackIcon);
  }
  return iconName;
}

export const setFallBack = (fallBackIconName: string) : string => {
  // check local
  // let fallBackIconValue = isLocalIconExist(fallBackIconName);
  // if(fallBackIconValue) return fallBackIconValue;
  // If not exist set the base fallback
  return baseFallBackIcon;
}
