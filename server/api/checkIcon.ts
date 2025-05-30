export default defineEventHandler(async (event)=> {
    const { iconName } = getQuery(event);
    try {
        const data = await $fetch(`https://api.iconify.design/${iconName}.svg`);
        if(!data){
            throw Error;
        }
        return true;
    }catch(error){
        console.warn("invalid Icon Name");
    }
    return false;
  });