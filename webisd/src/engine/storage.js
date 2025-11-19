const STORAGE_KEY = 'webisd_drivers';

export const getSavedDrivers = () => {
    try {
        const data = localStorage.getItem(STORAGE_KEY);
        return data ? JSON.parse(data) : [];
    } catch (e) {
        console.error("Failed to load drivers", e);
        return [];
    }
};

export const saveDriverToStorage = (driver) => {
    try {
        const drivers = getSavedDrivers();
        // Check if exists by name, update or add
        const index = drivers.findIndex(d => d.name === driver.name);
        if (index >= 0) {
            drivers[index] = driver;
        } else {
            drivers.push(driver);
        }
        localStorage.setItem(STORAGE_KEY, JSON.stringify(drivers));
        return drivers;
    } catch (e) {
        console.error("Failed to save driver", e);
        return [];
    }
};

export const deleteDriverFromStorage = (name) => {
    try {
        const drivers = getSavedDrivers();
        const newDrivers = drivers.filter(d => d.name !== name);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(newDrivers));
        return newDrivers;
    } catch (e) {
        console.error("Failed to delete driver", e);
        return [];
    }
};
