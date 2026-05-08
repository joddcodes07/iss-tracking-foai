export const setCachedData = (key, data, expiryMinutes) => {
  const now = new Date();
  const item = {
    value: data,
    expiry: now.getTime() + expiryMinutes * 60000,
  };
  localStorage.setItem(key, JSON.stringify(item));
};

export const getCachedData = (key) => {
  const itemStr = localStorage.getItem(key);
  if (!itemStr) return null;

  try {
    const item = JSON.parse(itemStr);
    const now = new Date();
    
    if (now.getTime() > item.expiry) {
      localStorage.removeItem(key);
      return null;
    }
    return item.value;
  } catch (error) {
    console.error("Error parsing cached data", error);
    localStorage.removeItem(key);
    return null;
  }
};
