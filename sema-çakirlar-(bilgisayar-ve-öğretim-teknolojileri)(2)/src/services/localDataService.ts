
export const localDataService = {
  getCollection: <T extends { id: string }>(key: string): T[] => {
    const data = localStorage.getItem(`teacher_app_${key}`);
    const collection: T[] = data ? JSON.parse(data) : [];
    
    // Ensure unique items by ID (safety for previous duplicate key issues)
    const seen = new Set();
    return collection.filter(item => {
      if (seen.has(item.id)) return false;
      seen.add(item.id);
      return true;
    });
  },
  
  saveCollection: (key: string, data: any[]) => {
    localStorage.setItem(`teacher_app_${key}`, JSON.stringify(data));
  },
  
  addItem: <T extends { id: string }>(key: string, item: T): T => {
    const collection = localDataService.getCollection<T>(key);
    const newCollection = [...collection, item];
    localDataService.saveCollection(key, newCollection);
    return item;
  },
  
  deleteItem: (key: string, id: string) => {
    const collection = localDataService.getCollection<any>(key);
    const newCollection = collection.filter(item => item.id !== id);
    localDataService.saveCollection(key, newCollection);
  }
};
