const localIconTypeMap = {
  "fc:pdf": 'icons:pdf',
  "fc:txt": 'icons:txt',
  "fc:fallback-base-icon": 'icons:fallback-base-icon',
  "fc:fallback-file-icon": 'icons:fallback-file-icon',
  "fc:fallback-button-icon": 'icons:fallback-button-icon'
};

export function updateIconType(iconType: string){
  if(!iconType) return localIconTypeMap["fc:fallback-base-icon"];
  // iconType = iconType.toLowerCase();
  if((iconType) in localIconTypeMap){
    return localIconTypeMap[iconType as keyof typeof localIconTypeMap];
  }
  return localIconTypeMap["fc:fallback-base-icon"];
}

export const isLocalIconExist = (iconName: string): string | null => {
  return localIconTypeMap[iconName] || null;
};