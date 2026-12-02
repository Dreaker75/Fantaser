import { FAMILIARS } from "../data/constants.js";
import { FamiliarsData } from "../data/familiars_data.js";
import { Familiar } from "../entities/familiar.js";

export class FamiliarsManager {
    #familiars = {};
    #familiarsData;

    constructor() {
        // Generate the generic Familiars Data (such as Familiars Stage Up requirements)
        this.#familiarsData = new FamiliarsData();

        // Create a Familiar object for each Familiar
        Array.from(Object.values(FAMILIARS)).forEach(familiar => {
            let newFamiliar = new Familiar(familiar.ID);

            // Store the new Familiar
            this.#familiars[familiar.ID] = newFamiliar;
        }); 
    }

    /**********************************************
     * GETTERS
     *********************************************/
    /**
     * Get the current level of the specified Familiar
     * @param {string} _familiarId The ID of the Familiar to check
     * @returns The current level of the Familiar, or -1 if no Familiar was found
     */
    getFamiliarLevel(_familiarId) {
        if (!this.#familiars[_familiarId]) {
            return -1;
        }

        return this.#familiars[_familiarId].getLevel();
    }

    /**
     * Get the current Stage of the specified Familiar
     * @param {string} _familiarId The ID of the Familiar to check
     * @returns The current Stage of the Familiar, or -1 if no Familiar was found
     */
    getFamiliarStage(_familiarId) {
        if (!this.#familiars[_familiarId]) {
            return -1;
        }

        return this.#familiars[_familiarId].getStage();
    }

    /**
     * Get the requirements to unlock the ability to increase the Stage of the specified Familiar
     * @param {string} _familiarId ID of the Familiar to check
     * @returns the requirements to increase the Stage of the Familiar, with format {TYPE: string (ID_STRINGS), TARGET_FAMILIAR: familiarID, DISPLAY_NAME: string, AMOUNT: number}
    */
    getNextStageRequirements(_familiarId) {
        if (!this.#familiars[_familiarId]) {
            return null;
        }

        return this.#familiarsData.getStageRequirements(_familiarId, this.#familiars[_familiarId].getStage());
    }


    /**
     * Get the cost to increase the Stage of the specified Familiar
     * @param {string} _familiarId ID of the Familiar to check
     * @returns the cost to increase the Stage of the Familiar, with format [[{RESOURCE: resourceID, AMOUNT: number}]]
    */
    getNextStageCost(_familiarId) {
        if (!this.#familiars[_familiarId]) {
            return null;
        }

        return this.#familiarsData.getStageUpgradeCosts(_familiarId, this.#familiars[_familiarId].getStage());
    }
}