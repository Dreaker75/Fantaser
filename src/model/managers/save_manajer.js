import { CYBEASTS, GAME_NAME, GAME_VERSION, ID_STRINGS, RESOURCES, SAVE_KEYS } from "../data/constants.js";
import { getResourceInformation } from "../helpers/helpers.js";

export class SaveManager {
    ////////////////////////////////////////////////
    // ACCESSORS
    // - Obtains the value saved for the specific data
    // - If the specific data doesn't exist, returns 0
    ////////////////////////////////////////////////
    getSavedPlayerLevel = () => {
        return Number(localStorage.getItem(SAVE_KEYS.PLAYER_LEVEL));
    }

    getSavedRiftLevel = resourceId => {
        return Number(localStorage.getItem(SAVE_KEYS.RIFTS[resourceId]));
    }

    getSavedResourceAmount = resourceId => {
        return Number(localStorage.getItem(resourceId));
    }

    getSavedCybeastLevel = cybeastId => {
        return Number(localStorage.getItem(SAVE_KEYS.CYBEASTS[cybeastId][ID_STRINGS.LEVEL]));
    }

    /**
     * Get the Cybeast's saved Stage
     * @param {String} cybeastId the Cybeast's ID
     * @returns null if the Stage for this Cybeast wasn't saved, the Stage saved otherwise
     */
    getSavedCybeastStage = cybeastId => {
        let stage = localStorage.getItem(SAVE_KEYS.CYBEASTS[cybeastId][ID_STRINGS.STAGE]);
        if (stage === null) {
            return null;
        }

        return Number(stage);
    }

    /**
     * Get the Cybeast's saved experience for the specified Resource
     * @param {String} cybeastId the Cybeast's ID
     * @param {String} resourceId the Resource's ID
     * @returns null if there is no experience saved for the Cybeast's specified Resource, the amount of experience otherwise
     */
    getSavedCybeastExperience = (cybeastId, resourceId) => {
        let exp = localStorage.getItem(SAVE_KEYS.CYBEASTS[cybeastId][ID_STRINGS.EXP] + resourceId);

        // If there is no experience saved for this resource
        if (!exp) {
            // Return null
            return null;
        }

        // Otherwise, return the exp
        return Number(exp);
    }

    ////////////////////////////////////////////////
    // MUTATORS
    // - Creates or replaces the specified data with the given value
    ////////////////////////////////////////////////
    savePlayerLevel = level => {
        if (isNaN(level) || level <= 0) {
            // Some of the values received weren't valid, don't save them
            return false;
        }

        localStorage.setItem(SAVE_KEYS.PLAYER_LEVEL, level);
    }

    saveRiftLevel = (resourceId, level) => {
        // NOTE: Could check if resourceId corresponds to a Tier 1 Resource
        if (isNaN(level) || level <= 0) {
            // Some of the values received weren't valid, don't save them
            return false;
        }

        localStorage.setItem(SAVE_KEYS.RIFTS[resourceId], level);
    }

    saveResourceAmount = (resourceId, amount) => {
        if (isNaN(amount)) {
            // Some of the values received weren't valid, don't save them
            return false;
        }

        localStorage.setItem(resourceId, amount);
    }

    saveCybeastLevel = (cybeastId, level) => {
        if (!CYBEASTS[cybeastId] || isNaN(level)) {
            // Some of the values received weren't valid, don't save them
            return false;
        }

        localStorage.setItem(SAVE_KEYS.CYBEASTS[cybeastId][ID_STRINGS.LEVEL], level);
    }

    saveCybeastStage = (cybeastId, stage) => {
        if (!CYBEASTS[cybeastId] || isNaN(stage)) {
            // Some of the values received weren't valid, don't save them
            return false;
        }

        localStorage.setItem(SAVE_KEYS.CYBEASTS[cybeastId][ID_STRINGS.STAGE], stage);
    }

    saveCybeastExperience = (cybeastId, resourceId, experience) => {
        // NOTE: Not checking if the resourceID exists in the Cybeast's FeedResource as it would be too complicated, might add it later if needed
        if (!CYBEASTS[cybeastId] || getResourceInformation(resourceId) === null || isNaN(experience)) {
            // Some of the values received weren't valid, don't save them
            return false;
        }

        localStorage.setItem(SAVE_KEYS.CYBEASTS[cybeastId][ID_STRINGS.EXP] + resourceId, experience);
    }

