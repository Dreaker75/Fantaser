import { CRAFTS } from "../data/constants.js";

export class CraftingManager {
    ////////////////////////////////////////////////
    /// GETTERS
    ////////////////////////////////////////////////
    getCraftRecipe = resourceID => {
        if (CRAFTS[resourceID] === undefined) {
            return null;
        }
        
        return CRAFTS[resourceID];
    }
}