    ////////////////////////////////////////////////
    // PUBLIC FUNCTIONS
    ////////////////////////////////////////////////
    /**
     * Clears all the contents from localStorage
     */
    deleteSave = () => {
        localStorage.clear();
    }

    /**
     * Get all the save information in a ready to export format
     * @returns An object containing all the saved data for the current game
     */
    exportSave = () => {
        let saveData = {};
        let currData;
        // We add the name of the game and its version for possible future use
        saveData["game"] = GAME_NAME;
        saveData["game_version"] = GAME_VERSION;

        // Save the player level
        currData = this.getSavedPlayerLevel();
        if (currData) {
            saveData[SAVE_KEYS.PLAYER_LEVEL] = currData;
        }

        Array.from(Object.values(RESOURCES)).forEach(resource => {
            // Save the Rift level, if it exists
            currData = this.getSavedRiftLevel(resource.ID);
            if (currData) {
                saveData[SAVE_KEYS.RIFTS[resource.ID]] = currData;
            }

            // Save the amount of this resource, if it's bigger than 0
            currData = this.getSavedResourceAmount(resource.ID);
            if (currData) {
                saveData[resource.ID] = currData;
            }
        });

        Array.from(Object.values(CYBEASTS)).forEach(cybeast => {
            // Save the Cybeast's Stage, if it exists (or it's different than 0, since 0 is the default)
            currData = this.getSavedCybeastStage(cybeast.ID);
            if (currData !== null) {
                saveData[SAVE_KEYS.CYBEASTS[cybeast.ID][ID_STRINGS.STAGE]] = currData;
            }

            // Save the Cybeast's Level, if it exists
            currData = this.getSavedCybeastLevel(cybeast.ID);
            if (currData) {
                saveData[SAVE_KEYS.CYBEASTS[cybeast.ID][ID_STRINGS.LEVEL]] = currData;
            }

            Array.from(Object.values(RESOURCES)).forEach(resource => {
                // Save the Cybeast's Experience for each Resource, if it exists
                currData = this.getSavedCybeastExperience(cybeast.ID, resource.ID);
                if (currData !== null) {
                    saveData[SAVE_KEYS.CYBEASTS[cybeast.ID][ID_STRINGS.EXP][resource.ID]] = currData;
                }
            });
        });
        
        return saveData;
    }

    /**
     * Loads the imported save
     * @param {Object} saveData A JSON object containing all the game data
     * @returns true if the data was imported successfully, false otherwise
     */
    importSave = saveData => {
        // Check if this save data is for this game
        if (saveData["game"] !== GAME_NAME) {
            // If it's not, we return with a failure
            return false;
        }

        // Obtain the player level
        let currData = saveData[SAVE_KEYS.PLAYER_LEVEL];
        if (currData) {
            // Update the player level on our game
            this.savePlayerLevel(currData);
        }

        Array.from(Object.values(RESOURCES)).forEach(resource => {
            // Obtain and save the rift level
            currData = saveData[SAVE_KEYS.RIFTS[resource.ID]];
            if (currData) {
                this.saveRiftLevel(resource.ID, currData);
            }

            // Obtain and save the resource amount
            currData = saveData[resource.ID];
            if (currData) {
                this.saveResourceAmount(resource.ID, currData);
            }
        });

        Array.from(Object.values(CYBEASTS)).forEach(cybeast => {
            // Obtain and save the Cybeast's stage
            currData = saveData[SAVE_KEYS.CYBEASTS[cybeast.ID][ID_STRINGS.STAGE]];
            if (currData) {
                this.saveCybeastStage(cybeast.ID, currData);
            }

            // Obtain and save the Cybeast's level
            currData = saveData[SAVE_KEYS.CYBEASTS[cybeast.ID][ID_STRINGS.LEVEL]];
            if (currData) {
                this.saveCybeastLevel(cybeast.ID, currData);
            }
            
            // Obtain and save the Cybeast's respective experiences
            Array.from(Object.values(RESOURCES)).forEach(resource => {
                currData = saveData[SAVE_KEYS.CYBEASTS[cybeast.ID][ID_STRINGS.EXP][resource.ID]];
                if (currData) {
                    this.saveCybeastExperience(cybeast.ID, resource.ID, currData);
                }
            });
        });

        // The import was successful
        return true;
    }
}